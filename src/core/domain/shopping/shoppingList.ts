import type { IngredientCatalogueInterface } from '@/core/domain/ingredients/interface';
import { AISLES, type AisleId, OTHER_AISLE, PANTRY } from '@/core/domain/ingredients/model';
import type { KitchenLanguage } from '@/core/domain/language/interface';
import type { IngredientLine, Recipe } from '@/core/domain/recipe/model';
import { RecipeVariant } from '@/core/domain/variants/RecipeVariant';
import { type Amount, scale } from '@/core/shared/quantity';
import { slug } from '@/core/shared/text';
import type {
  ExtraItem,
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

/** Longueur acceptée à l'enregistrement : un nom plus long ferait refuser toute la liste. */
const MAX_NAME_LENGTH = 80;

type Draft = {
  key: string;
  name: string;
  aisle: AisleId;
  amounts: Map<string, number>;
  sources: ShoppingSource[];
  extras: ExtraItem[];
};

/** Dans la signature : ajouter à la main un article déjà coché le décoche, il en faut encore. */
const EXTRA_CODE = 'extra';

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

const signatureOf = (amounts: Amount[], extras: ExtraItem[]): string =>
  [
    ...amounts.map(({ quantity, unit }) => (unit ? `${quantity} ${unit}` : String(quantity))),
    ...extras.map(() => EXTRA_CODE),
  ].join(' + ');

const addAmount = ({ amounts }: Draft, quantity: number, unit: string | null) => {
  const [base, amount] = toBase(quantity, unit);
  amounts.set(base, (amounts.get(base) ?? 0) + amount);
};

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
    extras: [],
  };
  const quantity = scale(line.quantityMax ?? line.quantity, servings, recipe.servings);
  if (quantity !== null) {
    addAmount(draft, quantity, line.unit);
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

/** Un basique demandé à la main s'achète : il ne reste pas dans le placard. */
const aisleToBuy = (aisle: AisleId): AisleId => (aisle === PANTRY ? OTHER_AISLE : aisle);

export const extraKey = (extraId: string): string => `extra-${extraId}`;

type ShoppingInput = ShoppingData & {
  recipes: Recipe[];
  language: Pick<KitchenLanguage, 'catalogue' | 'compare'>;
};

/** Liste de courses calculée : ingrédients des recettes choisies additionnés, plus les ajouts à la main, sur la même ligne s'ils se recoupent. */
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
  const alone: ExtraItem[] = [];
  for (const extra of extras) {
    const draft = drafts.get(catalogue.find(extra.name)?.id ?? slug(extra.name));
    if (!draft) {
      alone.push(extra);
      continue;
    }
    draft.extras.push(extra);
    for (const { quantity, unit } of extra.amounts) {
      addAmount(draft, quantity, unit);
    }
  }

  const aisles = new Map<AisleId, ShoppingItem[]>();
  const place = (aisle: AisleId, item: ShoppingItem) =>
    aisles.set(aisle, [...(aisles.get(aisle) ?? []), item]);
  for (const { key, name, aisle, amounts, sources, extras: joined } of drafts.values()) {
    const toBuy = [...amounts].map(([unit, quantity]) => purchased(unit, quantity));
    const signature = signatureOf(toBuy, joined);
    place(joined.length > 0 ? aisleToBuy(aisle) : aisle, {
      key,
      name,
      amounts: toBuy,
      signature,
      sources,
      ...checkedState(checksByKey, key, signature),
      extras: joined,
    });
  }
  for (const extra of alone) {
    const { id, name, amounts } = extra;
    const key = extraKey(id);
    const signature = signatureOf(amounts, []);
    place(aisleToBuy(catalogue.find(name)?.aisle ?? OTHER_AISLE), {
      key,
      name,
      amounts,
      signature,
      sources: [],
      ...checkedState(checksByKey, key, signature),
      extras: [extra],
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

/**
 * Articles pas encore pris, à garder après les courses sans lien avec les recettes ; le placard n'en fait pas partie.
 * L'identifiant de l'ingrédient sert d'identifiant : deux personnes qui terminent ensemble n'en créent qu'un.
 */
export const missingExtras = ({ aisles }: ShoppingList): ExtraItem[] =>
  aisles
    .flatMap(({ items }) => items)
    .filter(({ checked }) => !checked)
    .flatMap(({ key, name, amounts, sources, extras }) =>
      sources.length === 0 ? extras : [{ id: key, name: name.slice(0, MAX_NAME_LENGTH), amounts }],
    );
