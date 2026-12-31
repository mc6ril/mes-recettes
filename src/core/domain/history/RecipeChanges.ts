import type { Ingredient } from '@/core/domain/ingredients/model';
import type { IngredientLine, Recipe, RecipeChange, RecipeField } from '@/core/domain/recipe/model';
import { RecipeVariant } from '@/core/domain/variants/RecipeVariant';
import { sameContent } from '@/core/shared/sameContent';
import type { RecipeChangesInterface } from './interface';

const FIELDS: Record<RecipeField, (keyof Recipe)[]> = {
  title: ['title'],
  category: ['category'],
  months: ['months'],
  meals: ['meals'],
  balance: ['balance'],
  batchCooking: ['batchCooking'],
  servings: ['servings', 'servingsUnit'],
  times: ['totalMinutes', 'prepMinutes'],
  drink: ['drink'],
  steps: ['steps'],
  adaptedSteps: ['adaptedSteps'],
};

const FIELD_ORDER: RecipeField[] = [
  'title',
  'category',
  'months',
  'meals',
  'balance',
  'batchCooking',
  'servings',
  'times',
  'drink',
  'steps',
  'adaptedSteps',
];

export class RecipeChanges implements RecipeChangesInterface {
  readonly #before: Recipe | null;
  readonly #after: Recipe;

  constructor(before: Recipe | null, after: Recipe) {
    this.#before = before;
    this.#after = after;
  }

  get all(): RecipeChange[] {
    return this.#before ? this.#between(this.#before, this.#after) : [{ kind: 'created' }];
  }

  #between(before: Recipe, after: Recipe): RecipeChange[] {
    const fields = FIELD_ORDER.filter(
      (field) => !FIELDS[field].every((key) => sameContent(before[key], after[key])),
    );
    return [
      ...this.#ingredients(new RecipeVariant(before).used, new RecipeVariant(after).used),
      ...fields.map((field): RecipeChange => ({ kind: 'field', field })),
    ];
  }

  #ingredients(before: IngredientLine[], after: IngredientLine[]): RecipeChange[] {
    const left = this.#byOccurrence(before);
    const right = this.#byOccurrence(after);
    const kept = [...left].flatMap(([key, from]): RecipeChange[] => {
      const to = right.get(key);
      if (!to) {
        return [{ kind: 'removed', ingredient: from }];
      }
      return sameContent(from, to) ? [] : [{ kind: 'changed', from, to }];
    });
    const added = [...right]
      .filter(([key]) => !left.has(key))
      .map(([, ingredient]): RecipeChange => ({ kind: 'added', ingredient }));
    return [...kept, ...added];
  }

  #byOccurrence(lines: IngredientLine[]): Map<string, Ingredient> {
    const found = new Map<string, Ingredient>();
    for (const { variant: _variant, group: _group, ...ingredient } of lines) {
      let occurrence = 1;
      while (found.has(`${ingredient.ingredientId} ${occurrence}`)) {
        occurrence += 1;
      }
      found.set(`${ingredient.ingredientId} ${occurrence}`, ingredient);
    }
    return found;
  }
}
