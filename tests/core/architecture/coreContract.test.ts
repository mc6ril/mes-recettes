import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const CORE = join(process.cwd(), 'src/core');

const files = readdirSync(CORE, { recursive: true, encoding: 'utf8' })
  .filter((path) => path.endsWith('.ts'))
  .map((path) => {
    const code = readFileSync(join(CORE, path), 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/(^|\s)\/\/.*$/gm, '$1');
    return { path, code };
  });

const found = (pattern: RegExp): string[] =>
  files.flatMap(({ path, code }) => [...code.matchAll(pattern)].map(([match]) => `${path} : ${match}`));

/** Codes d'unités enregistrés dans les recettes, et nom d'un système : ils ne s'affichent jamais tels quels. */
const CODES = ["'pincée'", "'boîte'", "'pièce'", "'Macintosh'"];

/** Texte ouvert après une ponctuation, pour ne pas confondre avec la fin du précédent. */
const SENTENCE = /(?<=[\s([{=:,?!|])'[^'\n]*(?:\p{L} \p{L}|[À-ÿœŒ’])[^'\n]*'|'\p{Lu}\p{Ll}+'/gu;

const TEMPLATE = /`[^`]*`/g;

const hasWords = (template: string): boolean =>
  /\p{L} \p{L}|\p{L}{3,}\s|\s\p{L}+\s|[À-ÿœŒ’]/u.test(template.replace(/\$\{[^}]*\}/g, ''));

describe('contrat du core', () => {
  it('n’importe que lui-même', () => {
    expect(files.length).toBeGreaterThan(0);
    expect(found(/from '(?!\.)[^']+'/g)).toEqual([]);
    expect(found(/from '[^']*(?:adapters|hooks|ui|app)\/[^']*'/g)).toEqual([]);
    expect(found(/\bimport\([^)]*\)/g)).toEqual([]);
  });

  it('ne connaît ni le navigateur ni la langue de l’appareil', () => {
    expect(found(/\b(?:window|document|navigator|localStorage)\./g)).toEqual([]);
    expect(found(/\bIntl\b|\.toLocale\w+|\.localeCompare\b/g)).toEqual([]);
  });

  it('ne contient aucun texte à afficher', () => {
    const texts = found(SENTENCE).filter((text) => !CODES.some((code) => text.endsWith(code)));
    expect(texts).toEqual([]);
    expect(found(TEMPLATE).filter((text) => hasWords(text.slice(text.indexOf('`'))))).toEqual([]);
  });

  it('ne met pas de texte en forme', () => {
    expect(found(/\b(?:format\w+|\w+Label|capitalize) =/g)).toEqual([]);
  });
});
