import { useCallback, useDeferredValue, useMemo, useRef } from 'react';
import type { Recipe } from '@/core/domain/recipe/model';
import { useContainer } from '@/hooks/app/useContainer';
import { useKitchen } from '@/hooks/app/useKitchen';
import { useReport } from '@/hooks/app/useReport';
import { useRecipeOrigins } from '@/hooks/recipe/useRecipeOrigins';
import { useBrowse } from '@/hooks/recipes/useBrowse';
import { shoppingToggledLabel } from '@/ui/labels/shopping';
import RecipeCard from './RecipeCard';

/** Cartes calculées tout de suite ; les suivantes le sont à l'approche du défilement. */
const EAGER_CARDS = 12;

/** Cartes du premier affichage : assez pour remplir l'écran, le reste suit sans le retarder. */
const FIRST_CARDS = 24;

const RecipeGrid = ({ recipes }: { recipes: Recipe[] }) => {
  const { scroll } = useBrowse();
  // Au retour d'une fiche, toute la liste est là d'emblée : sinon la page serait trop courte pour y revenir.
  const shown = useDeferredValue(recipes, scroll.current > 0 ? recipes : recipes.slice(0, FIRST_CARDS));
  const { shopping } = useContainer();
  const origins = useRecipeOrigins();
  const report = useReport();
  const { selection } = useKitchen().shopping;
  const selected = useMemo(() => new Set(selection.map(({ recipeId }) => recipeId)), [selection]);
  const selectedRef = useRef(selected);
  selectedRef.current = selected;

  const toggle = useCallback(
    (recipeId: string) =>
      selectedRef.current.has(recipeId)
        ? report(shopping.unselect(recipeId), shoppingToggledLabel(false))
        : report(shopping.select(recipeId, null), shoppingToggledLabel(true)),
    [report, shopping],
  );

  return (
    <ul className="grid grid-fill-40 gap-x-4 gap-y-7 sm:grid-fill-56 sm:gap-x-6 sm:gap-y-9">
      {shown.map((recipe, index) => (
        <RecipeCard
          key={recipe.id}
          recipe={recipe}
          friendName={origins.friendOf(recipe.id)?.householdName ?? null}
          inShopping={selected.has(recipe.id)}
          onToggle={toggle}
          lazy={index >= EAGER_CARDS}
        />
      ))}
    </ul>
  );
};

export default RecipeGrid;
