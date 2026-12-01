import { routinePhases } from './routines.js';
import { EYE_DURATION } from './time.js';

export function makeExercise(rid, day, slotKey, source, now) {
  return {
    kind: 'exercise',
    id: crypto.randomUUID(),
    rid,
    day,
    slotKey,
    source,
    index: 0,
    left: routinePhases[rid][0].ms,
    elapsedMs: 0,
    running: true,
    last: now,
  };
}

export function makeVisual(day, now) {
  return {
    kind: 'visual',
    id: crypto.randomUUID(),
    day,
    left: EYE_DURATION,
    elapsedMs: 0,
    running: true,
    last: now,
  };
}

export function restoreExercise(saved, today) {
  if (
    saved?.kind !== 'exercise' ||
    saved.day !== today ||
    !Object.hasOwn(routinePhases, saved.rid) ||
    typeof saved.id !== 'string' ||
    !Number.isInteger(saved.index)
  )
    return null;
  const phase = routinePhases[saved.rid][saved.index];
  if (
    !phase ||
    !Number.isFinite(saved.left) ||
    saved.left <= 0 ||
    saved.left > phase.ms ||
    !Number.isFinite(saved.elapsedMs) ||
    saved.elapsedMs < 0
  )
    return null;
  return { ...saved, running: false, last: null };
}

export function nextPhase(activity) {
  const index = activity.index + 1;
  const next = routinePhases[activity.rid][index];
  return { ...activity, index, left: next?.ms ?? 0, complete: !next };
}

export function tickActivity(activity, now) {
  if (!activity.running || activity.complete) return activity;
  let delta = Math.max(0, now - activity.last);
  let current = { ...activity, last: now };

  while (delta >= current.left) {
    delta -= current.left;
    const elapsedMs = current.elapsedMs + current.left;
    if (current.kind === 'visual')
      return { ...current, left: 0, elapsedMs, complete: true };
    current = nextPhase({ ...current, elapsedMs });
    if (current.complete) return current;
  }
  return {
    ...current,
    left: current.left - delta,
    elapsedMs: current.elapsedMs + delta,
  };
}

export function remainingTotal(activity) {
  return routinePhases[activity.rid]
    .slice(activity.index + 1)
    .reduce((total, phase) => total + phase.ms, activity.left);
}
