export const DAILY_PAUSES = 2;
export const PAUSE_MINUTES = 5;
export const EYE_INTERVAL = 20 * 60_000;
export const EYE_DURATION = 20_000;

export function dayKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return year + '-' + month + '-' + day;
}

export function localTime(date = new Date()) {
  return clock(date.getHours() * 60 + date.getMinutes());
}

export function clock(seconds) {
  return [Math.floor(seconds / 60), seconds % 60]
    .map((value) => String(value).padStart(2, '0'))
    .join(':');
}

export function countdown(ms) {
  return clock(Math.max(0, Math.ceil(ms / 1000)));
}

export function durationLabel(seconds, alwaysSeconds = false) {
  if (!alwaysSeconds && seconds < 60) return seconds + ' s';
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return (
    minutes +
    ' min' +
    (alwaysSeconds || remainder ? ' ' + remainder + ' s' : '')
  );
}

export function minutesOf(time) {
  if (typeof time !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time))
    return NaN;
  const [hour, minute] = time.split(':').map(Number);
  return hour * 60 + minute;
}

export function validSchedule(start, end) {
  return minutesOf(end) - minutesOf(start) >= DAILY_PAUSES * PAUSE_MINUTES;
}
