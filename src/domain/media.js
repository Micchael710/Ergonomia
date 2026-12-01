const names = {
  N: 'inclinacion-cuello',
  G: 'giro-cuello',
  H: 'hombro-cruzado',
  T: 'triceps',
  M: 'muneca-palma-abajo',
  U: 'muneca-palma-arriba',
  P: 'apertura-pecho',
  E: 'rodilla-al-pecho',
  L: 'parte-posterior-muslo',
  C: 'caminar',
};
const pngPosters = new Set(['P', 'N', 'M', 'E', 'H', 'L', 'C', 'G']);
export function routinePreview(rid, portrait = false) {
  const suffix = portrait ? '-portrait' : '';
  return import.meta.env.BASE_URL + 'media/routines/' + rid + suffix + '.webp';
}

export function nextPauseImage(rid) {
  return import.meta.env.BASE_URL + 'media/next-pause/' + rid + '.png';
}

export function motionMedia(code) {
  const base = import.meta.env.BASE_URL + 'media/' + names[code];
  return {
    src: base + '.mp4',
    poster: base + (pngPosters.has(code) ? '.png' : '.webp'),
  };
}
