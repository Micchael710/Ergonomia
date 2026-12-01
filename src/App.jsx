import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import {
  ExercisePage,
  PreparePage,
  ReminderPage,
  VisualPage,
} from './components/ActivityPages.jsx';
import { Home, Routines } from './components/DayPages.jsx';
import ErgonomicsPage from './components/ErgonomicsPage.jsx';
import ResultsPage from './components/ResultsPage.jsx';
import { ProfilePage, SchedulePage } from './components/SettingsPages.jsx';
import { destinations, Login, Shell } from './components/Shell.jsx';
import { recordActivity } from './domain/journal.js';
import { routines } from './domain/routines.js';
import {
  daySchedule,
  dueSlot,
  postpone,
  updateSlot,
} from './domain/schedule.js';
import {
  elapsedOf,
  journalCsv,
  realActive,
  SESSION_KEY,
} from './domain/storage.js';
import { DAILY_PAUSES, dayKey, EYE_INTERVAL, localTime } from './domain/time.js';
import { makeExercise, makeVisual } from './domain/timers.js';
import { useActivity } from './hooks/useActivity.js';
import { useJournal } from './hooks/useJournal.js';

const pages = new Set([
  ...destinations.map((item) => item.id),
  'registro',
  'preparar',
  'ejercicio',
  'visual',
  'recordatorio',
]);
const dataWarning =
  'El navegador impidió guardar los datos. Los cambios de esta sesión podrían perderse al cerrar o recargar.';
const sessionWarning =
  'El navegador impidió guardar la sesión o el avance de la rutina. Podrías perderlo al recargar.';

function currentPage() {
  const page = location.hash.slice(1);
  return pages.has(page) ? page : 'mi-dia';
}

function initialSession() {
  try {
    return { signedIn: sessionStorage.getItem(SESSION_KEY) === '1', ok: true };
  } catch {
    return { signedIn: false, ok: false };
  }
}

function notificationStatus() {
  return 'Notification' in window ? Notification.permission : 'unavailable';
}

function notifySystem(title, body) {
  if (!('Notification' in window) || Notification.permission !== 'granted')
    return;
  try {
    new Notification(title, { body, tag: 'pausa-activa-office' });
  } catch {
    // The in-app reminder remains visible if the system rejects its notification.
  }
}

export default function App() {
  const [session, setSession] = useState(initialSession);
  const { signedIn } = session;
  const [route, setRoute] = useState(currentPage);
  const [day, setDay] = useState(dayKey);
  const [currentTime, setCurrentTime] = useState(localTime);
  const [toast, setToast] = useState(null);
  const [permission, setPermission] = useState(notificationStatus);
  const [reminderKey, setReminderKey] = useState(null);
  const [visualResult, setVisualResult] = useState(null);
  const [preparation, setPreparation] = useState(null);
  const toastTimeout = useRef(null);
  const scrollContainer = useRef(null);
  const generation = useRef(0);
  const committing = useRef(false);
  const checkingReminder = useRef(false);

  const { journal, storageOk, update } = useJournal();
  const { theme } = journal.profile;
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  const timer = useActivity(signedIn, journal, finish);
  const { activity } = timer;
  const sessions = realActive(journal, day);
  const done = Math.min(DAILY_PAUSES, sessions.length);
  const seconds = Math.floor(
    sessions.reduce((sum, entry) => sum + elapsedOf(entry), 0) / 1000,
  );
  const limit = done === DAILY_PAUSES;
  const slots = daySchedule(journal, day);
  const nextEye = new Date(journal.nextEyeAt);
  const nextVisualTime =
    permission === 'granted' &&
    journal.profile.eyeReminder &&
    journal.nextEyeAt > 0
      ? localTime(nextEye)
      : null;
  const openSlot = slots.find((slot) => slot.status !== 'done');
  const reminderSlot = reminderKey
    ? slots.find((slot) => slot.key === reminderKey && slot.status !== 'done')
    : openSlot;
  const warning = !storageOk
    ? dataWarning
    : !session.ok || !timer.checkpointOk
      ? sessionWarning
      : '';
  const page =
    (route === 'ejercicio' && activity?.kind !== 'exercise') ||
    (route === 'preparar' && !preparation) ||
    (route === 'visual' && activity?.kind !== 'visual' && !visualResult)
      ? 'mi-dia'
      : route;

  function move(next) {
    if (next !== 'preparar') setPreparation(null);
    setRoute(next);
    if (location.hash !== '#' + next) location.hash = next;
  }

  function show(message, error = false) {
    window.clearTimeout(toastTimeout.current);
    setToast({ message, error });
    toastTimeout.current = window.setTimeout(() => setToast(null), 4200);
  }

  function changeSession(value) {
    let ok = true;
    try {
      if (value) sessionStorage.setItem(SESSION_KEY, '1');
      else sessionStorage.removeItem(SESSION_KEY);
    } catch {
      ok = false;
    }
    generation.current++;
    setSession({ signedIn: value, ok });
  }

  function login() {
    changeSession(true);
    move('mi-dia');
    void update((saved) => ({
      ...saved,
      nextEyeAt: Date.now() + EYE_INTERVAL,
    }));
  }

  function logout() {
    timer.cancel();
    setVisualResult(null);
    setReminderKey(null);
    window.clearTimeout(toastTimeout.current);
    setToast(null);
    changeSession(false);
    move('mi-dia');
  }

  function returnToActivity() {
    const running = timer.current();
    if (!running) return false;
    move(running.kind === 'exercise' ? 'ejercicio' : 'visual');
    show(
      running.kind === 'exercise'
        ? 'Continúa o termina la pausa activa en curso.'
        : 'Termina el descanso visual en curso.',
    );
    return true;
  }

  function preparePause(rid = null, slotKey = null) {
    if (committing.current || returnToActivity()) return;
    setPreparation({ rid, slotKey, from: page });
    move('preparar');
    setToast(null);
  }

  function startRoutine(rid, slotKey = null) {
    if (committing.current || returnToActivity()) return;
    const today = dayKey();
    setDay(today);
    if (realActive(journal, today).length >= DAILY_PAUSES) {
      show('Ya completaste las dos pausas activas de hoy.');
      return;
    }
    const options = daySchedule(journal, today).filter(
      (slot) => slot.status !== 'done',
    );
    const slot = slotKey
      ? options.find((entry) => entry.key === slotKey)
      : options[0];
    if (slotKey && !slot) {
      show('Esa pausa ya se completó.');
      return;
    }
    timer.start(
      makeExercise(
        rid,
        today,
        slot?.key ?? null,
        slotKey ? 'scheduled' : 'manual',
        performance.now(),
      ),
    );
    setReminderKey(null);
    move('ejercicio');
    setToast(null);
  }

  function startVisual() {
    if (committing.current || returnToActivity()) return;
    setVisualResult(null);
    timer.start(makeVisual(dayKey(), performance.now()));
    move('visual');
  }

  function stopExercise() {
    timer.cancel();
    move('mi-dia');
    show('La rutina quedó interrumpida y no se registró.');
  }

  function stopVisual() {
    if (timer.current()?.kind === 'visual') {
      timer.cancel();
      show('Descanso visual interrumpido.');
    }
    setVisualResult(null);
    move('mi-dia');
  }

  async function finish(value) {
    committing.current = true;
    const token = generation.current;
    const exercise = value.kind === 'exercise';
    const now = new Date();

    if (exercise) move('resultados');
    else setVisualResult({ logged: false });
    try {
      const result = await update((saved) => recordActivity(saved, value, now));
      if (token !== generation.current) return;
      if (!result.applied) {
        show('Ya se registraron dos pausas activas para ese día.');
        return;
      }
      if (!exercise) setVisualResult({ logged: result.saved });
      if (!result.saved) {
        show('El resultado está disponible solo en esta pestaña.', true);
        return;
      }
      show(
        exercise
          ? 'Pausa activa completada y guardada.'
          : 'Descanso visual terminado.',
      );
    } finally {
      committing.current = false;
    }
  }

  async function saveProfile(patch) {
    const result = await update((saved) => {
      const profile = { ...saved.profile, ...patch };
      const changed =
        profile.start !== saved.profile.start ||
        profile.end !== saved.profile.end;
      const today = dayKey();
      const slots = changed
        ? Object.fromEntries(
            Object.entries(saved.slots).filter(
              ([key]) => !key.startsWith(today + '-'),
            ),
          )
        : saved.slots;
      const restartEye =
        !saved.nextEyeAt || (profile.eyeReminder && !saved.profile.eyeReminder);
      return {
        ...saved,
        profile,
        slots,
        nextEyeAt: restartEye ? Date.now() + EYE_INTERVAL : saved.nextEyeAt,
      };
    });
    if (result.saved) {
      move('mi-dia');
      show('Jornada y preferencias guardadas.');
    }
    return result.saved;
  }

  function changeTheme(theme) {
    void update((saved) => ({
      ...saved,
      profile: { ...saved.profile, theme },
    }));
  }

  async function postponeSlot(key) {
    const result = await update((saved) => postpone(saved, dayKey(), key));
    if (!result.applied) {
      show(
        'No hay espacio para posponer esta pausa 10 minutos en la agenda.',
        true,
      );
      return false;
    }
    show(
      result.saved
        ? 'Pausa pospuesta 10 minutos.'
        : 'El cambio de horario se aplicó solo en esta pestaña.',
      !result.saved,
    );
    return true;
  }

  async function changeRoutine(key, rid) {
    if (!routines.includes(rid)) return;
    const result = await update((saved) => {
      const slot = daySchedule(saved, dayKey()).find((entry) => entry.key === key);
      if (!slot || slot.preferredRid === rid) return null;
      const pauseRoutines = [...saved.profile.pauseRoutines];
      pauseRoutines[slot.index] = rid;
      return { ...saved, profile: { ...saved.profile, pauseRoutines } };
    });
    if (result.applied) {
      show(
        result.saved ? 'Rutina guardada.' : 'La rutina cambió solo en esta pestaña.',
        !result.saved,
      );
    }
  }

  async function askPermission() {
    let status = notificationStatus();
    try {
      if (status === 'default') {
        await Notification.requestPermission();
        status = notificationStatus();
      }
    } catch {
      show('No se pudo solicitar el permiso de notificaciones.', true);
      return false;
    }
    setPermission(status);
    if (status === 'granted') return true;
    show(
      status === 'denied'
        ? 'Los avisos están bloqueados. Puedes permitirlos en el navegador.'
        : status === 'unavailable'
          ? 'Este navegador no admite avisos del sistema.'
          : 'Para activar el recordatorio, permite los avisos del navegador.',
      true,
    );
    return false;
  }

  function exportCsv() {
    const blob = new Blob([journalCsv(journal)], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'pausas_activas_' + dayKey() + '.csv';
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    show('Reporte CSV exportado.');
  }

  const routeChanged = useEffectEvent(() => {
    const next = currentPage();
    if (signedIn && next === 'visual' && !visualResult && !timer.current()) {
      preparePause();
    } else {
      if (next !== 'preparar') setPreparation(null);
      setRoute(next);
    }
  });

  useEffect(() => {
    window.addEventListener('hashchange', routeChanged);
    return () => window.removeEventListener('hashchange', routeChanged);
  }, []);

  const adjustScreen = useEffectEvent(() => {
    scrollContainer.current?.scrollTo(0, 0);
    const value = timer.current();
    if (value?.kind === 'exercise' && route !== 'ejercicio') timer.pause();
    if (value?.kind === 'visual' && route !== 'visual') {
      timer.cancel();
      show('Descanso visual interrumpido.');
    }
    if (route !== 'visual' && visualResult) setVisualResult(null);
  });

  useEffect(() => {
    adjustScreen();
  }, [route, signedIn]);

  const checkClock = useEffectEvent(async () => {
    const today = dayKey();
    const now = Date.now();
    if (today !== day) setDay(today);
    const time = localTime(new Date(now));
    if (time !== currentTime) setCurrentTime(time);
    const status = notificationStatus();
    if (status !== permission) setPermission(status);
    if (
      status !== 'granted' ||
      checkingReminder.current ||
      committing.current ||
      timer.current() ||
      route === 'preparar' ||
      route === 'recordatorio' ||
      (route === 'visual' && visualResult)
    )
      return;

    const deadlineReached = (saved) =>
      saved.profile.eyeReminder &&
      saved.nextEyeAt > 0 &&
      now >= saved.nextEyeAt &&
      document.visibilityState === 'visible';
    const canAnnounce = (saved) =>
      saved.profile.activeReminder && dueSlot(saved, today, now);
    if (!canAnnounce(journal) && !deadlineReached(journal) && journal.nextEyeAt)
      return;

    checkingReminder.current = true;
    const token = generation.current;
    let slot = null;
    let eye = false;
    try {
      await update((saved) => {
        if (
          token !== generation.current ||
          notificationStatus() !== 'granted' ||
          timer.current() ||
          committing.current ||
          ['preparar', 'recordatorio'].includes(currentPage())
        )
          return null;
        slot = canAnnounce(saved);
        if (slot) return updateSlot(saved, slot.key, { notified: true });
        eye = deadlineReached(saved);
        if (eye || !saved.nextEyeAt)
          return { ...saved, nextEyeAt: now + EYE_INTERVAL };
        return null;
      });
      if (
        token !== generation.current ||
        timer.current() ||
        committing.current ||
        currentPage() === 'preparar'
      )
        return;
      if (slot) {
        setReminderKey(slot.key);
        move('recordatorio');
        show('Es hora de una pausa activa.');
        notifySystem(
          'Pausa Activa Office',
          'Es hora de cambiar de postura y realizar una pausa.',
        );
      } else if (eye) {
        const message = 'Mira un objeto a unos 6 metros durante 20 segundos.';
        preparePause();
        show(message);
        notifySystem('Descanso visual', message);
      }
    } finally {
      checkingReminder.current = false;
    }
  });

  useEffect(() => {
    if (!signedIn) return;
    const interval = window.setInterval(checkClock, 1000);
    return () => window.clearInterval(interval);
  }, [signedIn]);

  if (!signedIn) return <Login onLogin={login} warning={warning} />;

  let content;
  switch (page) {
    case 'rutinas':
      content = (
        <Routines
          start={preparePause}
          limit={limit}
          startVisual={() => preparePause()}
          nextVisualTime={nextVisualTime}
        />
      );
      break;
    case 'jornada':
      content = (
        <SchedulePage
          profile={journal.profile}
          slots={slots}
          save={saveProfile}
          start={preparePause}
          postpone={postponeSlot}
          changeRoutine={changeRoutine}
          permission={permission}
          askPermission={askPermission}
        />
      );
      break;
    case 'registro':
      content = (
        <ProfilePage
          profile={journal.profile}
          save={saveProfile}
          changeTheme={changeTheme}
        />
      );
      break;
    case 'resultados':
      content = (
        <ResultsPage
          journal={journal}
          day={day}
          done={done}
          seconds={seconds}
          exportCsv={exportCsv}
        />
      );
      break;
    case 'base-ergonomica':
      content = <ErgonomicsPage />;
      break;
    case 'preparar':
      content = (
        <PreparePage
          rid={preparation.rid}
          back={() => move(preparation.from)}
          start={() => {
            if (preparation.rid) startRoutine(preparation.rid, preparation.slotKey);
            else startVisual();
          }}
        />
      );
      break;
    case 'ejercicio':
      content = (
        <ExercisePage
          activity={activity}
          repeat={journal.repeatEvery}
          onRepeat={(repeatEvery) =>
            void update((saved) => ({ ...saved, repeatEvery }))
          }
          pause={timer.toggle}
          next={timer.skip}
          close={stopExercise}
        />
      );
      break;
    case 'visual':
      content = (
        <VisualPage
          activity={activity}
          completed={Boolean(visualResult)}
          logged={visualResult?.logged}
          pause={timer.toggle}
          close={stopVisual}
          results={() => move('resultados')}
        />
      );
      break;
    case 'recordatorio':
      content = (
        <ReminderPage
          slot={reminderSlot}
          close={() => move('mi-dia')}
          start={() =>
            preparePause(reminderSlot?.rid ?? 'full', reminderSlot?.key)
          }
          postpone={async () => {
            if (reminderSlot && (await postponeSlot(reminderSlot.key))) {
              setReminderKey(null);
              move('jornada');
            }
          }}
        />
      );
      break;
    default:
      content = (
        <Home
          day={day}
          currentTime={currentTime}
          done={done}
          seconds={seconds}
          limit={limit}
          slots={slots}
          start={preparePause}
          startVisual={() => preparePause()}
          nextVisualTime={nextVisualTime}
        />
      );
  }

  return (
    <Shell
      page={page}
      name={journal.profile.name}
      profileActivity={journal.profile.activity}
      theme={theme}
      changeTheme={changeTheme}
      warning={warning}
      onLogout={logout}
      pendingSlots={slots.filter((slot) => slot.status !== 'done')}
      visualReminder={dayKey(nextEye) === day ? nextVisualTime : null}
      resume={activity?.kind === 'exercise' && page !== 'ejercicio'}
      toast={toast}
      scrollContainer={scrollContainer}
    >
      {content}
    </Shell>
  );
}
