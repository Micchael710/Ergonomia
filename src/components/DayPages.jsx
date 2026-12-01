import { useState } from 'react';
import { nextPauseImage } from '../domain/media.js';
import {
  descriptions,
  routineBlocks,
  routines,
  secondsOf,
  titles,
  zones,
} from '../domain/routines.js';
import { clock } from '../domain/time.js';
import Agenda from './Agenda.jsx';
import Icon from './Icon.jsx';
import RoutineCard from './RoutineCard.jsx';
import { Header, VisualBanner } from './Shared.jsx';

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

function NextPause({ slots, currentTime, start }) {
  const pending = slots
    .filter((slot) => slot.status !== 'done')
    .sort((a, b) => a.scheduled - b.scheduled);
  const slot = pending.find((entry) => entry.time >= currentTime) ?? pending[0];
  const rid = slot?.rid;
  const steps = rid ? routineBlocks[rid].length : 0;

  return (
    <section
      className={rid ? 'hero' : 'hero hero-completed'}
      aria-labelledby="next-pause-title"
    >
      <div className="hero-copy">
        {rid && <p className="eyebrow">Tu próxima pausa</p>}
        <h2 id="next-pause-title" className="serif">
          {rid ? titles[rid] : 'Pausas de hoy completadas'}
        </h2>
        {rid && (
          <>
            <p className="hero-schedule">
              {slot.time < currentTime ? 'Pendiente desde las ' : 'Programada a las '}
              <time dateTime={slot.time}>{slot.time}</time>
            </p>
            <p>{descriptions[rid]}</p>
            <button className="primary-btn" onClick={() => start(rid, slot.key)}>
              <Icon name="play" /> Iniciar ahora
            </button>
          </>
        )}
      </div>
      <div className="hero-art" data-routine={rid ?? 'completed'}>
        <img src={nextPauseImage(rid ?? 'completed')} alt="" draggable={false} />
      </div>
      {rid && (
        <div className="circle-info">
          <div className="circle">
            <strong>{clock(secondsOf(rid))}</strong>
            <span>Duración</span>
          </div>
          <p>{steps} {steps === 1 ? 'paso guiado' : 'pasos guiados'}</p>
        </div>
      )}
    </section>
  );
}

export function Home({
  day,
  currentTime,
  done,
  seconds,
  limit,
  slots,
  start,
  startVisual,
  nextVisualTime,
}) {
  const date = new Intl.DateTimeFormat('es-DO', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(day + 'T12:00:00'));
  return (
    <section className="screen" aria-label="Mi día">
      <Header
        eyebrow="Un momento para ti"
        title="Tu día, con más pausas."
        subtitle="Dos pausas activas al día, de hasta cinco minutos cada una."
      >
        <span className="date-chip">
          <Icon name="calendar" />
          {date}
        </span>
      </Header>
      <NextPause slots={slots} currentTime={currentTime} start={start} />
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
              Ver todas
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
              Editar
            </a>
          </div>
          <Agenda slots={slots} />
        </section>
      </div>
      <VisualBanner onStart={startVisual} nextTime={nextVisualTime} />
    </section>
  );
}

export function Routines({ start, limit, startVisual, nextVisualTime }) {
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
      <VisualBanner onStart={startVisual} nextTime={nextVisualTime} />
    </section>
  );
}
