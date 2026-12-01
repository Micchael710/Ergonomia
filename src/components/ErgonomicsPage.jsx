import Icon from './Icon.jsx';
import MotionVideo from './MotionVideo.jsx';
import { Footer, Header } from './Shared.jsx';

const topics = [
  [
    'monitor',
    'Pantalla y mirada',
    'Coloca el monitor frente a ti y a una distancia cómoda. Evita mantener el cuello girado de forma sostenida.',
  ],
  [
    'activity',
    'Silla y espalda',
    'Usa una silla estable con apoyo adecuado, procura sostener la espalda y permite que los pies tengan apoyo.',
  ],
  [
    'move',
    'Manos y movimiento',
    'Organiza el teclado y el ratón para evitar posturas forzadas. Alterna movimientos y levántate cuando sea posible.',
  ],
];

export default function ErgonomicsPage() {
  return (
    <section className="screen" aria-label="Base ergonómica">
      <Header
        eyebrow="Fundamento ergonómico"
        title="Tu espacio también cuenta."
        subtitle="Consejos generales para trabajo administrativo frente a una computadora."
      />
      <div className="edu-lead">
        <MotionVideo
          code="P"
          label="Movimiento suave sentado en el puesto de trabajo"
          respectMotion
        />
        <div>
          <p className="eyebrow">Pequeños cambios, mejor organización</p>
          <h2>Ajusta también tu puesto de trabajo.</h2>
          <p>
            Las rutinas ayudan a interrumpir períodos prolongados en una misma
            postura. También es importante ajustar la pantalla, el asiento y los
            dispositivos de trabajo.
          </p>
        </div>
      </div>
      <div className="edu-grid">
        {topics.map(([icon, title, description]) => (
          <article className="card edu-item" key={icon}>
            <span className="edu-icon">
              <Icon name={icon} />
            </span>
            <h3>{title}</h3>
            <p>{description}</p>
          </article>
        ))}
      </div>
      <Footer />
    </section>
  );
}
