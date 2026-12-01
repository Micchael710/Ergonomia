import assert from 'node:assert/strict';
import { test } from 'node:test';
import { recordActivity } from '../src/domain/journal.js';
import {
  routineBlocks,
  routinePhases,
  secondsOf,
} from '../src/domain/routines.js';
import { daySchedule, dueSlot, postpone } from '../src/domain/schedule.js';
import {
  defaultProfile,
  emptyJournal,
  journalCsv,
  realActive,
  realVisuals,
} from '../src/domain/storage.js';
import {
  dayKey,
  durationLabel,
  EYE_INTERVAL,
  validSchedule,
} from '../src/domain/time.js';
import {
  makeExercise,
  makeVisual,
  nextPhase,
  restoreExercise,
  tickActivity,
} from '../src/domain/timers.js';

const date = new Date(2026, 11, 1, 9);
const today = dayKey(date);

test('cada rutina por zona termina con sus propios ejercicios y la completa dura cinco minutos', () => {
  assert.deepEqual(routineBlocks, {
    full: ['N', 'H', 'M', 'P', 'E', 'L', 'C'],
    neck: ['N', 'G'],
    shoulders: ['H'],
    wrists: ['M', 'U'],
    back: ['E'],
    legs: ['L'],
  });
  assert.deepEqual(
    Object.keys(routinePhases).map(secondsOf),
    [300, 80, 40, 80, 50, 50],
  );
  for (const rid of Object.keys(routineBlocks)) {
    const duration = secondsOf(rid) * 1000;
    const activity = makeExercise(rid, today, null, 'manual', 0);
    assert.equal(tickActivity(activity, duration - 1).complete, false);
    assert.equal(tickActivity(activity, duration).complete, true);
  }
  assert.equal(durationLabel(secondsOf('shoulders')), '40 s');
});

test('avanzar a mano contabiliza solo los milisegundos transcurridos y permite completar', () => {
  let activity = tickActivity(
    makeExercise('full', today, null, 'manual', 0),
    2420,
  );
  while (!activity.complete) activity = nextPhase(activity);
  assert.equal(activity.elapsedMs, 2420);
  const journal = recordActivity(emptyJournal, activity, date);
  assert.equal(realActive(journal, today).length, 1);
  assert.equal(journal.sessions[0].duration, 2);
  assert.match(journalCsv(journal), /"Una pausa completa";"2\.42";"Manual"/);
  assert.equal(recordActivity(journal, activity, date), null);
});

test('la recuperación conserva la fase y el tiempo y el avance automático completa cinco minutos', () => {
  const initial = makeExercise('full', today, null, 'manual', 0);
  const saved = tickActivity(initial, 17_200);
  assert.equal(saved.index, 1);
  assert.equal(saved.left, 2800);
  const restored = restoreExercise(JSON.parse(JSON.stringify(saved)), today);
  assert.equal(restored.running, false);
  assert.equal(tickActivity(restored, 70_000).left, 2800);
  const continued = tickActivity(
    { ...restored, running: true, last: 70_000 },
    73_000,
  );
  assert.equal(continued.index, 2);
  assert.equal(continued.left, 14_800);
  const finished = tickActivity(continued, 400_000);
  assert.equal(finished.complete, true);
  assert.equal(finished.elapsedMs, 300_000);
});

test('dos pausas reales, límite diario, exclusión de pruebas y descanso visual por separado', () => {
  let journal = {
    ...emptyJournal,
    sessions: [
      { day: today, time: '08:30', rid: 'full', duration: 300, test: true },
    ],
    visuals: [{ day: today, time: '08:40', test: true }],
  };
  for (let done = 1; done <= 2; done++) {
    const exercise = tickActivity(
      makeExercise('full', today, null, 'manual', 0),
      300_000,
    );
    journal = recordActivity(journal, exercise, date);
    assert.equal(realActive(journal, today).length * 50, done * 50);
  }
  const third = tickActivity(
    makeExercise('legs', today, null, 'manual', 0),
    secondsOf('legs') * 1000,
  );
  assert.equal(recordActivity(journal, third, date), null);
  const beforeEnd = tickActivity(makeVisual(today, 0), 19_999);
  assert.equal(beforeEnd.complete, undefined);
  const visual = tickActivity(beforeEnd, 20_000);
  assert.equal(visual.elapsedMs, 20_000);
  journal = recordActivity(journal, visual, date);
  assert.equal(journal.nextEyeAt, date.getTime() + EYE_INTERVAL);
  assert.equal(realVisuals(journal, today).length, 1);
  assert.equal(realActive(journal, today).length, 2);
  assert.match(journalCsv(journal), /"Descanso visual";"20";"Visual"/);
  assert.doesNotMatch(journalCsv(journal), /08:30|08:40/);
});

test('dos pausas dentro de jornada y posposición posible solo si hay espacio', () => {
  const [first, second] = daySchedule(emptyJournal, today);
  assert.deepEqual([first.time, second.time], ['10:37', '13:18']);
  const rescheduled = postpone(emptyJournal, today, first.key);
  assert.equal(daySchedule(rescheduled, today)[0].time, '10:47');
  assert.equal(
    dueSlot(rescheduled, today, new Date(today + 'T10:47:01').getTime()).key,
    first.key,
  );
  assert.equal(
    dueSlot(rescheduled, today, new Date(today + 'T10:37:01').getTime()),
    undefined,
  );
  const compact = {
    ...emptyJournal,
    profile: { ...defaultProfile, start: '08:30', end: '08:40' },
  };
  assert.deepEqual(
    daySchedule(compact, today).map((slot) => slot.time),
    ['08:30', '08:35'],
  );
  assert.equal(
    postpone(compact, today, daySchedule(compact, today)[0].key),
    null,
  );
  assert.equal(validSchedule('08:30', '08:39'), false);
});
