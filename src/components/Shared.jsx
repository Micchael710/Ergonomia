import Icon from './Icon.jsx';

export function Avatar({ name, as: Element = 'span', ...props }) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');

  return (
    <Element className="avatar" {...props}>
      {initials || 'PA'}
    </Element>
  );
}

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

export function VisualBanner({ onStart, nextTime }) {
  return (
    <div className="visual-banner">
      <div className="visual-left">
        <Icon name="eye" />
        <div>
          <b>Descanso visual opcional</b>
          <small>
            Cada 20 minutos, mira a unos 6 metros durante 20 segundos.
          </small>
          {nextTime && (
            <small>Próximo descanso a las <time dateTime={nextTime}>{nextTime}</time></small>
          )}
        </div>
      </div>
      <button className="text-link" onClick={onStart}>
        Descansar la vista
      </button>
    </div>
  );
}
