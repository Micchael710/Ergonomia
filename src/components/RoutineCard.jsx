import {
  descriptions,
  routineBlocks,
  secondsOf,
  titles,
} from '../domain/routines.js';
import { durationLabel } from '../domain/time.js';
import Icon from './Icon.jsx';
import MotionVideo from './MotionVideo.jsx';

export default function RoutineCard({ rid, start, limit }) {
  const title = titles[rid];
  return (
    <article className="routine-card">
      <button
        className="routine-preview"
        aria-label={'Iniciar ' + title}
        disabled={limit}
        onClick={() => start(rid)}
      >
        <MotionVideo
          className="routine-photo"
          code={routineBlocks[rid][0]}
          respectMotion
        />
        <span className="animation-chip">Animación</span>
      </button>
      <div className="routine-body">
        <h3>{title}</h3>
        <p>{descriptions[rid]}</p>
        <div className="routine-bottom">
          <span>
            {durationLabel(secondsOf(rid))} · {routineBlocks[rid].length} pasos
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
