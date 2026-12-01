import { clock, DAILY_PAUSES, minutesOf, PAUSE_MINUTES } from './time.js';
import { defaultProfile, realActive } from './storage.js';

export function daySchedule(journal, day) {
  const { start, end } = journal.profile;
  const begin = minutesOf(start);
  const last = minutesOf(end);
  const available = last - begin - DAILY_PAUSES * PAUSE_MINUTES;
  if (!(available >= 0)) return [];

  const sessions = realActive(journal, day);
  const claimed = new Set();
  const slots = Array.from({ length: DAILY_PAUSES }, (_, index) => {
    const key = day + '-pausa-' + (index + 1);
    const meta = journal.slots[key];
    const delay = Number.isInteger(meta?.delay) ? Math.max(0, meta.delay) : 0;
    const scheduled =
      begin +
      index * PAUSE_MINUTES +
      Math.round(((index + 1) * available) / (DAILY_PAUSES + 1)) +
      delay;
    const session = sessions.find((entry) => entry.slotKey === key);
    if (session) claimed.add(session);
    return {
      key,
      index,
      scheduled,
      time: clock(scheduled),
      delay,
      notified: Boolean(meta?.notified),
      session,
      preferredRid:
        journal.profile.pauseRoutines?.[index] ??
        defaultProfile.pauseRoutines[index],
    };
  });

  const unassigned = sessions.filter((entry) => !claimed.has(entry));
  return slots.map((slot) => {
    const session = slot.session ?? unassigned.shift();
    return {
      ...slot,
      rid: session?.rid ?? slot.preferredRid,
      status: session ? 'done' : slot.delay ? 'postponed' : 'pending',
    };
  });
}

export function postpone(journal, day, key) {
  const slots = daySchedule(journal, day);
  const slot = slots.find((entry) => entry.key === key);
  if (!slot || slot.status === 'done') return null;
  const next = slot.scheduled + 10;
  const overlaps = slots.some(
    (other) =>
      other.key !== key &&
      other.status !== 'done' &&
      Math.abs(other.scheduled - next) < PAUSE_MINUTES,
  );
  if (overlaps || next + PAUSE_MINUTES > minutesOf(journal.profile.end))
    return null;
  return updateSlot(journal, key, { delay: slot.delay + 10, notified: false });
}

export function updateSlot(journal, key, patch) {
  return {
    ...journal,
    slots: { ...journal.slots, [key]: { ...journal.slots[key], ...patch } },
  };
}

export function dueSlot(journal, day, now) {
  return daySchedule(journal, day).find((slot) => {
    const due = new Date(day + 'T' + slot.time + ':00').getTime();
    return (
      slot.status !== 'done' &&
      !slot.notified &&
      now >= due &&
      now - due < PAUSE_MINUTES * 60_000
    );
  });
}
