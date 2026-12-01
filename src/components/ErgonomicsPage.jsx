import Icon from './Icon.jsx';
import { Header } from './Shared.jsx';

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

const sources = [
  [
    'MTPE Perú · Ergonomía del puesto',
    'https://www.gob.pe/institucion/mtpe/informes-publicaciones/1491433-guia-de-buenas-practicas-ergonomicas-para-el-trabajo-remoto-durante-el-confinamiento-por-covid-19',
  ],
  [
    'INSST · Pausas frente a pantallas',
    'https://www.insst.es/documentacion/material-tecnico/preguntas-tecnicas-frecuentes-gestion-prl/riesgos-ergonomicos/trabajo-con-pantallas-de-visualizacion',
  ],
  [
    'MINEDU Perú · Pausas activas',
    'https://www.minedu.gob.pe/politicas/docencia/pdf/cartilla-de-salud-docente-pausas-activas.pdf#page=3',
  ],
  [
    'MedlinePlus · Regla 20‑20‑20',
    'https://medlineplus.gov/spanish/eyecare.html',
  ],
  [
    'UPV · Método RULA',
    'https://www.ergonautas.upv.es/metodos/rula/rula-ayuda.php',
  ],
];

export default function ErgonomicsPage() {
  return (
    <section className="screen ergonomics-screen" aria-label="Base ergonómica">
      <Header
        eyebrow="Fundamento ergonómico"
        title="Tu espacio también cuenta."
        subtitle="Consejos generales para trabajo administrativo frente a una computadora."
      />
      <div className="edu-lead">
        <img
          src={import.meta.env.BASE_URL + 'media/puesto-ergonomico.png'}
          alt="Persona sentada con los pies apoyados frente a un monitor"
          width={600}
          height={400}
          draggable={false}
        />
        <div>
          <p className="eyebrow">Pequeños cambios, mejor organización</p>
          <h2>Una pausa no reemplaza un puesto bien ajustado.</h2>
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
      <section className="card edu-references" aria-labelledby="rula-heading">
        <h2 id="rula-heading">Relación con RULA</h2>
        <p>
          RULA ayuda a evaluar el riesgo postural. El grupo A analiza brazos,
          antebrazos y muñecas. El grupo B considera cuello, tronco y piernas.
          El proyecto toma esas zonas como referencia para organizar las pausas.
        </p>
        <p>
          La evaluación individual del puesto requiere orientación profesional.
        </p>
        <div className="faux-divider" aria-hidden="true" />
        <h3>Fuentes de referencia del proyecto</h3>
        <ul className="source-list">
          {sources.map(([label, url]) => (
            <li key={url}>
              <a href={url} target="_blank" rel="noopener noreferrer">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </section>
  );
}
