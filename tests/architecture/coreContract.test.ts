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

/** Étages du core, du plus bas au plus haut : chacun ne connaît que lui-même et ceux du dessous. */
const STAGES = ['shared', 'domain', 'store', 'use-cases'];

const stageOf = (path: string): string => path.split('/')[0] ?? '';

/** Étages rangés par sujet ; les autres forment un seul dossier. */
const BY_SUBJECT = ['domain', 'use-cases'];

const folderOf = (path: string): string =>
  BY_SUBJECT.includes(stageOf(path)) ? path.split('/').slice(0, 2).join('/') : stageOf(path);

const links = files.flatMap(({ path, code }) =>
  [...code.matchAll(/from '@\/core\/([^']+)'/g)].map(([, target = '']) => ({ path, target })),
);

/** Dossiers du core dont dépend chaque dossier. */
const dependencies = new Map(files.map(({ path }) => [folderOf(path), new Set<string>()]));
for (const { path, target } of links) {
  if (folderOf(target) !== folderOf(path)) {
    dependencies.get(folderOf(path))?.add(folderOf(target));
  }
}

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
    expect(found(/from '(?!\.\/|@\/core\/)[^']+'/g)).toEqual([]);
    expect(found(/\bimport\([^)]*\)/g)).toEqual([]);
  });

  it('n’a aucune boucle entre ses dossiers', () => {
    expect([...dependencies.keys()].flatMap((folder) => loopFrom(folder) ?? [])).toEqual([]);
  });

  it('range ses fichiers par étage', () => {
    expect([...new Set(files.map(({ path }) => stageOf(path)))].sort()).toEqual([...STAGES].sort());
  });

  it('ne dépend jamais d’un étage plus haut', () => {
    const rising = links.filter(
      ({ path, target }) => STAGES.indexOf(stageOf(target)) > STAGES.indexOf(stageOf(path)),
    );
    expect(links.length).toBeGreaterThan(0);
    expect(rising.map(({ path, target }) => `${path} : ${target}`)).toEqual([]);
  });

  it('nomme ses sujets en anglais, un dossier par sujet', () => {
    const subjects = [...dependencies.keys()].filter((folder) => folder.startsWith('domain/'));
    expect(subjects.map((folder) => folder.replace('domain/', '')).sort()).toEqual([
      'account',
      'auth',
      'base',
      'device',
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
      'recipe-search',
      'recipe-storage',
      'recipe-transfer',
      'sharing',
      'shopping',
      'sync',
      'variants',
      'week',
    ]);
  });

  it('range chaque cas d’usage sous le nom de son sujet', () => {
    const useCases = files.map(({ path }) => path).filter((path) => stageOf(path) === 'use-cases');
    expect(useCases.length).toBeGreaterThan(0);
    expect(
      useCases.filter((path) => !dependencies.has(folderOf(path).replace('use-cases/', 'domain/'))),
    ).toEqual([]);
  });

  it('n’attrape aucune erreur technique et ne lit aucun format : c’est le rôle des adapters', () => {
    expect(found(/\btry \{|\bcatch\b|\bJSON\.parse\b/g)).toEqual([]);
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
