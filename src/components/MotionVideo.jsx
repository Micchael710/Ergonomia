import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motionMedia } from '../domain/media.js';

export function MotionPoster({ code, className, alt = '' }) {
  return <img className={className} src={motionMedia(code).poster} alt={alt} draggable={false} />;
}

export default function MotionVideo({
  code,
  className = '',
  label,
  playing = true,
  repeat = 3.5,
  mirrored = false,
  phaseKey,
  onError,
}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  const { src, poster } = motionMedia(code);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      setInView(entry.isIntersecting),
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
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
    if (!playing || !inView) {
      video.pause();
      return;
    }
    video.play().catch(() => {});
  }, [inView, phaseKey, playing, src]);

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
      disablePictureInPicture
      disableRemotePlayback
      draggable={false}
      style={mirrored ? { transform: 'scaleX(-1)' } : undefined}
      onLoadedMetadata={(event) => adjustRate(event.currentTarget)}
      onError={onError}
    />
  );
}
