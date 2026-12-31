import type { Ingredient } from '@/core/domain/ingredients/model';
import type { RecipeChange, RecipeEdit } from '@/core/domain/recipe/model';
import { dayKey } from '@/core/shared/time';
import { t } from '@/ui/locales/t';
import { cookedLabel } from './dates';
import { rangeLabel } from './quantity';

const amountLabel = ({ quantity, quantityMax, unit }: Ingredient): string =>
  rangeLabel(quantity, quantityMax, unit) || t('history.noAmount');

const ingredientLabel = (ingredient: Ingredient): string =>
  ingredient.quantity === null
    ? ingredient.name
    : t('history.ingredient', { name: ingredient.name, amount: amountLabel(ingredient) });

export const changeLabel = (change: RecipeChange): string => {
  switch (change.kind) {
    case 'created':
      return t('history.created');
    case 'added':
      return t('history.added', { ingredient: ingredientLabel(change.ingredient) });
    case 'removed':
      return t('history.removed', { ingredient: ingredientLabel(change.ingredient) });
    case 'changed':
      return t('history.changed', {
        name: change.to.name,
        from: amountLabel(change.from),
        to: amountLabel(change.to),
      });
    case 'field':
      return t(`history.fields.${change.field}`);
  }
};

const dateLabel = ({ at }: RecipeEdit): string => cookedLabel(dayKey(new Date(at)));

export const editLabel = (edit: RecipeEdit): string =>
  t('history.edit', { date: dateLabel(edit), name: edit.by });

export const lastEditLabel = (edit: RecipeEdit): string =>
  t('history.lastEdit', { date: dateLabel(edit), name: edit.by });
