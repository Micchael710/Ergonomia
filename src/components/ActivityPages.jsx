import { useState } from 'react';
import {
  movements,
  routineBlocks,
  routinePhases,
  secondsOf,
  titles,
} from '../domain/routines.js';
import { countdown, durationLabel } from '../domain/time.js';
import { remainingTotal } from '../domain/timers.js';
import Icon from './Icon.jsx';
import MotionVideo from './MotionVideo.jsx';

function Preview({ title, close, closeLabel, compact, children }) {
  return (
    <section className="screen activity-screen" aria-label={closeLabel}>
      <div className="preview-page">
        <div className={'preview-shell' + (compact ? ' compact' : '')}>
          <div className="preview-head">
            <span>{title}</span>
            <button
              className="icon-button close-btn"
              aria-label={'Cerrar ' + closeLabel}
              onClick={close}
            >
              ×
            </button>
          </div>
          <div className="preview-body">{children}</div>
        </div>
      </div>
    </section>
  );
}

function ToggleTimer({ running, onClick, disabled }) {
  return (
    <button className="outline-btn" onClick={onClick} disabled={disabled}>
      {running ? 'Ⅱ Pausar' : '▶ Continuar'}
    </button>
  );
}

function ExerciseMedia({ activity, movement, phase, transition, repeat }) {
  const [error, setError] = useState(false);
  const mirrored = /derecha|derecho/i.test(phase.name);
  let note = transition
    ? 'Fase de descanso o transición. Vuelve a la postura neutra, sin forzar.'
    : 'El video se repite mientras transcurre la fase. Mantén la postura según las instrucciones.';
  if (error)
    note =
      'El video no se pudo reproducir. Puedes continuar con las instrucciones escritas.';
  return (
    <>
      <MotionVideo
        code={phase.code}
        className="preview-art exercise-motion"
        label={movement.title}
        repeat={repeat}
        playing={activity.running && !transition}
        mirrored={mirrored}
        phaseKey={activity.index}
        onError={() => setError(true)}
      />
      <div className="preview-copy">
        <p className="eyebrow">{movement.hint}</p>
        <h2>{movement.title}</h2>
        <p>{movement.info}</p>
        <div className="time-display" aria-label="Tiempo de la fase">
          {countdown(activity.left)}
        </div>
        <p className="small muted">
          Tiempo total restante:{' '}
          <strong>{countdown(remainingTotal(activity))}</strong>
        </p>
        <p className="time-label" aria-live="polite">
          {phase.name}
          {!activity.running && ' · En pausa'}
        </p>
        <p className="tiny">
          Mantén los movimientos suaves, sin dolor ni rebotes. Puedes pausar o
          terminar antes.
        </p>
      </div>
      <p className="exercise-note">{note}</p>
    </>
  );
}

export function ExercisePage({
  activity,
  repeat,
  onRepeat,
  pause,
  next,
  close,
}) {
  const { rid, index } = activity;
  const phase = routinePhases[rid][index];
  const movement = movements[phase.code];
  const transition = /relaja|regresa|transici|descansa|cambia de lado/i.test(
    phase.name,
  );
  const seconds = secondsOf(rid);
  const progress = 100 * (1 - remainingTotal(activity) / (seconds * 1000));

  return (
    <Preview
      title={
        titles[rid].toUpperCase() + ' · ' + durationLabel(seconds).toUpperCase()
      }
      close={close}
      closeLabel="ejercicio"
    >
      <div className="section-line">
        <span className="small muted">
          Paso {phase.blockIndex + 1} de {routineBlocks[rid].length} ·{' '}
          {movement.title}
        </span>
        <span className="small muted">
          Bloque total:{' '}
          {movement.phases.reduce((sum, step) => sum + step.secs, 0)} s
        </span>
      </div>
      <div
        className="exercise-progress"
        role="progressbar"
        aria-label="Avance de las fases"
        aria-valuenow={Math.round(progress)}
        style={{ '--progress': progress + '%' }}
      />
      <div className="preview-columns exercise-columns">
        <ExerciseMedia
          key={phase.code}
          activity={activity}
          movement={movement}
          phase={phase}
          transition={transition}
          repeat={repeat}
        />
      </div>
      <div className="motion-settings">
        <label htmlFor="repeatEvery">Repetir video cada</label>
        <select
          id="repeatEvery"
          value={repeat}
          onChange={(event) => onRepeat(Number(event.target.value))}
        >
          {[2, 4, 6].map((interval) => (
            <option key={interval} value={interval}>
              {interval} s
            </option>
          ))}
        </select>
        <span>La duración del estiramiento se mantiene.</span>
      </div>
      <div className="exercise-steps">
        {movement.phases.map(({ name, secs }, i) => (
          <div
            key={name}
            aria-current={i === phase.phaseIndex ? 'step' : undefined}
            className={
              'step' +
              (i === phase.phaseIndex
                ? ' current'
                : i < phase.phaseIndex
                  ? ' done'
                  : '')
            }
          >
            {i + 1} · {name}
            <small>{secs} s</small>
          </div>
        ))}
      </div>
      <div className="preview-actions">
        <button className="outline-btn" onClick={close}>
          Terminar antes
        </button>
        <ToggleTimer running={activity.running} onClick={pause} />
        <button className="primary-btn" onClick={next}>
          Siguiente fase
        </button>
      </div>
      <p className="form-note phase-note">
        Las fases avanzan automáticamente. También puedes pulsar Siguiente fase
        para avanzar antes.
      </p>
    </Preview>
  );
}

export function VisualPage({
  activity,
  completed,
  logged,
  pause,
  close,
  results,
}) {
  const status = completed
    ? 'Completado'
    : activity.running
      ? 'Mira a lo lejos'
      : 'En pausa';
  return (
    <Preview
      title="DESCANSO VISUAL · 20-20-20"
      close={close}
      closeLabel="descanso visual"
      compact
    >
      <div className="preview-columns">
        <MotionVideo
          code="G"
          className="preview-art"
          label="Movimiento suave sentado"
          playing={!completed}
          respectMotion
        />
        <div className="preview-copy">
          <p className="eyebrow">Regla 20-20-20</p>
          <h2>
            Mira más allá
            <br />
            de la pantalla.
          </h2>
          <p>
            Cada 20 minutos de pantalla, mira durante 20 segundos un objeto a
            unos 6 metros (20 pies).
          </p>
          <div className="time-display" aria-label="Tiempo del descanso visual">
            {countdown(activity?.left ?? 0)}
          </div>
          <p className="time-label">{status}</p>
        </div>
      </div>
      <div className="rule-row">
        <div>
          <strong>20 min</strong>
          <small>entre recordatorios visuales</small>
        </div>
        <div>
          <strong>20 s</strong>
          <small>mirando a lo lejos</small>
        </div>
        <div>
          <strong>≈ 6 m</strong>
          <small>equivalentes a 20 pies</small>
        </div>
      </div>
      {completed && (
        <p className="exercise-options" role="status">
          {logged
            ? 'Descanso visual completado y registrado.'
            : 'Descanso visual completado.'}
        </p>
      )}
      <div className="preview-actions">
        {completed ? (
          <button className="outline-btn" onClick={results}>
            Ver resultados
          </button>
        ) : (
          <ToggleTimer running={activity.running} onClick={pause} />
        )}
        <button className="primary-btn" onClick={close}>
          Terminar descanso
        </button>
      </div>
    </Preview>
  );
}

export function ReminderPage({ slot, start, postpone, close }) {
  return (
    <Preview
      title="UN RECORDATORIO PARA TI"
      close={close}
      closeLabel="recordatorio"
      compact
    >
      <div className="preview-columns">
        <MotionVideo
          code="C"
          className="preview-art"
          label="Demostración de levantarse y caminar"
          respectMotion
        />
        <div className="preview-copy">
          <p className="eyebrow">Es hora de una pausa</p>
          <h2>Un momento para moverte.</h2>
          <p>
            Deja el teclado y cambia de postura. La pausa guiada dura hasta
            cinco minutos.
          </p>
          <p className="tiny">
            Puedes comenzar ahora o posponer este aviso sin crear otra pausa
            programada.
          </p>
        </div>
      </div>
      <div className="preview-actions">
        <button className="outline-btn" disabled={!slot} onClick={postpone}>
          Posponer 10 min
        </button>
        <button className="primary-btn" onClick={start}>
          <Icon name="play" /> Empezar mi pausa
        </button>
      </div>
    </Preview>
  );
}
