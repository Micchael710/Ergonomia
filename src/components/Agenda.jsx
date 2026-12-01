import { secondsOf, zones } from '../domain/routines.js';
import { durationLabel } from '../domain/time.js';

export default function Agenda({ slots, start, postpone }) {
  const full = Boolean(start);
  return (
    <div className={full ? 'timeline' : 'agenda'}>
      {slots.length === 0 && (
        <p className="muted small">
          Configura la jornada para programar pausas.
        </p>
      )}
      {slots.map((slot) => {
        const done = slot.status === 'done';
        const status = done
          ? 'Completada'
          : slot.delay
            ? 'Pospuesta ' + slot.delay + ' min'
            : 'Programada';
        return (
          <div className={full ? 'timeline-row' : 'agenda-row'} key={slot.key}>
            <time dateTime={slot.time}>{slot.time}</time>
            <span
              aria-hidden="true"
              className={'status-dot ' + (done ? '' : slot.status)}
            />
            <div className={full ? 'ttext' : 'agenda-text'}>
              {zones[slot.rid]}
              <small>
                {status}
                {full && ' · ' + durationLabel(secondsOf(slot.rid))}
              </small>
            </div>
            {done && (
              <span className="right-check" aria-hidden="true">
                ✓
              </span>
            )}
            {full && !done && (
              <div className="inline-actions">
                <button
                  className="outline-btn mini-btn"
                  aria-label={'Posponer 10 min la pausa de las ' + slot.time}
                  onClick={() => postpone(slot.key)}
                >
                  +10 min
                </button>
                <button
                  className="primary-btn mini-btn"
                  aria-label={'Iniciar pausa de las ' + slot.time}
                  onClick={() => start(slot.rid, slot.key)}
                >
                  Iniciar
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
