import type { IngredientCatalogueInterface } from '@/core/domain/ingredients/interface';
import { AISLES, type AisleId, OTHER_AISLE, PANTRY } from '@/core/domain/ingredients/model';
import type { KitchenLanguage } from '@/core/domain/language/interface';
import type { IngredientLine, Recipe } from '@/core/domain/recipe/model';
import { RecipeVariant } from '@/core/domain/variants/RecipeVariant';
import { type Amount, scale } from '@/core/shared/quantity';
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
  aisle: AisleId;
  amounts: Map<string, number>;
  sources: ShoppingSource[];
};

const toBase = (quantity: number, unit: string | null): [string, number] => {
  const [base, factor] = (unit && CONVERSIONS[unit]) || [unit ?? NO_UNIT, 1];
  return [base, quantity * factor];
};

/** Parts gardées par unité : 10 garde une décimale, 0.1 arrondit à la dizaine. */
const partsOf = (quantity: number, unit: string): number => {
  if (unit === 'cc') {
    return 100;
  }
  if (unit === 'g' && quantity >= 1000) {
    return 0.1;
  }
  return quantity >= 20 ? 1 : 10;
};

/** Précision utile au magasin ; plus fine, un article se décocherait sans raison visible. */
const rounded = (quantity: number, unit: string): number => {
  const parts = partsOf(quantity, unit);
  return Math.round(quantity * parts) / parts;
};

const purchased = (unit: string, quantity: number): Amount => {
  if (unit === 'cc' && quantity >= SPOONS_PER_TABLESPOON) {
    return { quantity: Math.ceil(quantity / SPOONS_PER_TABLESPOON - 0.01), unit: 'cs' };
  }
  return {
    quantity: DIVISIBLE.has(unit) ? rounded(quantity, unit) : Math.ceil(quantity - 0.01),
    unit: unit || null,
  };
};

const signatureOf = (amounts: Amount[]): string =>
  amounts.map(({ quantity, unit }) => (unit ? `${quantity} ${unit}` : String(quantity))).join(' + ');

const addLine = (
  drafts: Map<string, Draft>,
  recipe: Recipe,
  servings: number,
  line: IngredientLine,
  catalogue: IngredientCatalogueInterface,
) => {
  const draft = drafts.get(line.ingredientId) ?? {
    key: line.ingredientId,
    name: catalogue.named(line.ingredientId)?.name ?? line.name,
    aisle: catalogue.aisleOf(line.ingredientId),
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
    amount: quantity === null ? null : { quantity, unit: line.unit },
  });
  drafts.set(line.ingredientId, draft);
};

const checkedState = (checks: Map<string, ShoppingCheck>, key: string, signature: string) => {
  const check = checks.get(key);
  // Une quantité qui change après coup décoche l'article : il en manque peut-être.
  return check && check.signature === signature
    ? { checked: true, checkedBy: check.by }
    : { checked: false, checkedBy: null };
};

export const extraKey = (extraId: string): string => `extra-${extraId}`;

type ShoppingInput = ShoppingData & {
  recipes: Recipe[];
  language: Pick<KitchenLanguage, 'catalogue' | 'compare'>;
};

/** Liste de courses calculée : ingrédients des recettes choisies additionnés, plus les ajouts à la main. */
export const buildShoppingList = ({
  recipes,
  selection,
  extras,
  checks,
  language: { catalogue, compare },
}: ShoppingInput): ShoppingList => {
  const byId = new Map(recipes.map((recipe) => [recipe.id, recipe]));
  const checksByKey = new Map(checks.map((check) => [check.key, check]));
  const drafts = new Map<string, Draft>();
  for (const { recipeId, servings } of selection) {
    const recipe = byId.get(recipeId);
    if (!recipe) {
      continue;
    }
    for (const line of new RecipeVariant(recipe).used) {
      addLine(drafts, recipe, servings, line, catalogue);
    }
  }

  const aisles = new Map<AisleId, ShoppingItem[]>();
  const place = (aisle: AisleId, item: ShoppingItem) =>
    aisles.set(aisle, [...(aisles.get(aisle) ?? []), item]);
  for (const { key, name, aisle, amounts, sources } of drafts.values()) {
    const toBuy = [...amounts].map(([unit, quantity]) => purchased(unit, quantity));
    const signature = signatureOf(toBuy);
    place(aisle, {
      key,
      name,
      amounts: toBuy,
      signature,
      sources,
      ...checkedState(checksByKey, key, signature),
      extraId: null,
    });
  }
  for (const { id, name } of extras) {
    const key = extraKey(id);
    const known = catalogue.find(name)?.aisle;
    place(known && known !== PANTRY ? known : OTHER_AISLE, {
      key,
      name,
      amounts: [],
      signature: '',
      sources: [],
      ...checkedState(checksByKey, key, ''),
      extraId: id,
    });
  }

  const sorted: ShoppingAisle[] = AISLES.flatMap((id) => {
    const items = aisles.get(id);
    return items ? [{ id, items: items.sort((a, b) => compare(a.name, b.name)) }] : [];
  });
  const toBuy = sorted.filter(({ id }) => id !== PANTRY);
  const items = toBuy.flatMap((aisle) => aisle.items);
  return {
    aisles: toBuy,
    pantry: sorted.find(({ id }) => id === PANTRY)?.items ?? [],
    total: items.length,
    done: items.filter(({ checked }) => checked).length,
  };
};
