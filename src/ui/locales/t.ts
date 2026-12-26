import { createTranslator, type MessageKey } from './createTranslator';
import fr from './fr.json';

export const LANGUAGE = 'fr';

export type TextKey = MessageKey<typeof fr>;

export const t = createTranslator(LANGUAGE, fr);
