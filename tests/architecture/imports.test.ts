import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const climbing = ['src', 'tests'].flatMap((root) =>
  readdirSync(join(process.cwd(), root), { recursive: true, encoding: 'utf8' })
    .filter((path) => /\.tsx?$/.test(path))
    .flatMap((path) =>
      [
        ...readFileSync(join(process.cwd(), root, path), 'utf8').matchAll(
          /(?:from |import |import\(|mock\()'(\.\.\/[^']*)'/g,
        ),
      ].map(([, source = '']) => `${root}/${path} : ${source}`),
    ),
);

const testsOfCore = readdirSync(join(process.cwd(), 'tests/core'), { recursive: true, encoding: 'utf8' })
  .filter((path) => path.endsWith('.ts'))
  .filter((path) =>
    readFileSync(join(process.cwd(), 'tests/core', path), 'utf8').includes("from '@/adapters/"),
  );

describe('imports', () => {
  it('testent le core sans adapter, avec des stubs', () => {
    expect(testsOfCore).toEqual([]);
  });

  it('passent par un alias dès qu’ils sortent du dossier', () => {
    expect(climbing).toEqual([]);
  });
});
