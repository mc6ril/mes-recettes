/**
 * Seul endroit qui décide de l'allure des textes. Un composant choisit un rôle (« libellé »,
 * « légende »…), jamais une taille, une graisse ou une couleur : modifier un rôle ici met à jour tout
 * le site. Tailles et couleurs sont dans tokens.css.
 */

/** Textes courants (Text) et tout ce qui se lit comme eux (boutons, champs, liens). */
export const TEXT_ROLES = {
  body: 'text-ink-body',
  /** Texte long : étapes d'une recette. */
  reading: 'max-w-[68ch] leading-relaxed text-ink-body',
  /** Étape en mode cuisine, lisible à un mètre. */
  cooking: 'max-w-[34ch] text-step leading-snug text-ink',
  /** Nom d'un champ, d'un article, d'une personne. */
  label: 'font-medium text-ink',
  /** Donnée qu'on vient chercher : quantité, durée. */
  value: 'font-semibold text-ink tabular-nums',
  strong: 'font-semibold text-ink',
  /** Information secondaire. */
  muted: 'text-ink-muted',
  /** Aide et précision, en petit. */
  caption: 'text-caption text-ink-muted',
  /** Numéro d'étape. */
  counter: 'font-display text-title font-extrabold leading-none tabular-nums text-accent',
  /** Reprend le style du parent. */
  inherit: '',
} as const;

/** Titres (Title). */
export const TITLE_ROLES = {
  hero: 'font-display text-hero font-extrabold leading-[0.98] tracking-tight text-ink',
  headline: 'font-display text-headline font-extrabold leading-[1.02] tracking-tight text-ink',
  title: 'font-display text-title font-bold leading-tight text-ink',
  section: 'font-display text-lg font-bold leading-snug text-ink',
  /** Intertitre dans un bloc. */
  group: 'font-semibold text-ink',
} as const;

/** Couleur imposée par le sens, par-dessus un rôle. */
export const TEXT_TONES = {
  ink: 'text-ink',
  muted: 'text-ink-muted',
  accent: 'text-accent',
  danger: 'text-danger',
  note: 'text-note',
  variant: 'text-variant',
  inherit: 'text-inherit',
} as const;

/** Texte des éléments qu'on active : boutons, filtres, onglets. La couleur dépend de leur état. */
export const ACTION_TEXT = 'font-medium';

export const ACTION_TEXT_SMALL = 'text-caption font-medium';

/** Onglet de navigation, selon qu'il est ouvert ou non. */
export const TAB_TEXT = { active: 'text-accent', idle: 'text-ink-muted hover:text-ink' };

export const LINK_TEXT = 'font-medium text-accent hover:underline';

export const BADGE_TEXT = 'text-caption font-semibold';

export type TextRole = keyof typeof TEXT_ROLES;
export type TitleRole = keyof typeof TITLE_ROLES;
export type TextTone = keyof typeof TEXT_TONES;
