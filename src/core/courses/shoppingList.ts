import { aisleOf, findIngredient, ingredientById } from '../ingredients/catalogue';
import { AISLES, OTHER_AISLE, PANTRY } from '../ingredients/model';
import type { IngredientLine, Recipe } from '../recettes/model';
import { formatAmount, scale } from '../shared/quantity';
import { capitalize } from '../shared/text';
import type {
  ShoppingAisle,
  ShoppingCheck,
  ShoppingData,
  ShoppingItem,
  ShoppingList,
  ShoppingSource,
} from './model';

const SPOONS_PER_TABLESPOON = 3;

const CONVERSIONS: Record<string, [string, number]> = {
  kg: ['g', 1000],
  l: ['cl', 100],
  ml: ['cl', 0.1],
  cs: ['cc', SPOONS_PER_TABLESPOON],
};

/** Mesurés à la balance ou à la cuillère ; tout le reste s'achète entier. */
const DIVISIBLE = new Set(['g', 'cl', 'cc']);

const NO_UNIT = '';

type Draft = {
  key: string;
  name: string;
  aisle: string;
  amounts: Map<string, number>;
  sources: ShoppingSource[];
};

const toBase = (quantity: number, unit: string | null): [string, number] => {
  const [base, factor] = (unit && CONVERSIONS[unit]) || [unit ?? NO_UNIT, 1];
  return [base, quantity * factor];
};

const purchaseLabel = (unit: string, quantity: number): string => {
  if (unit === 'cc' && quantity >= SPOONS_PER_TABLESPOON) {
    return formatAmount(Math.ceil(quantity / SPOONS_PER_TABLESPOON - 0.01), 'cs');
  }
  return formatAmount(DIVISIBLE.has(unit) ? quantity : Math.ceil(quantity - 0.01), unit || null);
};

/** Un ingrédient propre à la version adaptée n'est pas acheté pour la version d'origine. */
const isBought = ({ adaptation }: IngredientLine): boolean => adaptation?.kind !== 'add';

const addLine = (drafts: Map<string, Draft>, recipe: Recipe, servings: number, line: IngredientLine) => {
  const draft = drafts.get(line.ingredientId) ?? {
    key: line.ingredientId,
    name: ingredientById(line.ingredientId)?.name ?? line.name,
    aisle: aisleOf(line.ingredientId),
    amounts: new Map<string, number>(),
    sources: [],
  };
  const quantity = scale(line.quantityMax ?? line.quantity, servings, recipe.servings);
  if (quantity !== null) {
    const [unit, amount] = toBase(quantity, line.unit);
    draft.amounts.set(unit, (draft.amounts.get(unit) ?? 0) + amount);
  }
  draft.sources.push({
    recipeId: recipe.id,
    title: recipe.title,
    label: quantity === null ? '' : formatAmount(quantity, line.unit),
  });
  drafts.set(line.ingredientId, draft);
};

const checkedState = (checks: Map<string, ShoppingCheck>, key: string, label: string) => {
  const check = checks.get(key);
  // Une quantité qui change après coup décoche l'article : il en manque peut-être.
  return check && check.signature === label
    ? { checked: true, checkedBy: check.by }
    : { checked: false, checkedBy: null };
};

export const extraKey = (extraId: string): string => `extra-${extraId}`;

type ShoppingInput = ShoppingData & { recipes: Recipe[] };

/** Liste de courses calculée : ingrédients des recettes choisies additionnés, plus les ajouts à la main. */
export const buildShoppingList = ({ recipes, selection, extras, checks }: ShoppingInput): ShoppingList => {
  const byId = new Map(recipes.map((recipe) => [recipe.id, recipe]));
  const checksByKey = new Map(checks.map((check) => [check.key, check]));
  const drafts = new Map<string, Draft>();
  for (const { recipeId, servings } of selection) {
    const recipe = byId.get(recipeId);
    for (const line of recipe?.ingredients.filter(isBought) ?? []) {
      addLine(drafts, recipe as Recipe, servings, line);
    }
  }

  const aisles = new Map<string, ShoppingItem[]>();
  const place = (aisle: string, item: ShoppingItem) =>
    aisles.set(aisle, [...(aisles.get(aisle) ?? []), item]);
  for (const { key, name, aisle, amounts, sources } of drafts.values()) {
    const label = [...amounts].map(([unit, quantity]) => purchaseLabel(unit, quantity)).join(' + ');
    place(aisle, {
      key,
      name: capitalize(name),
      label,
      sources,
      ...checkedState(checksByKey, key, label),
      extraId: null,
    });
  }
  for (const { id, name } of extras) {
    const key = extraKey(id);
    const known = findIngredient(name)?.aisle;
    place(known && known !== PANTRY ? known : OTHER_AISLE, {
      key,
      name: capitalize(name),
      label: '',
      sources: [],
      ...checkedState(checksByKey, key, ''),
      extraId: id,
    });
  }

  const sorted: ShoppingAisle[] = AISLES.flatMap((name) => {
    const items = aisles.get(name);
    return items ? [{ name, items: items.sort((a, b) => a.name.localeCompare(b.name, 'fr')) }] : [];
  });
  const toBuy = sorted.filter(({ name }) => name !== PANTRY);
  const items = toBuy.flatMap((aisle) => aisle.items);
  return {
    aisles: toBuy,
    pantry: sorted.find(({ name }) => name === PANTRY)?.items ?? [],
    total: items.length,
    done: items.filter(({ checked }) => checked).length,
  };
};
