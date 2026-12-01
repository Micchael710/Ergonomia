import { useState } from 'react';
import { validSchedule } from '../domain/time.js';
import Agenda from './Agenda.jsx';
import MotionVideo from './MotionVideo.jsx';
import { Footer, Header } from './Shared.jsx';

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
  permission,
  askPermission,
}) {
  const { submit, error, saving } = useSettingsSubmit(save, false);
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
                defaultChecked={profile.activeReminder}
              />
            </label>
            <label className="label-switch working-switch">
              Recordatorio visual cada 20 minutos
              <input
                name="eyeReminder"
                type="checkbox"
                defaultChecked={profile.eyeReminder}
              />
            </label>
            <p className="form-note">
              Cada pausa dura hasta cinco minutos. Puedes posponerla 10 minutos
              si hay espacio en la agenda.
            </p>
            <button className="primary-btn" disabled={saving}>
              Guardar mi jornada ✓
            </button>
            {error && (
              <p className="feedback error" role="alert">
                {error}
              </p>
            )}
          </form>
          <div className="faux-divider" />
          <div className="notification-actions">
            <button className="outline-btn mini-btn" onClick={askPermission}>
              Activar avisos del navegador
            </button>
          </div>
          <p className="form-note">
            Los avisos dentro de la página funcionan mientras esté abierta.
            Permiso de notificaciones: {permission}.
          </p>
          <p className="form-note">
            Las pausas complementan los ajustes de silla, pantalla y teclado.
          </p>
        </section>
        <section className="card">
          <div className="section-line">
            <h3 className="card-title">Pausas programadas</h3>
            <span className="badge-soft">{slots.length} hoy</span>
          </div>
          <Agenda slots={slots} start={start} postpone={postpone} />
        </section>
      </div>
      <Footer />
    </section>
  );
}

export function ProfilePage({ profile, save }) {
  const { submit, error, saving } = useSettingsSubmit(save, true);
  return (
    <section className="screen" aria-label="Mi perfil">
      <Header
        eyebrow="Registro del trabajador"
        title="Tu pausa empieza aquí."
        subtitle="Configura tu perfil y tu horario para organizar las pausas."
      />
      <div className="registration-grid">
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
        <aside className="registration-display">
          <MotionVideo
            code="N"
            label="Inclinación lateral suave del cuello"
            respectMotion
          />
          <h2>Haz espacio para moverte.</h2>
          <p>Dos pausas activas al día con rutinas de hasta cinco minutos.</p>
        </aside>
      </div>
      <Footer />
    </section>
  );
}
