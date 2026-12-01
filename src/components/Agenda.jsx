import { routinePreview } from '../domain/media.js';
import { routines, secondsOf, zones } from '../domain/routines.js';
import { durationLabel } from '../domain/time.js';

export default function Agenda({ slots, start, postpone, changeRoutine }) {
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
        const routineSelect = changeRoutine && (
          <select
            className="scheduled-routine"
            aria-label={
              (done
                ? 'Rutina para la próxima jornada de la pausa de las '
                : 'Rutina de la pausa de las ') + slot.time
            }
            value={slot.preferredRid}
            onChange={(event) => changeRoutine(slot.key, event.target.value)}
          >
            {routines.map((rid) => (
              <option key={rid} value={rid}>
                {zones[rid]}
              </option>
            ))}
          </select>
        );
        const scheduledTime = (
          <>
            <time dateTime={slot.time}>{slot.time}</time>
            <span
              aria-hidden="true"
              className={'status-dot ' + (done ? '' : slot.status)}
            />
          </>
        );
        return (
          <div className={full ? 'timeline-row' : 'agenda-row'} key={slot.key}>
            {full ? (
              <>
                <div className="timeline-time">{scheduledTime}</div>
                <img
                  className="timeline-thumb"
                  src={routinePreview(slot.rid)}
                  alt=""
                  width={1086}
                  height={362}
                  draggable={false}
                />
              </>
            ) : scheduledTime}
            <div className={full ? 'ttext' : 'agenda-text'}>
              {changeRoutine && !done ? (
                routineSelect
              ) : (
                <span>{zones[slot.rid]}</span>
              )}
              <small>
                {status}
                {full && ' · ' + durationLabel(secondsOf(slot.rid))}
              </small>
              {changeRoutine && done && (
                <label className="next-routine">
                  <small>Próxima jornada</small>
                  {routineSelect}
                </label>
              )}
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
