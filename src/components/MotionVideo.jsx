import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motionMedia } from '../domain/media.js';

export function MotionPoster({ code, className, alt = '' }) {
  return <img className={className} src={motionMedia(code).poster} alt={alt} />;
}

export default function MotionVideo({
  code,
  className = '',
  label,
  playing = true,
  repeat = 3.5,
  mirrored = false,
  phaseKey,
  respectMotion = false,
  allowControls = false,
  onError,
}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  const [reduced, setReduced] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [needsControls, setNeedsControls] = useState(false);
  const { src, poster } = motionMedia(code);

  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(preference.matches);
    const observer = new IntersectionObserver(([entry]) =>
      setInView(entry.isIntersecting),
    );
    observer.observe(ref.current);
    preference.addEventListener('change', sync);
    return () => {
      observer.disconnect();
      preference.removeEventListener('change', sync);
    };
  }, []);

  function adjustRate(video) {
    if (repeat && Number.isFinite(video.duration) && video.duration > 0) {
      video.playbackRate = Math.max(0.25, Math.min(3, video.duration / repeat));
    }
  }

  useLayoutEffect(() => {
    if (phaseKey !== undefined && ref.current.readyState >= 1)
      ref.current.currentTime = 0;
  }, [phaseKey]);

  useEffect(() => {
    const video = ref.current;
    if (!playing || !inView || (respectMotion && reduced)) {
      video.pause();
      return;
    }
    video.play().catch((error) => {
      if (allowControls && error.name === 'NotAllowedError')
        setNeedsControls(true);
    });
  }, [allowControls, inView, phaseKey, playing, reduced, respectMotion, src]);

  useEffect(() => {
    adjustRate(ref.current);
  }, [repeat, src]);

  return (
    <video
      ref={ref}
      className={className}
      src={src}
      poster={poster}
      aria-label={label}
      aria-hidden={!label || undefined}
      loop
      muted
      playsInline
      preload="metadata"
      controls={allowControls && (needsControls || reduced)}
      style={mirrored ? { transform: 'scaleX(-1)' } : undefined}
      onLoadedMetadata={(event) => adjustRate(event.currentTarget)}
      onError={onError}
    />
  );
}
