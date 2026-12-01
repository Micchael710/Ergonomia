import { daySchedule } from './schedule.js';
import { realActive } from './storage.js';
import { DAILY_PAUSES, dayKey, EYE_INTERVAL, localTime } from './time.js';

export function recordActivity(journal, activity, now) {
  const exercise = activity.kind === 'exercise';
  const entry = {
    id: activity.id,
    day: exercise ? activity.day : dayKey(now),
    time: localTime(now),
    recordedAt: now.getTime(),
  };

  if (!exercise) {
    if (journal.visuals.some((item) => item?.id === activity.id)) return null;
    return {
      ...journal,
      visuals: [...journal.visuals, entry],
      nextEyeAt: now.getTime() + EYE_INTERVAL,
    };
  }

  const real = realActive(journal, activity.day);
  if (
    real.length >= DAILY_PAUSES ||
    real.some((item) => item.id === activity.id)
  )
    return null;
  const candidates = daySchedule(journal, activity.day).filter(
    (slot) => slot.status !== 'done',
  );
  const slotKey =
    candidates.find((slot) => slot.key === activity.slotKey)?.key ??
    candidates[0]?.key ??
    null;
  const elapsedMs = Math.round(activity.elapsedMs);

  return {
    ...journal,
    sessions: [
      ...journal.sessions,
      {
        ...entry,
        rid: activity.rid,
        slotKey,
        source: activity.source,
        elapsedMs,
        duration: Math.floor(elapsedMs / 1000),
      },
    ],
  };
}
