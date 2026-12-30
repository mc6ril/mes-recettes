import type { IngredientReaderInterface } from '../ingredients/interface';
import type { Ingredient } from '../ingredients/model';
import type { EntryFields } from './interface';

export const EMPTY_FIELDS: EntryFields = { quantity: '', unit: null, name: '' };

export const fieldsOf = (ingredient: Ingredient, reader: IngredientReaderInterface): EntryFields => ({
  quantity: reader.writeQuantity(ingredient),
  unit: ingredient.unit,
  name: reader.write({ ...ingredient, quantity: null, quantityMax: null, unit: null }),
});

export const isBlank = ({ quantity, name }: EntryFields): boolean => !quantity.trim() && !name.trim();
