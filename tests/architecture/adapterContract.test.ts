import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const ADAPTERS = join(process.cwd(), 'src/adapters');

const imports = readdirSync(ADAPTERS, { recursive: true, encoding: 'utf8' })
  .filter((path) => path.endsWith('.ts'))
  .flatMap((path) =>
    [...readFileSync(join(ADAPTERS, path), 'utf8').matchAll(/^import (type )?[^;]*? from '([^']+)';/gm)].map(
      ([, type, source = '']) => ({ path, source, onlyType: type !== undefined }),
    ),
  );

/** Fichiers du core qui ne contiennent aucun traitement, et de quoi signaler un échec. */
const CONTRACT = /^@\/core\/(?:shared\/errors|domain\/[a-z-]+\/(?:interface|model))$/;

const named = ({ path, source }: { path: string; source: string }): string => `${path} : ${source}`;

describe('contrat des adapters', () => {
  it('n’importent ni l’interface, ni les hooks, ni le container', () => {
    expect(imports.length).toBeGreaterThan(0);
    expect(imports.filter(({ source }) => /^@\/(?:ui|hooks|app)\//.test(source)).map(named)).toEqual([]);
  });

  it('ne prennent au core que ses contrats, ses types et ses erreurs', () => {
    const values = imports.filter(({ source, onlyType }) => source.startsWith('@/core/') && !onlyType);
    expect(values.filter(({ source }) => !CONTRACT.test(source)).map(named)).toEqual([]);
  });

  it('ne connaissent pas la langue', () => {
    expect(imports.filter(({ source }) => source.startsWith('@/core/domain/language/')).map(named)).toEqual(
      [],
    );
  });
});
