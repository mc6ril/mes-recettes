import { createTranslator } from '@/ui/locales/createTranslator';

const t = createTranslator('fr', {
  menu: { close: 'Fermer' },
  hello: 'Bonjour {{name}}, encore {{name}}',
  found_one: '{{count}} recette',
  found_other: '{{count}} recettes',
});

it('lit un texte rangé par écran', () => {
  expect(t('menu.close')).toBe('Fermer');
});

it('remplace chaque valeur, sans interpréter son contenu', () => {
  expect(t('hello', { name: '$& {{count}}' })).toBe('Bonjour $& {{count}}, encore $& {{count}}');
});

it('accorde avec le nombre, zéro au singulier en français', () => {
  expect([0, 1, 2].map((count) => t('found', { count }))).toEqual(['0 recette', '1 recette', '2 recettes']);
});
