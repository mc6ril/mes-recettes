import { readdirSync, readFileSync } from 'node:fs';
import { join, normalize } from 'node:path';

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

const folderOf = (path: string): string => normalize(path).split('/')[0] ?? '';

/** Dossiers du core dont dépend chaque dossier. */
const dependencies = files.reduce((all, { path, code }) => {
  const from = folderOf(path);
  const targets = [...code.matchAll(/from '(\.[^']+)'/g)]
    .map(([, target = '']) => folderOf(join(path, '..', target)))
    .filter((target) => target !== from);
  return all.set(from, new Set([...(all.get(from) ?? []), ...targets]));
}, new Map<string, Set<string>>());

/** Chemin qui revient à son point de départ, ou null. */
const loopFrom = (folder: string, trail: string[] = []): string | null => {
  if (trail.includes(folder)) {
    return folder === trail[0] ? [...trail, folder].join(' → ') : null;
  }
  for (const next of dependencies.get(folder) ?? []) {
    const loop = loopFrom(next, [...trail, folder]);
    if (loop) {
      return loop;
    }
  }
  return null;
};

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

  it('n’a aucune boucle entre ses dossiers', () => {
    expect([...dependencies.keys()].flatMap((folder) => loopFrom(folder) ?? [])).toEqual([]);
  });

  it('nomme ses dossiers en anglais, un sujet par dossier', () => {
    expect([...dependencies.keys()].sort()).toEqual([
      'account',
      'auth',
      'base',
      'friends',
      'history',
      'household',
      'ingredients',
      'install',
      'language',
      'notebook',
      'nutrition',
      'recipe',
      'recipe-book',
      'recipe-form',
      'recipe-search',
      'recipe-storage',
      'recipe-transfer',
      'shared',
      'sharing',
      'shopping',
      'store',
      'sync',
      'use-cases',
      'variants',
      'week',
    ]);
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
