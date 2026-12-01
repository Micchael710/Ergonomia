export const titles = {
  full: 'Una pausa completa',
  neck: 'Libera tu cuello',
  shoulders: 'Suelta los hombros',
  wrists: 'Descansa tus manos',
  back: 'Cambia de postura',
  legs: 'Activa tus piernas',
};
export const zones = {
  full: 'Cuerpo completo',
  neck: 'Cuello',
  shoulders: 'Hombros',
  wrists: 'Muñecas',
  back: 'Espalda',
  legs: 'Piernas',
};
export const routineBlocks = {
  full: ['N', 'H', 'M', 'P', 'E', 'L', 'C'],
  neck: ['N', 'G', 'H', 'P', 'M', 'C'],
  shoulders: ['H', 'T', 'P', 'N', 'M', 'C'],
  wrists: ['M', 'U', 'H', 'P', 'N', 'C'],
  back: ['E', 'L', 'P', 'N', 'H', 'C'],
  legs: ['L', 'E', 'H', 'N', 'C'],
};
const phasesFrom = (arr) => arr.map(([name, secs]) => ({ name, secs }));
export const movements = {
  N: {
    title: 'Inclinación lateral del cuello',
    hint: 'Hombros bajos · sin tirar con la mano',
    info: 'Acerca suavemente una oreja al hombro, con la espalda recta. Vuelve al centro y cambia de lado.',
    phases: phasesFrom([
      ['Lado izquierdo', 15],
      ['Relaja y vuelve al centro', 5],
      ['Lado derecho', 15],
      ['Transición', 5],
    ]),
  },
  G: {
    title: 'Giro suave del cuello',
    hint: 'Gira sin forzar',
    info: 'Gira lentamente la cabeza hacia un hombro, regresa al centro y repite hacia el otro lado.',
    phases: phasesFrom([
      ['Mira a la izquierda', 15],
      ['Regresa al centro', 5],
      ['Mira a la derecha', 15],
      ['Transición', 5],
    ]),
  },
  H: {
    title: 'Estiramiento cruzado de hombro',
    hint: 'Brazo delante del pecho',
    info: 'Cruza suavemente un brazo frente al pecho y acompáñalo por debajo del codo. No tires ni arquees la espalda.',
    phases: phasesFrom([
      ['Brazo izquierdo', 15],
      ['Relaja', 5],
      ['Brazo derecho', 15],
      ['Transición', 5],
    ]),
  },
  T: {
    title: 'Parte posterior del brazo',
    hint: 'Movimiento suave de hombro',
    info: 'Flexiona un brazo detrás de la cabeza y acompaña el codo con suavidad, sin dolor ni tirones.',
    phases: phasesFrom([
      ['Brazo izquierdo', 15],
      ['Relaja', 5],
      ['Brazo derecho', 15],
      ['Transición', 5],
    ]),
  },
  M: {
    title: 'Estiramiento de muñeca, palma abajo',
    hint: 'Evita los rebotes',
    info: 'Extiende el brazo al frente con la palma abajo; flexiona suavemente la muñeca con ayuda de la otra mano.',
    phases: phasesFrom([
      ['Muñeca izquierda', 15],
      ['Relaja', 5],
      ['Muñeca derecha', 15],
      ['Transición', 5],
    ]),
  },
  U: {
    title: 'Estiramiento de muñeca, palma arriba',
    hint: 'Sin forzar los dedos',
    info: 'Extiende el brazo con la palma arriba y acompaña suavemente los dedos hacia abajo con la otra mano.',
    phases: phasesFrom([
      ['Muñeca izquierda', 15],
      ['Relaja', 5],
      ['Muñeca derecha', 15],
      ['Transición', 5],
    ]),
  },
  P: {
    title: 'Apertura suave de pecho',
    hint: 'Omóplatos hacia atrás',
    info: 'Acerca ligeramente los omóplatos sin elevar los hombros ni arquear el tronco.',
    phases: phasesFrom([
      ['Mantén la apertura', 15],
      ['Descansa', 5],
      ['Transición', 5],
    ]),
  },
  E: {
    title: 'Rodilla hacia el pecho sentado',
    hint: 'Silla estable, sin ruedas',
    info: 'Sujeta por detrás del muslo y acerca con suavidad la pierna al pecho. Mantén la espalda recta.',
    phases: phasesFrom([
      ['Pierna izquierda', 20],
      ['Cambia de lado', 5],
      ['Pierna derecha', 20],
      ['Transición', 5],
    ]),
  },
  L: {
    title: 'Parte posterior del muslo',
    hint: 'Talón apoyado · espalda recta',
    info: 'Desde una silla estable extiende una pierna con el talón apoyado, inclinándote suavemente desde la cadera.',
    phases: phasesFrom([
      ['Pierna izquierda', 20],
      ['Cambia de lado', 5],
      ['Pierna derecha', 20],
      ['Transición', 5],
    ]),
  },
  C: {
    title: 'Levántate y camina',
    hint: 'Cambia de postura',
    info: 'Levántate con cuidado y camina suavemente cuando tengas espacio suficiente y sea seguro hacerlo.',
    phases: phasesFrom([['Camina suavemente', 55]]),
  },
};

export const descriptions = {
  full: 'Cuello, hombros, manos, espalda y piernas.',
  neck: 'Inclinación y giro suaves, sin elevar hombros.',
  shoulders: 'Cruce de brazo y apertura de pecho.',
  wrists: 'Flexión suave de muñeca, sin rebotes.',
  back: 'Rodilla al pecho con apoyo bajo el muslo.',
  legs: 'Talón apoyado y espalda recta.',
};

export const routines = Object.keys(routineBlocks);

export const routinePhases = Object.fromEntries(
  routines.map((id) => [
    id,
    routineBlocks[id].flatMap((code, blockIndex) =>
      movements[code].phases.map((phase, phaseIndex) => ({
        ...phase,
        code,
        blockIndex,
        phaseIndex,
        ms: phase.secs * 1000,
      })),
    ),
  ]),
);

export function secondsOf(id) {
  return routinePhases[id].reduce((total, phase) => total + phase.secs, 0);
}
