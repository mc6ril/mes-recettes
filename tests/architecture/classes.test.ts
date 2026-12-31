import { readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';

const files = ['src/core', 'src/adapters'].flatMap((root) =>
  readdirSync(join(process.cwd(), root), { recursive: true, encoding: 'utf8' })
    .filter((path) => path.endsWith('.ts'))
    .map((path) => ({
      path: `${root}/${path}`,
      code: readFileSync(join(process.cwd(), root, path), 'utf8'),
    })),
);

const all = files.map(({ code }) => code).join('\n');

const namesAfter = (pattern: RegExp): string[] =>
  [...all.matchAll(pattern)].flatMap(([, names = '']) => names.split(',').map((name) => name.trim()));

/** Contrats tenus par une classe, directement ou parce qu'un contrat plus large les reprend. */
const implemented = new Set(namesAfter(/class \w+ implements ([^{]+) \{/g));
for (const [, name = '', parents = ''] of [
  ...all.matchAll(/export interface (\w+) extends ([^{]+) \{/g),
].reverse()) {
  if (implemented.has(name)) {
    parents.split(',').forEach((parent) => implemented.add(parent.trim()));
  }
}

describe('contrats du core et des adapters', () => {
  it('sont tous tenus par une classe', () => {
    const contracts = namesAfter(/export interface (\w+)/g);
    expect(contracts.length).toBeGreaterThan(0);
    expect(contracts.filter((name) => !implemented.has(name))).toEqual([]);
  });

  it('nomment leur suffixe', () => {
    expect(namesAfter(/export interface (\w+)/g).filter((name) => !name.endsWith('Interface'))).toEqual([]);
  });

  it('n’ont pas de classe sans contrat', () => {
    expect(namesAfter(/export class (\w+) \{/g)).toEqual([]);
  });

  it('font de chaque cas d’usage une classe de même nom que son fichier', () => {
    const useCases = files.filter(
      ({ path }) => /^src\/core\/use-cases\/[^/]+\/[^/]+$/.test(path) && !path.endsWith('/interface.ts'),
    );
    expect(useCases.length).toBeGreaterThan(0);
    expect(
      useCases
        .filter(({ path, code }) => !code.includes(`export class ${basename(path, '.ts')} implements `))
        .map(({ path }) => path),
    ).toEqual([]);
  });
});
