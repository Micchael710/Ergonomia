import { useState } from 'react';
import { routines, zones } from '../domain/routines.js';
import Agenda from './Agenda.jsx';
import Icon from './Icon.jsx';
import MotionVideo from './MotionVideo.jsx';
import RoutineCard from './RoutineCard.jsx';
import { Footer, Header, VisualBanner } from './Shared.jsx';

function Stat({ icon, value, unit, label }) {
  return (
    <div className="stat">
      <span className="stat-icon">
        <Icon name={icon} />
      </span>
      <div>
        <strong>
          {value}
          <span className="post">{unit}</span>
        </strong>
        <small>{label}</small>
      </div>
    </div>
  );
}

export function Home({ day, done, seconds, limit, slots, start, startVisual }) {
  const date = new Intl.DateTimeFormat('es-DO', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(day + 'T12:00:00'));
  return (
    <section className="screen" aria-label="Mi día">
      <Header
        eyebrow="Un momento para ti"
        title="Tu día, con más pausas."
        subtitle={
          limit
            ? 'Ya completaste las dos pausas activas de hoy.'
            : 'Dos pausas activas al día, de hasta cinco minutos cada una.'
        }
      >
        <span className="date-chip">
          <Icon name="calendar" />
          {date}
        </span>
      </Header>
      <section className="hero">
        <div>
          <p className="eyebrow">Tu pausa recomendada</p>
          <h2 className="serif">
            Un respiro.
            <br />
            Un poco de movimiento.
          </h2>
          <p>Siete pasos guiados en cinco minutos.</p>
          <button
            className="primary-btn"
            disabled={limit}
            onClick={() => start('full')}
          >
            <Icon name="play" /> Comenzar mi pausa
          </button>
        </div>
        <div className="hero-art">
          <MotionVideo
            code="P"
            label="Apertura suave de pecho"
            repeat={3.5}
            respectMotion
            allowControls
          />
        </div>
        <div className="circle-info">
          <div className="circle">
            <strong>05:00</strong>
            <span>CUERPO COMPLETO</span>
          </div>
          <p>7 pasos guiados</p>
        </div>
      </section>
      <div className="stats">
        <Stat icon="check" value={done} unit="/ 2" label="Pausas completadas" />
        <Stat
          icon="clock"
          value={Math.floor(seconds / 60)}
          unit={'min ' + (seconds % 60) + ' s'}
          label="Tiempo en pausas"
        />
        <Stat
          icon="chart"
          value={done * 50}
          unit="%"
          label="Cumplimiento diario"
        />
      </div>
      <div className="home-columns">
        <section>
          <div className="section-line">
            <h2 className="section-title">¿Qué necesita una pausa?</h2>
            <a className="text-link" href="#rutinas">
              Ver todas →
            </a>
          </div>
          <div className="three-grid home-cards">
            {['neck', 'wrists', 'back'].map((rid) => (
              <RoutineCard key={rid} rid={rid} start={start} limit={limit} />
            ))}
          </div>
        </section>
        <section>
          <div className="section-line">
            <h2 className="section-title">Tu agenda de hoy</h2>
            <a className="text-link" href="#jornada">
              Editar →
            </a>
          </div>
          <Agenda slots={slots} />
        </section>
      </div>
      <VisualBanner onStart={startVisual} />
      <Footer />
    </section>
  );
}

export function Routines({ start, limit, startVisual }) {
  const [filter, setFilter] = useState(null);
  return (
    <section className="screen" id="rutinas" aria-label="Rutinas">
      <Header
        eyebrow="Movimiento a tu medida"
        title="Una pausa para cada zona."
        subtitle="Elige una rutina de hasta cinco minutos para una de tus dos pausas activas del día."
      />
      <div className="routines-filters" aria-label="Filtrar por zona">
        {[null, ...routines.slice(1)].map((id) => (
          <button
            key={id ?? 'all'}
            className={'filter' + (filter === id ? ' selected' : '')}
            aria-pressed={filter === id}
            onClick={() => setFilter(id)}
          >
            {id ? zones[id] : 'Todas'}
          </button>
        ))}
      </div>
      {limit && (
        <p className="form-note">
          Ya completaste las dos pausas activas de hoy.
        </p>
      )}
      <div className="routine-grid">
        {(filter ? [filter] : routines).map((rid) => (
          <RoutineCard key={rid} rid={rid} start={start} limit={limit} />
        ))}
      </div>
      <p className="filters-note">
        Las tarjetas muestran la duración total de cada rutina, con descansos y
        transiciones.
      </p>
      <VisualBanner onStart={startVisual} />
      <Footer />
    </section>
  );
}
