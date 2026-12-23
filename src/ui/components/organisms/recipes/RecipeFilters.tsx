import { ArrowDownUp, Dices, Search } from 'lucide-react';
import { NO_FILTERS, type RecipeSort } from '@/core/recettes/filters';
import type { Recipe } from '@/core/recettes/model';
import { useBrowse } from '@/hooks/useBrowse';
import { useOpenRecipe } from '@/hooks/useOpenRecipe';
import Button from '@/ui/components/atoms/Button';
import Chip from '@/ui/components/atoms/Chip';
import { Input, Select } from '@/ui/components/atoms/fields';
import { swatchStyle } from '@/ui/design-system/torchon';

const QUICK_MINUTES = 30;

const SORTS: { value: RecipeSort; label: string }[] = [
  { value: 'title', label: 'De A à Z' },
  { value: 'forgotten', label: 'Pas faites depuis longtemps' },
  { value: 'recent', label: 'Faites récemment' },
  { value: 'quickest', label: 'Les plus rapides' },
];

type RecipeFiltersProps = { categories: { name: string; count: number }[]; visible: Recipe[] };

const RecipeFilters = ({ categories, visible }: RecipeFiltersProps) => {
  const { filters, setFilters, sort, setSort } = useBrowse();
  const openRecipe = useOpenRecipe();

  const surprise = () => {
    const pick = visible[Math.floor(Math.random() * visible.length)];
    if (pick) {
      openRecipe(pick.id);
    }
  };

  return (
    <search className="flex flex-col gap-4">
      <div className="flex gap-3">
        <span className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute top-3.5 left-4 size-5 text-ink-muted" aria-hidden />
          <Input
            type="search"
            label="Chercher une recette ou un ingrédient"
            placeholder="Une recette, un ingrédient…"
            enterKeyHint="search"
            value={filters.text}
            onChange={(text) => setFilters({ ...filters, text })}
            className="h-12 pl-12 text-lg"
          />
        </span>
        <Button
          icon={Dices}
          onClick={surprise}
          disabled={visible.length === 0}
          className="h-12"
          compact
          label="Une recette au hasard"
        >
          Au hasard
        </Button>
      </div>
      <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {categories.map(({ name }) => (
          <Chip
            key={name}
            active={filters.category === name}
            onClick={() => setFilters({ ...filters, category: filters.category === name ? null : name })}
            swatch={
              <span
                aria-hidden
                style={swatchStyle(name)}
                className="size-7 rounded-full ring-1 ring-black/10"
              />
            }
          >
            {name}
          </Chip>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Chip
          active={filters.inSeason}
          onClick={() => setFilters({ ...filters, inSeason: !filters.inSeason })}
        >
          De saison
        </Chip>
        <Chip
          active={filters.maxMinutes !== null}
          onClick={() =>
            setFilters({ ...filters, maxMinutes: filters.maxMinutes === null ? QUICK_MINUTES : null })
          }
        >
          30 min ou moins
        </Chip>
        <Select
          label="Trier les recettes"
          value={sort}
          onChange={setSort}
          options={SORTS}
          icon={<ArrowDownUp className="size-4" aria-hidden />}
          className="sm:ml-auto"
        />
        {filters !== NO_FILTERS && (
          <Button variant="ghost" onClick={() => setFilters(NO_FILTERS)} className="h-10 px-3">
            Tout afficher
          </Button>
        )}
      </div>
    </search>
  );
};

export default RecipeFilters;
