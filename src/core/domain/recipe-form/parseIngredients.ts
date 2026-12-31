import type { Ingredient } from '@/core/domain/ingredients/model';
import type { IngredientLine, Variant } from '@/core/domain/recipe/model';
import { fail, ok, type Result } from '@/core/shared/errors';
import { fieldsOf } from './entryFields';
import { IngredientFields } from './IngredientFields';
import type { EntryFields, EntryLanguage } from './interface';
import type { IngredientEntry, IngredientRow, VariantForm } from './model';

const sameFields = (a: EntryFields, b: EntryFields): boolean =>
  a.quantity.trim() === b.quantity && a.unit === b.unit && a.name.trim() === b.name;

export const parseEntry = (
  { known, ...fields }: IngredientEntry,
  language: EntryLanguage,
): Ingredient | null =>
  known && sameFields(fields, fieldsOf(known, language.reader))
    ? known
    : new IngredientFields(fields, language).ingredient;

export const parseVariant = (
  form: VariantForm,
  original: Ingredient,
  language: EntryLanguage,
): Result<Variant | null> => {
  if (form.kind === 'none') {
    return ok(null);
  }
  if (form.kind !== 'replace') {
    return ok(form);
  }
  const by = form.by.flatMap((entry) => parseEntry(entry, language) ?? []);
  if (by.length === 0) {
    return fail('recipe-variant-empty');
  }
  const unknown = by.find(
    ({ ingredientId, name }) => ingredientId !== original.ingredientId && !language.catalogue.find(name),
  );
  if (unknown) {
    return fail('recipe-variant-unknown', unknown.name);
  }
  const unchanged =
    by.length === 1 && by.every((only) => language.reader.write(only) === language.reader.write(original));
  return ok(unchanged ? null : { kind: 'replace', by });
};

export const parseRows = (rows: IngredientRow[], language: EntryLanguage): Result<IngredientLine[]> => {
  const lines: IngredientLine[] = [];
  for (const row of rows) {
    const ingredient = parseEntry(row, language);
    if (!ingredient) {
      continue;
    }
    const variant = parseVariant(row.variant, ingredient, language);
    if (!variant.ok) {
      return variant;
    }
    lines.push({ ...ingredient, variant: variant.value, group: row.group });
  }
  return lines.length > 0 ? ok(lines) : fail('recipe-ingredients-empty');
};
