import { useContext, useDeferredValue, useLayoutEffect, useMemo } from 'react';
import { categoriesOf, filterRecipes, sortRecipes } from '@/core/recettes/filters';
import { type Browse, BrowseContext } from '@/ui/providers/BrowseProvider';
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

/** Retrouve la position de la liste au retour d'une fiche. */
export const useListScroll = () => {
  const { scroll } = useBrowse();
  useLayoutEffect(() => {
    window.scrollTo(0, scroll.current);
    const remember = () => {
      scroll.current = window.scrollY;
    };
    window.addEventListener('scroll', remember, { passive: true });
    return () => window.removeEventListener('scroll', remember);
  }, [scroll]);
};
