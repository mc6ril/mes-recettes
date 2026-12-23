import type { CSSProperties } from 'react';

/** Fils d'un torchon : couleur principale, seconde couleur, toile. */
type Threads = [main: string, second: string, cloth: string];

const THREADS: Record<string, Threads> = {
  Apéro: ['#d1452b', '#f0b429', '#fff7ea'],
  'Bagels, burgers, croques, pitas & sandwichs': ['#c77b14', '#7a3e12', '#fff4dc'],
  Viande: ['#a3262a', '#5d1a22', '#fdeeea'],
  Poisson: ['#1d6fa5', '#123e63', '#ecf6fb'],
  'Pizzas, tartes, feuilletés et bricks': ['#cf5a1f', '#3f7d46', '#fff3e4'],
  Pâtes: ['#dba11c', '#b23a22', '#fffaea'],
  'Salades & bowls': ['#5b9632', '#c9d64f', '#f6fbe9'],
  'Soupes et Gaspacho': ['#e07b1a', '#8f2d1c', '#fff1de'],
  Végétarien: ['#2f8060', '#a9c98b', '#eef8f0'],
  'Charcuterie & oeufs': ['#c4566a', '#e7b93c', '#fdf1f0'],
  Desserts: ['#c23f72', '#6d3b2a', '#fdeff4'],
  'Petit-déjeuner': ['#3b7fa8', '#e3a63a', '#f5faf9'],
  Basique: ['#4a5f78', '#a9b6c4', '#f5f6f4'],
  Fromage: ['#d9a514', '#8a6a12', '#fffbe6'],
};

const FALLBACK: Threads = ['#1b6a43', '#8fb59d', '#f3f8f3'];

/** Trame : fils à peine visibles, dans les deux sens. */
const WEAVE = [
  'repeating-linear-gradient(0deg, rgb(0 0 0 / 5%) 0 1px, transparent 1px 3px)',
  'repeating-linear-gradient(90deg, rgb(255 255 255 / 14%) 0 1px, transparent 1px 3px)',
];

const alpha = (color: string, percent: number): string =>
  `color-mix(in srgb, ${color} ${percent}%, transparent)`;

const bands = (angle: number, stops: [string, number, number][], size: number): string => {
  let position = 0;
  const parts = stops.flatMap(([color, start, end]) => {
    const gap = `transparent ${position}px ${start}px`;
    position = end;
    return [gap, `${color} ${start}px ${end}px`];
  });
  return `repeating-linear-gradient(${angle}deg, ${[...parts, `transparent ${position}px ${size}px`].join(', ')})`;
};

/** Tissages traditionnels : vichy, liteaux, rayures, carreaux fenêtre, écossais. */
const PATTERNS: ((threads: Threads, unit: number) => string[])[] = [
  ([main], unit) => [
    bands(0, [[alpha(main, 55), 0, unit * 2]], unit * 4),
    bands(90, [[alpha(main, 55), 0, unit * 2]], unit * 4),
  ],
  ([main, second], unit) => [
    bands(
      90,
      [
        [main, unit * 3, unit * 5],
        [second, unit * 5.6, unit * 6],
        [main, unit * 6.6, unit * 7],
      ],
      unit * 11,
    ),
  ],
  ([main, second], unit) => [
    bands(
      135,
      [
        [main, 0, unit * 1.4],
        [alpha(second, 80), unit * 2, unit * 2.4],
      ],
      unit * 4,
    ),
  ],
  ([main, second], unit) => [
    bands(0, [[main, 0, unit * 0.45]], unit * 4.5),
    bands(90, [[main, 0, unit * 0.45]], unit * 4.5),
    bands(90, [[alpha(second, 45), unit * 2, unit * 2.5]], unit * 4.5),
  ],
  ([main, second], unit) => [
    bands(
      0,
      [
        [alpha(main, 60), 0, unit * 3],
        [alpha(second, 70), unit * 4, unit * 4.5],
      ],
      unit * 7,
    ),
    bands(
      90,
      [
        [alpha(main, 45), 0, unit * 3],
        [alpha(second, 70), unit * 4, unit * 4.5],
      ],
      unit * 7,
    ),
  ],
];

const hashOf = (text: string): number => {
  let hash = 0x811c9dc5;
  for (const char of text) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193) >>> 0;
  }
  return hash;
};

/** Torchon d'une recette : couleurs de sa catégorie, tissage tiré de son identifiant, donc stable. */
export const torchonStyle = (category: string, seed: string): CSSProperties => {
  const threads = THREADS[category] ?? FALLBACK;
  const hash = hashOf(seed);
  const pattern = PATTERNS[hash % PATTERNS.length] ?? (() => []);
  const unit = 7 + ((hash >>> 8) % 4) * 2;
  return { backgroundColor: threads[2], backgroundImage: [...WEAVE, ...pattern(threads, unit)].join(', ') };
};

/** Échantillon rond d'une catégorie : un vichy fin, lisible en petit. */
export const swatchStyle = (category: string): CSSProperties => {
  const threads = THREADS[category] ?? FALLBACK;
  const [vichy] = PATTERNS;
  return { backgroundColor: threads[2], backgroundImage: vichy?.(threads, 3.5).join(', ') };
};
