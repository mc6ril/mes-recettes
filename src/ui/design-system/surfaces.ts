/** Fonds colorés, avec la couleur de texte lisible dessus : Badge, Callout, Notice. */
export const SURFACE_TONES = {
  accent: 'bg-accent-soft text-accent border-accent/25',
  danger: 'bg-danger-soft text-danger border-danger/25',
  note: 'bg-note-soft text-note border-note-line',
  variant: 'bg-variant-soft text-variant border-variant-line',
  neutral: 'bg-surface text-ink border-line',
  /** Fond plein, pour un petit élément à remarquer. */
  accentSolid: 'bg-accent text-inverse border-accent',
  noteSolid: 'bg-note text-inverse border-note',
  dark: 'bg-ink text-page border-ink',
  /** Étiquette cousue sur un torchon : blanche dans les deux thèmes, comme le tissu. */
  tag: 'bg-white text-[#17261e] border-white',
} as const;

export type SurfaceTone = keyof typeof SURFACE_TONES;
