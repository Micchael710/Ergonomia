import {
  descriptions,
  routineBlocks,
  secondsOf,
  titles,
} from '../domain/routines.js';
import { durationLabel } from '../domain/time.js';
import Icon from './Icon.jsx';
import { MotionPoster } from './MotionVideo.jsx';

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
        <MotionPoster className="routine-photo" code={blocks[0]} />
      </button>
      <div className="routine-body">
        <h3>{title}</h3>
        <p>{descriptions[rid]}</p>
        <div className="routine-bottom">
          <span>
            {durationLabel(secondsOf(rid))} · {steps}{' '}
            {steps === 1 ? 'paso' : 'pasos'}
          </span>
          <button
            className="play-circle"
            aria-label={'Reproducir ' + title}
            disabled={limit}
            onClick={() => start(rid)}
          >
            <Icon name="play" />
          </button>
        </div>
      </div>
    </article>
  );
}
