import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const check = (...folder: string[]) => {
  const { status, stderr } = spawnSync(process.execPath, ['scripts/check-locales.mjs', ...folder], {
    encoding: 'utf8',
  });
  return { status, stderr };
};

describe('mêmes clés dans toutes les langues', () => {
  let folder: string;

  const write = (files: Record<string, unknown>) => {
    for (const [name, content] of Object.entries(files)) {
      writeFileSync(join(folder, name), JSON.stringify(content));
    }
  };

  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), 'locales-'));
  });

  afterEach(() => rmSync(folder, { recursive: true }));

  it('accepte des fichiers aux mêmes clés, dans un ordre différent', () => {
    write({ 'fr.json': { a: 'un', b: { c: 'deux' } }, 'en.json': { b: { c: 'two' }, a: 'one' } });
    expect(check(folder)).toEqual({ status: 0, stderr: '' });
  });

  it('nomme chaque clé manquante, dans un sens comme dans l’autre', () => {
    write({ 'fr.json': { a: 'un', b: { c: 'deux' } }, 'en.json': { a: 'one', d: 'three' } });
    const { status, stderr } = check(folder);
    expect(status).toBe(1);
    expect(stderr).toContain('en.json : b.c');
    expect(stderr).toContain('fr.json : d');
  });

  it('compte un texte vide comme manquant', () => {
    write({ 'fr.json': { a: 'un' }, 'en.json': { a: '' } });
    expect(check(folder).stderr).toContain('en.json : a');
  });

  it('compare chaque sorte de fichier à part', () => {
    write({
      'fr.json': { a: 'un' },
      'en.json': { a: 'one' },
      'ingredients.fr.json': { ail: { name: 'ail' }, sel: { name: 'sel' } },
      'ingredients.en.json': { ail: { name: 'garlic' } },
    });
    const { stderr } = check(folder);
    expect(stderr).toContain('ingredients.en.json : sel.name');
    expect(stderr.match(/\.json : /g)).toHaveLength(1);
  });

  it('signale une langue qui n’a pas tous les fichiers', () => {
    write({
      'fr.json': { a: 'un' },
      'en.json': { a: 'one' },
      'ingredients.fr.json': { ail: { name: 'ail' } },
    });
    expect(check(folder).stderr).toContain('ingredients.en.json : ail.name');
  });

  it('laisse chaque langue libre de ses synonymes', () => {
    write({
      'ingredients.fr.json': { ail: { name: 'ail', aliases: ['ail rose'] } },
      'ingredients.en.json': { ail: { name: 'garlic' } },
    });
    expect(check(folder).status).toBe(0);
  });

  it('refuse un dossier sans fichier de langue', () => {
    expect(check(folder).status).toBe(1);
  });

  it('passe sur les fichiers de l’app', () => {
    expect(check()).toEqual({ status: 0, stderr: '' });
  });
});
