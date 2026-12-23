import type { Ingredient, RecipeChange, RecipeEdit, RecipeField } from '@/core/recettes/model';
import { formatRange } from '@/core/shared/quantity';
import { dayKey } from '@/core/shared/time';
import { cookedLabel } from './recipe';

const FIELD_LABELS: Record<RecipeField, string> = {
  title: 'Titre modifié',
  category: 'Catégorie modifiée',
  months: 'Saison modifiée',
  meals: 'Repas modifiés',
  balance: 'Équilibre modifié',
  servings: 'Portions modifiées',
  times: 'Temps modifiés',
  drink: 'Accord modifié',
  steps: 'Étapes modifiées',
  adaptedSteps: 'Étapes de la variante modifiées',
};

const amountLabel = ({ quantity, quantityMax, unit }: Ingredient): string =>
  formatRange(quantity, quantityMax, unit) || 'sans quantité';

const ingredientLabel = (ingredient: Ingredient): string =>
  ingredient.quantity === null ? ingredient.name : `${ingredient.name}, ${amountLabel(ingredient)}`;

export const changeLabel = (change: RecipeChange): string => {
  switch (change.kind) {
    case 'created':
      return 'Recette créée';
    case 'added':
      return `Ajouté : ${ingredientLabel(change.ingredient)}`;
    case 'removed':
      return `Retiré : ${ingredientLabel(change.ingredient)}`;
    case 'changed':
      return `${change.to.name} : ${amountLabel(change.from)} → ${amountLabel(change.to)}`;
    case 'field':
      return FIELD_LABELS[change.field];
  }
};

const dateLabel = ({ at }: RecipeEdit): string => cookedLabel(dayKey(new Date(at)));

export const editLabel = (edit: RecipeEdit): string => `${dateLabel(edit)}, par ${edit.by}`;

export const lastEditLabel = (edit: RecipeEdit): string =>
  `Dernière modification par ${edit.by}, le ${dateLabel(edit)}`;
