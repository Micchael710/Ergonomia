import { titles } from './routines.js';
import { EYE_DURATION, validSchedule } from './time.js';

const LEGACY_KEY = 'pausa_activa_office_v3_20261109';
export const JOURNAL_KEY = 'pausa_activa_office_react_v1';
export const SESSION_KEY = JOURNAL_KEY + '_session';
export const CHECKPOINT_KEY = JOURNAL_KEY + '_exercise';

export const defaultProfile = {
  name: '',
  activity: 'Trabajo administrativo',
  theme: 'light',
  start: '08:00',
  end: '16:00',
  pauseRoutines: ['full', 'neck'],
  activeReminder: false,
  eyeReminder: false,
};

export const emptyJournal = {
  profile: defaultProfile,
  sessions: [],
  visuals: [],
  slots: {},
  nextEyeAt: 0,
  repeatEvery: 4,
};

export function readJournal() {
  const raw =
    localStorage.getItem(JOURNAL_KEY) ?? localStorage.getItem(LEGACY_KEY);
  if (raw === null) return emptyJournal;
  const value = JSON.parse(raw);
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('Formato de almacenamiento inválido');
  }
  const profile = { ...defaultProfile, ...value.profile };
  profile.theme = profile.theme === 'dark' ? 'dark' : defaultProfile.theme;
  profile.pauseRoutines = defaultProfile.pauseRoutines.map((fallback, index) => {
    const rid = profile.pauseRoutines?.[index];
    return Object.hasOwn(titles, rid) ? rid : fallback;
  });
  if (!validSchedule(profile.start, profile.end)) {
    profile.start = defaultProfile.start;
    profile.end = defaultProfile.end;
  }
  return {
    profile,
    sessions: Array.isArray(value.sessions) ? value.sessions : [],
    visuals: Array.isArray(value.visuals) ? value.visuals : [],
    slots: value.slots && typeof value.slots === 'object' ? value.slots : {},
    nextEyeAt: Number.isFinite(value.nextEyeAt) ? value.nextEyeAt : 0,
    repeatEvery: [2, 4, 6].includes(value.repeatEvery) ? value.repeatEvery : 4,
  };
}

export function writeJournal(journal) {
  localStorage.setItem(JOURNAL_KEY, JSON.stringify(journal));
}

export function withJournalLock(task) {
  if (!navigator.locks) return Promise.resolve().then(task);
  let entered = false;
  return navigator.locks
    .request(JOURNAL_KEY, () => {
      entered = true;
      return task();
    })
    .catch((error) => {
      if (entered) throw error;
      return task();
    });
}

function isReal(entry) {
  return (
    entry &&
    typeof entry.day === 'string' &&
    typeof entry.time === 'string' &&
    !entry.test &&
    !entry.demo &&
    !entry.simulated &&
    !entry.isTest &&
    !/^(prueba|test|demo|simulaci[oó]n|simulado)$/i.test(
      entry.mode ?? entry.modo ?? '',
    )
  );
}

export function realActive(journal, day) {
  return journal.sessions.filter(
    (entry) =>
      isReal(entry) &&
      Object.hasOwn(titles, entry.rid) &&
      (day === undefined || entry.day === day),
  );
}

export function realVisuals(journal, day) {
  return journal.visuals.filter(
    (entry) => isReal(entry) && (day === undefined || entry.day === day),
  );
}

export function elapsedOf(entry) {
  const milliseconds = Number.isFinite(entry.elapsedMs)
    ? entry.elapsedMs
    : Number(entry.duration) * 1000;
  return Number.isFinite(milliseconds) ? Math.max(0, milliseconds) : 0;
}

export function activeKind(entry) {
  return (entry.source ?? (entry.slotKey ? 'scheduled' : 'manual')) ===
    'scheduled'
    ? 'Programada'
    : 'Manual';
}

export function journalCsv(journal) {
  const rows = [
    ['Fecha', 'Hora', 'Rutina', 'Duración (s)', 'Tipo', 'Estado', 'Modo'],
    ...realActive(journal).map((entry) => [
      entry.day,
      entry.time,
      titles[entry.rid],
      elapsedOf(entry) / 1000,
      activeKind(entry),
      'Completa',
      'Real',
    ]),
    ...realVisuals(journal).map((entry) => [
      entry.day,
      entry.time,
      'Descanso visual',
      EYE_DURATION / 1000,
      'Visual',
      'Completa',
      'Real',
    ]),
  ];
  return (
    '\ufeff' +
    rows
      .map((row) =>
        row
          .map((value) => '"' + String(value).replaceAll('"', '""') + '"')
          .join(';'),
      )
      .join('\r\n')
  );
}
