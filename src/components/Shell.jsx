import { useState } from 'react';
import Icon from './Icon.jsx';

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

export function Shell({
  page,
  name,
  warning,
  onLogout,
  onReminder,
  resume,
  toast,
  children,
}) {
  const initials = name.trim()
    ? name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word[0].toUpperCase())
        .join('')
    : 'PA';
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
          <a
            className="account"
            href="#registro"
            aria-current={page === 'registro' ? 'page' : undefined}
          >
            <span className="avatar">{initials}</span>
            <span>
              <b>{name || 'Trabajador'}</b>
              <small>Mi perfil y preferencias</small>
            </span>
          </a>
        </div>
      </aside>
      <div className="site">
        <header className="topbar">
          <a className="bread" href="#mi-dia">
            Mi espacio <span>/</span> Pausa Activa Office
          </a>
          <div className="topbar-right">
            <button
              className="top-icon icon-button"
              aria-label="Ver recordatorio"
              onClick={onReminder}
            >
              <Icon name="bell" />
            </button>
            <a
              className="avatar"
              aria-label="Mi perfil"
              title="Mi perfil"
              href="#registro"
              aria-current={page === 'registro' ? 'page' : undefined}
            >
              {initials}
            </a>
            <button className="outline-btn mini-btn logout" onClick={onLogout}>
              Cerrar sesión
            </button>
          </div>
        </header>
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
        <main id="contenido">{children}</main>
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
