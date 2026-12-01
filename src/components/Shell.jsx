import { useRef, useState } from 'react';
import { zones } from '../domain/routines.js';
import Icon from './Icon.jsx';
import { Avatar, Footer } from './Shared.jsx';

export const destinations = [
  { id: 'mi-dia', label: 'Mi día', icon: 'house' },
  { id: 'rutinas', label: 'Rutinas', icon: 'grid' },
  { id: 'jornada', label: 'Mi jornada', icon: 'calendar' },
  { id: 'resultados', label: 'Resultados', icon: 'chart' },
  {
    id: 'base-ergonomica',
    label: 'Base ergonómica',
    short: 'Ergonomía',
    icon: 'file',
  },
];

function Emblem() {
  return (
    <span className="brand-emblem" aria-hidden="true">
      <i />
      <i />
    </span>
  );
}

export function Login({ onLogin, warning }) {
  const [error, setError] = useState('');
  function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (
      data.get('username').trim() === 'demo' &&
      data.get('password') === 'Pausa2026'
    ) {
      onLogin();
      return;
    }
    setError('Usuario o contraseña incorrectos.');
    form.elements.password.focus();
  }
  return (
    <div className="login-layout">
      <main className="demo-login" aria-labelledby="demoLoginTitle">
        <form className="card" onSubmit={submit}>
          <Emblem />
          <h1 id="demoLoginTitle">Pausa Activa Office</h1>
          <p className="subtitle">Inicia sesión para abrir tu jornada.</p>
          <label className="field">
            Usuario
            <input
              name="username"
              autoComplete="username"
              autoCapitalize="none"
              required
            />
          </label>
          <label className="field">
            Contraseña
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </label>
          {error && (
            <p className="login-error" role="alert">
              {error}
            </p>
          )}
          <button className="primary-btn" type="submit">
            Iniciar sesión
          </button>
          {warning && (
            <p className="note-alert" role="status">
              {warning}
            </p>
          )}
        </form>
      </main>
      <Footer />
    </div>
  );
}

function NavLinks({ page, mobile }) {
  return destinations.map(({ id, label, short, icon }) => (
    <a
      href={'#' + id}
      className={mobile ? 'mobile-tab' : 'side-link'}
      aria-current={page === id ? 'page' : undefined}
      key={id}
    >
      <Icon name={icon} />
      <span>{mobile ? (short ?? label) : label}</span>
    </a>
  ));
}

function Notifications({ pendingSlots, visualReminder }) {
  return (
    <>
      <button
        className="top-icon icon-button"
        aria-label="Notificaciones"
        popoverTarget="notification-panel"
      >
        <Icon name="bell" />
      </button>
      <section
        className="card topbar-panel notification-panel"
        id="notification-panel"
        aria-label="Recordatorios de hoy"
        popover="auto"
      >
        <h2>Recordatorios de hoy</h2>
        {pendingSlots.length || visualReminder ? (
          <ul>
            {pendingSlots.map((slot) => (
              <li key={slot.key}>
                <time dateTime={slot.time}>{slot.time}</time>
                <span>{zones[slot.rid]}</span>
              </li>
            ))}
            {visualReminder && (
              <li>
                <time dateTime={visualReminder}>{visualReminder}</time>
                <span>Descanso visual</span>
              </li>
            )}
          </ul>
        ) : (
          <p>No tienes recordatorios pendientes.</p>
        )}
      </section>
    </>
  );
}

function ProfileMenu({ name, activity, page, onLogout }) {
  const panel = useRef(null);
  return (
    <>
      <Avatar
        as="button"
        type="button"
        name={name}
        className="avatar profile-trigger"
        aria-label="Menú de perfil"
        popoverTarget="profile-panel"
      />
      <section
        ref={panel}
        className="card topbar-panel profile-panel"
        id="profile-panel"
        aria-label="Opciones de perfil"
        popover="auto"
      >
        <div className="profile-panel-identity">
          <strong>{name || 'Trabajador'}</strong>
          <small>{activity}</small>
        </div>
        <a
          href="#registro"
          aria-current={page === 'registro' ? 'page' : undefined}
          onClick={() => panel.current.hidePopover()}
        >
          Mi perfil y preferencias
        </a>
        <button type="button" onClick={onLogout}>
          Cerrar sesión
        </button>
      </section>
    </>
  );
}

export function Shell({
  page,
  name,
  profileActivity,
  theme,
  changeTheme,
  warning,
  onLogout,
  pendingSlots,
  visualReminder,
  resume,
  toast,
  scrollContainer,
  children,
}) {
  const dark = theme === 'dark';
  const themeLabel = dark ? 'Activar modo claro' : 'Activar modo oscuro';
  return (
    <div className="app">
      <aside className="sidebar">
        <a
          aria-label="Ir al panel de Pausa Activa Office"
          className="brand"
          href="#mi-dia"
        >
          <Emblem />
          <span className="brand-name">
            pausa<small>ACTIVA OFFICE</small>
          </span>
        </a>
        <p className="side-label">TU ESPACIO DE BIENESTAR</p>
        <nav className="menu" aria-label="Menú principal">
          <NavLinks page={page} />
        </nav>
        <div className="side-bottom">
          <span className="sun-mark" aria-hidden="true">
            ✳
          </span>
          <p>
            Tu próxima pausa
            <br />
            también es importante.
          </p>
        </div>
      </aside>
      <div className="site">
        <header className="topbar">
          <a className="bread" href="#mi-dia">
            Mi espacio
          </a>
          <div className="topbar-right">
            <Notifications
              pendingSlots={pendingSlots}
              visualReminder={visualReminder}
            />
            <button
              type="button"
              className="top-icon icon-button theme-toggle"
              aria-label={themeLabel}
              title={themeLabel}
              onClick={() => changeTheme(dark ? 'light' : 'dark')}
            >
              <Icon name={dark ? 'sun' : 'moon'} />
            </button>
            <ProfileMenu
              name={name}
              activity={profileActivity}
              page={page}
              onLogout={onLogout}
            />
          </div>
        </header>
        <div className="site-content" ref={scrollContainer}>
          <main id="contenido">
            {warning && (
              <p className="note-alert app-warning" role="status">
                {warning}
              </p>
            )}
            {resume && (
              <div className="resume-banner">
                <span>Tienes una pausa activa en curso.</span>
                <a className="soft-btn mini-btn" href="#ejercicio">
                  Volver a la pausa
                </a>
              </div>
            )}
            {children}
          </main>
          <Footer />
        </div>
      </div>
      <nav className="mobile-tabbar" aria-label="Navegación móvil">
        <NavLinks page={page} mobile />
      </nav>
      <div
        aria-live="polite"
        className={
          'toast' + (toast ? ' visible' : '') + (toast?.error ? ' error' : '')
        }
        role="status"
      >
        {toast?.message}
      </div>
    </div>
  );
}
