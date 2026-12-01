import { useState } from 'react';
import { validSchedule } from '../domain/time.js';
import Agenda from './Agenda.jsx';
import { Avatar, Header } from './Shared.jsx';

const activities = [
  'Trabajo administrativo',
  'Uso intensivo de computadora',
  'Atención al cliente',
  'Trabajo remoto',
];

function ScheduleFields({ profile }) {
  return (
    <div className="form-grid">
      <label className="field">
        Inicio de jornada
        <input name="start" type="time" defaultValue={profile.start} required />
      </label>
      <label className="field">
        Fin de jornada
        <input name="end" type="time" defaultValue={profile.end} required />
      </label>
    </div>
  );
}

function useSettingsSubmit(save, isProfile) {
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const { start, end } = Object.fromEntries(data);
    const name = isProfile ? data.get('name').trim() : null;

    if (isProfile && !name) {
      setError('Escribe el nombre del trabajador.');
      form.elements.name.focus();
      return;
    }
    if (!validSchedule(start, end)) {
      setError(
        'La jornada debe durar al menos 10 minutos y terminar el mismo día.',
      );
      return;
    }
    setSaving(true);
    const saved = await save(
      isProfile
        ? { start, end, name, activity: data.get('activity') }
        : {
            start,
            end,
            activeReminder: data.has('activeReminder'),
            eyeReminder: data.has('eyeReminder'),
          },
    );
    setSaving(false);
    setError(
      saved
        ? ''
        : 'Los cambios se aplicaron solo en esta pestaña. El navegador impidió guardarlos.',
    );
  }
  return { submit, error, saving };
}

export function SchedulePage({
  profile,
  slots,
  save,
  start,
  postpone,
  changeRoutine,
  permission,
  askPermission,
}) {
  const { submit, error, saving } = useSettingsSubmit(save, false);
  const [reminders, setReminders] = useState(() => ({
    activeReminder: permission === 'granted' && profile.activeReminder,
    eyeReminder: permission === 'granted' && profile.eyeReminder,
  }));
  const [requesting, setRequesting] = useState(false);

  async function toggleReminder(event) {
    const { name, checked } = event.currentTarget;
    if (checked && permission !== 'granted') {
      setRequesting(true);
      const allowed = await askPermission();
      setRequesting(false);
      if (!allowed) return;
    }
    setReminders((saved) => ({ ...saved, [name]: checked }));
  }

  return (
    <section className="screen" aria-label="Mi jornada">
      <Header
        eyebrow="Haz espacio en tu día"
        title="Tu jornada, a tu ritmo."
        subtitle="La agenda distribuye dos pausas activas dentro de tu horario."
      />
      <div className="two-col">
        <section className="card form-card">
          <h3>Organiza tus pausas</h3>
          <form onSubmit={submit}>
            <ScheduleFields profile={profile} />
            <label className="label-switch working-switch">
              Recordatorios de pausas activas
              <input
                name="activeReminder"
                type="checkbox"
                checked={permission === 'granted' && reminders.activeReminder}
                disabled={requesting}
                onChange={toggleReminder}
              />
            </label>
            <label className="label-switch working-switch">
              Recordatorio visual cada 20 minutos
              <input
                name="eyeReminder"
                type="checkbox"
                checked={permission === 'granted' && reminders.eyeReminder}
                disabled={requesting}
                onChange={toggleReminder}
              />
            </label>
            <button className="primary-btn" disabled={saving || requesting}>
              Guardar mi jornada
            </button>
            {error && (
              <p className="feedback error" role="alert">
                {error}
              </p>
            )}
          </form>
        </section>
        <section className="card schedule-agenda">
          <div className="section-line">
            <h3 className="card-title">Pausas programadas</h3>
            <span className="badge-soft">{slots.length} hoy</span>
          </div>
          <Agenda
            slots={slots}
            start={start}
            postpone={postpone}
            changeRoutine={changeRoutine}
          />
        </section>
      </div>
    </section>
  );
}

export function ProfilePage({ profile, save, changeTheme }) {
  const { submit, error, saving } = useSettingsSubmit(save, true);
  return (
    <section className="screen" aria-label="Mi perfil">
      <Header
        eyebrow="Registro del trabajador"
        title="Tu pausa empieza aquí."
        subtitle="Configura tu perfil y tu horario para organizar las pausas."
      />
      <div className="registration-grid">
        <aside className="registration-display">
          <Avatar name={profile.name} aria-hidden="true" />
          <div>
            <h2>{profile.name || 'Trabajador'}</h2>
            <p>{profile.activity}</p>
          </div>
        </aside>
        <form className="card form-card" onSubmit={submit}>
          <h3>Mi perfil de trabajo</h3>
          <label className="field">
            Nombre del trabajador
            <input
              name="name"
              autoComplete="name"
              maxLength={90}
              placeholder="Escribe tu nombre"
              defaultValue={profile.name}
              required
            />
          </label>
          <label className="field">
            Tipo de actividad
            <select name="activity" defaultValue={profile.activity}>
              {activities.map((activity) => (
                <option key={activity}>{activity}</option>
              ))}
            </select>
          </label>
          <ScheduleFields profile={profile} />
          <label className="field">
            Tema de la página
            <select
              value={profile.theme}
              onChange={(event) => changeTheme(event.currentTarget.value)}
            >
              <option value="light">Claro</option>
              <option value="dark">Oscuro</option>
            </select>
          </label>
          <button className="primary-btn" disabled={saving}>
            Guardar y continuar
          </button>
          {error && (
            <p className="feedback error" role="alert">
              {error}
            </p>
          )}
          <p className="form-note">
            Tu horario permite programar dos pausas activas al día.
          </p>
        </form>
      </div>
    </section>
  );
}
