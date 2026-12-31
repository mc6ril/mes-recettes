import { line, recipe } from '@tests/support/fixtures';
import { MAX_SHARED_BYTES, SharedRecipes } from '@/core/domain/friends/SharedRecipes';
import type { Recipe } from '@/core/domain/recipe/model';
import { ReceivedRecipes } from '@/core/domain/recipe-storage/ReceivedRecipes';
import { kitchenLanguage } from '@/ui/locales/kitchenLanguage';

const shared = (own: Recipe[], base: Recipe[] = [], borrowed: Recipe[] = []) =>
  new SharedRecipes({ base, recipes: [...own, ...borrowed], ownIds: own.map(({ id }) => id) });

const created = (at: string) => [{ at, by: 'Jean', changes: [{ kind: 'created' as const }] }];

describe('recettes partagées', () => {
  it('partage les nôtres, jamais la base, les privées, les copies ni celles des amis', () => {
    const { contents } = shared(
      [
        recipe({ id: 'a' }),
        recipe({ id: 'adaptee' }),
        recipe({ id: 'privee', keepPrivate: true }),
        recipe({ id: 'copie', copiedFrom: 'voisins' }),
      ],
      [recipe({ id: 'adaptee' })],
      [recipe({ id: 'ami' })],
    );
    expect([...contents.keys()]).toEqual(['a']);
  });

  it('ne transmet rien de personnel, et le contenu se relit', () => {
    const personal = recipe({
      id: 'a',
      ingredients: [line({ variant: { kind: 'remove' } })],
      adaptedSteps: ['Secret.'],
      notes: ['Secret'],
      healthNotes: ['Secret'],
      suggestions: ['Secret'],
      freeNote: 'Secret',
      lastCooked: '2026-12-24',
      cookedOn: ['2026-12-24'],
      history: [{ at: '2026-12-24', by: 'Secret', changes: [{ kind: 'created' }] }],
    });
    const { contents } = shared([personal]);
    const sent = contents.get('a') ?? '';
    expect(sent).not.toMatch(/Secret|2026-12-24|keepPrivate|copiedFrom|"remove"/);
    expect(new ReceivedRecipes(Object.fromEntries(contents), kitchenLanguage).recipes).toEqual([
      recipe({ id: 'a' }),
    ]);
  });

  it('ne voit un changement que si le contenu partagé change', () => {
    const before = shared([recipe({ id: 'a' }), recipe({ id: 'b' }), recipe({ id: 'c' })]);
    const reordered = Object.fromEntries(Object.entries(line({ variant: { kind: 'remove' } })).reverse());
    const after = shared([
      recipe({ id: 'a', freeNote: 'Bien', ingredients: [{ ...line(), ...reordered }] }),
      recipe({ id: 'b', title: 'Autre' }),
      recipe({ id: 'c', keepPrivate: true }),
    ]);
    const changes = after.changesSince(before);
    expect([...changes.keys()]).toEqual(['b', 'c']);
    expect(changes.get('b')).toContain('Autre');
    expect(changes.get('c')).toBeNull();
    expect(after.changesSince(after).size).toBe(0);
  });

  it('au-delà de la place prévue, laisse de côté la dernière créée', () => {
    const steps = ['é'.repeat(MAX_SHARED_BYTES / 5)];
    const { contents, left } = shared([
      recipe({ id: 'a', steps, history: created('2026-12-26') }),
      recipe({ id: 'b', steps }),
      recipe({ id: 'c', steps, history: created('2026-12-25') }),
    ]);
    expect([...contents.keys()]).toEqual(['b', 'c']);
    expect(left.map(({ id }) => id)).toEqual(['a']);
  });
});

describe('recettes reçues', () => {
  const stored = (overrides: object) => JSON.stringify({ ...recipe({ id: 'a' }), ...overrides });

  it('ignore une recette invalide et garde les autres', () => {
    const { recipes } = new ReceivedRecipes(
      {
        a: stored({}),
        illisible: '{',
        nombre: 3,
        usurpee: stored({}),
        incomplete: stored({ id: 'incomplete', steps: 'x' }),
      },
      kitchenLanguage,
    );
    expect(recipes).toEqual([recipe({ id: 'a' })]);
    expect(new ReceivedRecipes('x', kitchenLanguage).recipes).toEqual([]);
  });

  it('écarte ce qu’un ami n’a pas à transmettre', () => {
    const { recipes } = new ReceivedRecipes(
      { a: stored({ freeNote: 'x', keepPrivate: true }) },
      kitchenLanguage,
    );
    expect(recipes).toEqual([recipe({ id: 'a' })]);
  });
});
