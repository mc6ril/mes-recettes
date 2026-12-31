import type { Ingredient } from '@/core/domain/ingredients/model';
import { anyOf, type Check, filled, listOf, number, oneOf, orNull, shape, text } from '@/core/shared/checks';

export const INGREDIENT = {
  ingredientId: filled,
  name: filled,
  quantity: orNull(number),
  quantityMax: orNull(number),
  unit: orNull(text),
  note: orNull(text),
} satisfies Record<keyof Ingredient, Check>;

export const isIngredient = shape(INGREDIENT);

export const isVariant = anyOf(
  shape({ kind: oneOf('replace'), by: listOf(isIngredient) }),
  shape({ kind: oneOf('remove', 'add') }),
  shape({ kind: oneOf('unclear'), text }),
);
