import { useContext, useDeferredValue, useLayoutEffect, useMemo } from 'react';
import { categoriesOf, filterRecipes, sortRecipes } from '@/core/recettes/filters';
import { type Browse, BrowseContext, type ListAnchor } from '@/ui/providers/BrowseProvider';
import { useKitchen } from './useKitchen';

export const useBrowse = (): Browse => {
  const browse = useContext(BrowseContext);
  if (!browse) {
    throw new Error('BrowseProvider manquant');
  }
  return browse;
};

/** Recettes affichées : la saisie reste fluide, la liste suit dès que possible. */
export const useVisibleRecipes = () => {
  const { recipes } = useKitchen();
  const { filters, sort } = useBrowse();
  const deferred = useDeferredValue(filters);
  const month = new Date().getMonth() + 1;
  const visible = useMemo(
    () => sortRecipes(filterRecipes(recipes, deferred, month), sort),
    [recipes, deferred, month, sort],
  );
  const categories = useMemo(() => categoriesOf(recipes), [recipes]);
  return { visible, categories, total: recipes.length };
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
