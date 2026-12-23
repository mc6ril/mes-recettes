import { useCallback } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router';
import { paths } from '@/ui/routing/paths';

const TRANSITION_NAME = 'torchon';

/** Ouvre une fiche ; le torchon de la carte touchée se transforme en celui de la fiche. */
export const useOpenRecipe = () => {
  const navigate = useNavigate();
  return useCallback(
    (recipeId: string, torchon?: HTMLElement | null) => {
      const open = () => navigate(paths.recipe(recipeId));
      if (!torchon || !document.startViewTransition) {
        open();
        return;
      }
      torchon.style.viewTransitionName = TRANSITION_NAME;
      document.startViewTransition(() => flushSync(open));
    },
    [navigate],
  );
};
