import { adaptationLabel, lastCookedLabel, servingsLabel } from '@/ui/labels/recipe';
import { importedLabel } from '@/ui/labels/transfer';
import { recipe } from '../support/fixtures';

it('dit quand la recette a été faite, avec ou sans le jour', () => {
  expect(lastCookedLabel(recipe({ lastCooked: '2023-08', cookedOn: ['2023-08'] }))).toBe(
    'Faite pour la dernière fois en août 2023',
  );
  expect(lastCookedLabel(recipe({ lastCooked: '2026-12-23', cookedOn: ['2023-08', '2026-12-23'] }))).toBe(
    'Faite pour la dernière fois le 23 décembre 2026, 2 fois en tout',
  );
});

it('explique la variante en toutes lettres', () => {
  expect(adaptationLabel({ kind: 'replace', text: '40 g' }, 'Sucre')).toBe('Votre variante : 40 g');
  expect(adaptationLabel({ kind: 'remove', text: '' }, 'Sucre')).toBe('Votre variante : sans sucre');
});

it('accorde les portions', () => {
  expect(servingsLabel(1, 'personnes')).toBe('personne');
  expect(servingsLabel(4, 'personnes')).toBe('personnes');
});

it('résume un import sans parler de ce qui n’a pas eu lieu', () => {
  expect(importedLabel({ added: 3, updated: 0, skipped: 0 })).toBe('3 recettes importées.');
  expect(importedLabel({ added: 0, updated: 40, skipped: 1 })).toBe(
    '40 recettes mises à jour, 1 recette inchangée.',
  );
});
