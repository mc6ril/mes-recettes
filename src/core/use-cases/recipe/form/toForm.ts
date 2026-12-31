import type { IngredientReaderInterface } from '@/core/domain/ingredients/interface';
import type { Ingredient } from '@/core/domain/ingredients/model';
import type { IngredientLine, Recipe, Variant } from '@/core/domain/recipe/model';
import { fieldsOf } from './entryFields';
import type { IngredientEntry, IngredientRow, RecipeForm, VariantForm } from './model';

const numberField = (value: number | null): string => (value === null ? '' : String(value));

const toEntry = (known: Ingredient, reader: IngredientReaderInterface): IngredientEntry => ({
  ...fieldsOf(known, reader),
  known,
});

const toVariantForm = (variant: Variant | null, reader: IngredientReaderInterface): VariantForm => {
  if (variant === null) {
    return { kind: 'none' };
  }
  return variant.kind === 'replace'
    ? { kind: 'replace', by: variant.by.map((known) => toEntry(known, reader)) }
    : variant;
};

const toRow = (
  { variant, group, ...ingredient }: IngredientLine,
  reader: IngredientReaderInterface,
): IngredientRow => ({
  ...toEntry(ingredient, reader),
  group,
  variant: toVariantForm(variant, reader),
});

export const toForm = (recipe: Recipe, reader: IngredientReaderInterface): RecipeForm => ({
  title: recipe.title,
  category: recipe.category,
  months: recipe.months,
  meals: recipe.meals,
  balance: recipe.balance,
  servings: numberField(recipe.servings),
  servingsUnit: recipe.servingsUnit,
  totalMinutes: numberField(recipe.totalMinutes),
  prepMinutes: numberField(recipe.prepMinutes),
  drink: recipe.drink ?? '',
  ingredients: recipe.ingredients.map((line) => toRow(line, reader)),
  steps: recipe.steps.join('\n\n'),
  adaptedSteps: recipe.adaptedSteps.join('\n\n'),
  batchCooking: recipe.batchCooking,
  keepPrivate: recipe.keepPrivate,
});
