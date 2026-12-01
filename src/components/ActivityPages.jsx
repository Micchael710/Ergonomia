import { useState } from 'react';
import { routinePreview } from '../domain/media.js';
import {
  descriptions,
  movements,
  routineBlocks,
  routinePhases,
  secondsOf,
  titles,
} from '../domain/routines.js';
import { countdown, durationLabel } from '../domain/time.js';
import { remainingTotal } from '../domain/timers.js';
import Icon from './Icon.jsx';
import MotionVideo, { MotionPoster } from './MotionVideo.jsx';

function Preview({ title, close, closeLabel, compact, children }) {
  const closeButton = (
    <button
      type="button"
      className={'icon-button close-btn' + (title ? '' : ' preview-close-overlay')}
      aria-label={'Cerrar ' + closeLabel}
      onClick={close}
    >
      ×
    </button>
  );
  return (
    <section className="screen activity-screen" aria-label={closeLabel}>
      <div className="preview-page">
        <div className={'preview-shell' + (compact ? ' compact' : '')}>
          {title ? (
            <div className="preview-head">
              <span>{title}</span>
              {closeButton}
            </div>
          ) : closeButton}
          <div className="preview-body">{children}</div>
        </div>
      </div>
    </section>
  );
}

const routineGoals = {
  full: 'Interrumpir el tiempo sentado y mover varias partes del cuerpo en una sola pausa.',
  neck: 'Cambiar la posición del cuello después de mantener la mirada fija.',
  shoulders: 'Mover los hombros y los brazos después de usar el teclado o el ratón.',
  wrists: 'Variar la postura de las manos y los antebrazos durante la jornada.',
  back: 'Cambiar de postura y mover la zona baja de la espalda mientras estás sentado.',
  legs: 'Movilizar las piernas después de permanecer sentado.',
};

export function PreparePage({ rid, start, back }) {
  const title = rid ? titles[rid] : 'Descanso visual';
  return (
    <Preview
      close={back}
      closeLabel="preparar pausa"
      compact
    >
      <div className="prepare-layout">
        {rid ? (
          <picture className="prepare-image">
            <source media="(min-width: 641px)" srcSet={routinePreview(rid, true)} />
            <img src={routinePreview(rid)} alt="" width={1086} height={362} draggable={false} />
          </picture>
        ) : (
          <div className="prepare-image prepare-image-visual">
            <MotionPoster code="G" />
          </div>
        )}
        <div className="prepare-details">
          <div className="preview-copy">
            <h2>{title}</h2>
            <p>
              {rid
                ? descriptions[rid]
                : 'Aparta la vista de la pantalla y mira un objeto a unos 6 metros durante 20 segundos.'}
            </p>
            <p>
              <b>Objetivo</b> ·{' '}
              {rid
                ? routineGoals[rid]
                : 'Dar un descanso a la vista y dejar de enfocar de cerca por un momento.'}
            </p>
            <p className="time-label">{rid ? durationLabel(secondsOf(rid)) : '20 s'}</p>
          </div>
          <div className="preview-actions">
            <button type="button" className="outline-btn" onClick={back}>
              Volver
            </button>
            <button type="button" className="primary-btn" onClick={start}>
              <Icon name="play" /> Iniciar
            </button>
          </div>
        </div>
      </div>
    </Preview>
  );
}

function ToggleTimer({ running, onClick, disabled }) {
  return (
    <button className="outline-btn" onClick={onClick} disabled={disabled}>
      <Icon name={running ? 'pause' : 'play'} />
      {running ? 'Pausar' : 'Continuar'}
    </button>
  );
}

function ExerciseMedia({ activity, movement, phase, transition, repeat }) {
  const [error, setError] = useState(false);
  const mirrored = /derecha|derecho/i.test(phase.name);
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
        {!transition && <p className="eyebrow">{movement.hint}</p>}
        <h2>{movement.title}</h2>
        {!transition && <p>{movement.info}</p>}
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
      </div>
      {error && !transition && (
        <p className="exercise-note" role="status">
          El video no se pudo reproducir. Puedes seguir las instrucciones escritas.
        </p>
      )}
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
          Paso {phase.blockIndex + 1} de {routineBlocks[rid].length}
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
        <MotionPoster code="G" className="preview-art" />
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
        <MotionPoster code="C" className="preview-art" />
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
