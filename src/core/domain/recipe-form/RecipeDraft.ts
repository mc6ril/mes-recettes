import type { Dish, IngredientLine, Recipe } from '@/core/domain/recipe/model';
import { parseCount } from './fromForm';
import type { EntryLanguage, RecipeDraftInterface } from './interface';
import type { RecipeForm } from './model';
import { parseEntry, parseVariant } from './parseIngredients';

/** Recette en cours de saisie : ce qui est illisible est ignoré, jamais refusé. */
export class RecipeDraft implements RecipeDraftInterface {
  readonly #form: RecipeForm;
  readonly #existing: Recipe | null;
  readonly #language: EntryLanguage;

  constructor(form: RecipeForm, existing: Recipe | null, language: EntryLanguage) {
    this.#form = form;
    this.#existing = existing;
    this.#language = language;
  }

  get dish(): Dish {
    const servings = parseCount(this.#form.servings);
    return {
      category: this.#form.category,
      servings: servings.ok ? servings.value : null,
      servingsUnit: this.#form.servingsUnit,
      ingredients: this.#ingredients,
      nutrition: this.#existing?.nutrition ?? null,
    };
  }

  get #ingredients(): IngredientLine[] {
    return this.#form.ingredients.flatMap(({ group, variant, ...entry }) => {
      const ingredient = parseEntry(entry, this.#language);
      if (!ingredient) {
        return [];
      }
      const parsed = parseVariant(variant, ingredient, this.#language);
      return { ...ingredient, group, variant: parsed.ok ? parsed.value : null };
    });
  }
}
