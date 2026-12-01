import { routinePreview } from '../domain/media.js';
import {
  descriptions,
  routineBlocks,
  secondsOf,
  titles,
} from '../domain/routines.js';
import { durationLabel } from '../domain/time.js';

export default function RoutineCard({ rid, start, limit }) {
  const title = titles[rid];
  const blocks = routineBlocks[rid];
  const steps = blocks.length;
  return (
    <article className="routine-card">
      <button
        className="routine-preview"
        aria-label={'Iniciar ' + title}
        disabled={limit}
        onClick={() => start(rid)}
      >
        <img
          className="routine-photo"
          src={routinePreview(rid)}
          alt=""
          width={1086}
          height={362}
          draggable={false}
        />
      </button>
      <div className="routine-body">
        <h3>
          <button
            type="button"
            className="routine-title"
            disabled={limit}
            onClick={() => start(rid)}
          >
            {title}
          </button>
        </h3>
        <p>{descriptions[rid]}</p>
        <div className="routine-bottom">
          <span>
            {durationLabel(secondsOf(rid))} · {steps}{' '}
            {steps === 1 ? 'paso' : 'pasos'}
          </span>
          <button
            type="button"
            className="soft-btn mini-btn"
            aria-label={'Iniciar rutina ' + title}
            disabled={limit}
            onClick={() => start(rid)}
          >
            Iniciar
          </button>
        </div>
      </div>
    </article>
  );
}
