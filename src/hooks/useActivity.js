import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { CHECKPOINT_KEY, realActive } from '../domain/storage.js';
import { DAILY_PAUSES, dayKey } from '../domain/time.js';
import { nextPhase, restoreExercise, tickActivity } from '../domain/timers.js';

function readActivity(signedIn, journal) {
  if (!signedIn) return null;
  try {
    const saved = JSON.parse(sessionStorage.getItem(CHECKPOINT_KEY));
    const restored = restoreExercise(saved, dayKey());
    if (
      !restored ||
      realActive(journal, restored.day).length >= DAILY_PAUSES ||
      journal.sessions.some((entry) => entry?.id === restored.id)
    )
      return null;
    return restored;
  } catch {
    return null;
  }
}

export function useActivity(signedIn, journal, onComplete) {
  const [activity, setActivity] = useState(() =>
    readActivity(signedIn, journal),
  );
  const [checkpointOk, setCheckpointOk] = useState(true);
  const live = useRef(activity);
  const lastCheckpoint = useRef('');

  function checkpoint(value, force = false) {
    if (value && value.kind !== 'exercise') return;
    const key = value
      ? value.id + ':' + value.index + ':' + Math.ceil(value.left / 1000)
      : '';
    if (!force && lastCheckpoint.current === key) return;
    try {
      if (value) sessionStorage.setItem(CHECKPOINT_KEY, JSON.stringify(value));
      else sessionStorage.removeItem(CHECKPOINT_KEY);
      lastCheckpoint.current = key;
      setCheckpointOk(true);
    } catch {
      setCheckpointOk(false);
    }
  }

  function publish(value, force = false) {
    live.current = value;
    if (value?.complete) {
      live.current = null;
      setActivity(null);
      checkpoint(null, true);
      onComplete(value);
      return;
    }
    const key =
      value &&
      [value.id, value.index, Math.ceil(value.left / 1000), value.running].join(
        ':',
      );
    if (key !== lastRender.current || force) {
      lastRender.current = key;
      setActivity(value);
    }
    if (value) checkpoint(value, force);
    else if (force) checkpoint(null, true);
  }

  const lastRender = useRef(null);
  const tick = useEffectEvent(() => {
    if (live.current?.running)
      publish(tickActivity(live.current, performance.now()));
  });

  const flush = useEffectEvent(() => {
    const value = live.current;
    if (value?.kind !== 'exercise') return;
    const updated = tickActivity(value, performance.now());
    checkpoint(updated.complete ? value : updated, true);
  });

  useEffect(() => {
    if (!signedIn) return;
    const ticker = window.setInterval(tick, 120);
    window.addEventListener('pagehide', flush);
    return () => {
      window.clearInterval(ticker);
      window.removeEventListener('pagehide', flush);
    };
  }, [signedIn]);

  function pause() {
    const value = live.current;
    if (!value?.running) return;
    publish(
      { ...tickActivity(value, performance.now()), running: false },
      true,
    );
  }

  function toggle() {
    const value = live.current;
    if (!value) return;
    if (value.running) pause();
    else publish({ ...value, running: true, last: performance.now() }, true);
  }

  function skip() {
    const value = live.current;
    if (value?.kind !== 'exercise') return;
    const updated = tickActivity(value, performance.now());
    publish(updated.index === value.index ? nextPhase(updated) : updated, true);
  }

  return {
    activity,
    checkpointOk,
    current: () => live.current,
    pause,
    toggle,
    skip,
    start: (value) => publish(value, true),
    cancel: () => publish(null, true),
  };
}
