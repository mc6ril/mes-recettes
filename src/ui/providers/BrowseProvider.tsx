import { createContext, type ReactNode, useMemo, useRef, useState } from 'react';
import { NO_FILTERS, type RecipeFilters, type RecipeSort } from '@/core/recettes/filters';

export type ListAnchor = { recipeId: string; top: number };

export type Browse = {
  filters: RecipeFilters;
  setFilters: (filters: RecipeFilters) => void;
  sort: RecipeSort;
  setSort: (sort: RecipeSort) => void;
  baseText: string;
  setBaseText: (text: string) => void;
  /** Position dans la liste, retrouvée au retour d'une fiche. */
  scroll: { current: number };
  anchor: { current: ListAnchor | null };
};

export const BrowseContext = createContext<Browse | null>(null);

/** Recherche en cours, gardée tant que l'application est ouverte. */
const BrowseProvider = ({ children }: { children: ReactNode }) => {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [sort, setSort] = useState<RecipeSort>('title');
  const [baseText, setBaseText] = useState('');
  const scroll = useRef(0);
  const anchor = useRef<ListAnchor | null>(null);
  const value = useMemo(
    () => ({ filters, setFilters, sort, setSort, baseText, setBaseText, scroll, anchor }),
    [filters, sort, baseText],
  );
  return <BrowseContext value={value}>{children}</BrowseContext>;
};

export default BrowseProvider;
