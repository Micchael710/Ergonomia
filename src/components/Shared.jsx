import Icon from './Icon.jsx';

export function Header({ eyebrow, title, subtitle, children }) {
  return (
    <header className="split-header">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="subtitle">{subtitle}</p>
      </div>
      {children}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer-note">
      Proyecto académico · Datos almacenados localmente
    </footer>
  );
}

export function VisualBanner({ onStart }) {
  return (
    <div className="visual-banner">
      <div className="visual-left">
        <Icon name="eye" />
        <div>
          <b>Descanso visual opcional</b>
          <small>
            Cada 20 minutos, mira a unos 6 metros durante 20 segundos.
          </small>
        </div>
      </div>
      <button className="text-link" onClick={onStart}>
        Descansar la vista →
      </button>
    </div>
  );
}
