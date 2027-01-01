import { useContext, useDeferredValue, useLayoutEffect, useMemo } from 'react';
import { categoriesOf, filterRecipes } from '@/core/domain/recipe-search/filters';
import { sortRecipes } from '@/core/domain/recipe-search/sort';
import { useKitchen } from '@/hooks/app/useKitchen';
import { useLanguage } from '@/hooks/app/useLanguage';
import { HIGH_PROTEIN } from '@/hooks/nutrition/useNutrition';
import { useRecipeOrigins } from '@/hooks/recipe/useRecipeOrigins';
import { type Browse, BrowseContext, type ListAnchor } from '@/ui/providers/BrowseProvider';

export const useBrowse = (): Browse => {
  const browse = useContext(BrowseContext);
  if (!browse) {
    throw new Error('BrowseProvider manquant');
  }
  return browse;
};

/** Recettes affichées : la saisie reste fluide, la liste suit dès que possible. */
export const useVisibleRecipes = () => {
  const { recipes, friends } = useKitchen();
  const origins = useRecipeOrigins();
  const { filters, sort } = useBrowse();
  const { compare } = useLanguage();
  const deferred = useDeferredValue(filters);
  const month = new Date().getMonth() + 1;
  const visible = useMemo(
    () =>
      sortRecipes(
        filterRecipes(
          deferred.ours ? origins.ours : origins.from(deferred.friendId),
          deferred,
          month,
          HIGH_PROTEIN,
        ),
        sort,
        compare,
      ),
    [origins, deferred, month, sort, compare],
  );
  const categories = useMemo(() => categoriesOf(recipes, compare), [recipes, compare]);
  const sharers = useMemo(
    () => friends.filter(({ id }) => origins.sharedBy(id).length > 0),
    [friends, origins],
  );
  const hasBatchCooking = useMemo(() => recipes.some(({ batchCooking }) => batchCooking), [recipes]);
  const oursCount = origins.ours.length;
  const mixed = oursCount > 0 && oursCount < recipes.length;
  return { visible, categories, sharers, mixed, hasBatchCooking, total: recipes.length };
};

const HOLD_MS = 1000;

const cards = () => [...document.querySelectorAll<HTMLElement>('[data-recipe-id]')];

const firstVisibleCard = (): ListAnchor | null => {
  const card = cards().find((candidate) => candidate.getBoundingClientRect().bottom > 0);
  return card?.dataset.recipeId
    ? { recipeId: card.dataset.recipeId, top: card.getBoundingClientRect().top }
    : null;
};

const alignCard = ({ recipeId, top }: ListAnchor) => {
  const card = cards().find(({ dataset }) => dataset.recipeId === recipeId);
  if (card) {
    window.scrollBy(0, card.getBoundingClientRect().top - top);
  }
};

const holdCard = (anchor: ListAnchor): (() => void) => {
  const gestures = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
  const observer = new ResizeObserver(() => alignCard(anchor));
  const release = () => {
    clearTimeout(timer);
    observer.disconnect();
    gestures.forEach((gesture) => window.removeEventListener(gesture, release));
  };
  const timer = setTimeout(release, HOLD_MS);
  gestures.forEach((gesture) => window.addEventListener(gesture, release, { passive: true }));
  alignCard(anchor);
  observer.observe(document.body);
  return release;
};

/** Retrouve la position de la liste au retour d'une fiche. */
export const useListScroll = () => {
  const { scroll, anchor } = useBrowse();
  useLayoutEffect(() => {
    window.history.scrollRestoration = 'manual';
    window.scrollTo(0, scroll.current);
    const release = anchor.current ? holdCard(anchor.current) : () => {};
    const remember = () => {
      scroll.current = window.scrollY;
    };
    window.addEventListener('scroll', remember, { passive: true });
    return () => {
      release();
      window.history.scrollRestoration = 'auto';
      window.removeEventListener('scroll', remember);
      anchor.current = scroll.current > 0 ? firstVisibleCard() : null;
    };
  }, [scroll, anchor]);
};
