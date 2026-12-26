import { ArrowDownUp, Dices } from 'lucide-react';
import type { Friend } from '@/core/amis/interface';
import { NO_FILTERS, RECIPE_SORTS, reversedSort } from '@/core/recettes/filters';
import type { Recipe } from '@/core/recettes/model';
import { useOpenRecipe } from '@/hooks/recipe/useOpenRecipe';
import { useBrowse } from '@/hooks/recipes/useBrowse';
import Button from '@/ui/components/atoms/action/Button';
import Chip from '@/ui/components/atoms/action/Chip';
import Swatch from '@/ui/components/atoms/display/Swatch';
import { SearchInput, Select } from '@/ui/components/atoms/form/fields';
import Text from '@/ui/components/atoms/text/Text';
import { t } from '@/ui/locales/t';

const QUICK_MINUTES = 30;

const SCROLLING_ROW =
  'scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0';

type RecipeFiltersProps = {
  categories: { name: string; count: number }[];
  sharers: Friend[];
  visible: Recipe[];
};

const RecipeFilters = ({ categories, sharers, visible }: RecipeFiltersProps) => {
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
        <SearchInput
          label={t('filters.search')}
          placeholder={t('filters.searchPlaceholder')}
          value={filters.text}
          onChange={(text) => setFilters({ ...filters, text })}
          className="min-w-0 flex-1"
        />
        <Button
          icon={Dices}
          onClick={surprise}
          disabled={visible.length === 0}
          className="h-12"
          compact
          label={t('filters.randomLabel')}
        >
          {t('filters.random')}
        </Button>
      </div>
      <div className={SCROLLING_ROW}>
        {categories.map(({ name }) => (
          <Chip
            key={name}
            active={filters.category === name}
            onClick={() => setFilters({ ...filters, category: filters.category === name ? null : name })}
            swatch={<Swatch category={name} />}
          >
            {name}
          </Chip>
        ))}
      </div>
      {sharers.length > 0 && (
        <fieldset className="min-w-0">
          <Text as="legend" hidden>
            {t('filters.friends')}
          </Text>
          <div className={SCROLLING_ROW}>
            {sharers.map(({ id, name }) => (
              <Chip
                key={id}
                active={filters.friendId === id}
                onClick={() => setFilters({ ...filters, friendId: filters.friendId === id ? null : id })}
              >
                {t('filters.fromFriend', { name })}
              </Chip>
            ))}
          </div>
        </fieldset>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Chip
          active={filters.inSeason}
          onClick={() => setFilters({ ...filters, inSeason: !filters.inSeason })}
        >
          {t('filters.inSeason')}
        </Chip>
        <Chip
          active={filters.maxMinutes !== null}
          onClick={() =>
            setFilters({ ...filters, maxMinutes: filters.maxMinutes === null ? QUICK_MINUTES : null })
          }
        >
          {t('filters.quick', { minutes: QUICK_MINUTES })}
        </Chip>
        <div className="flex min-w-0 gap-2 sm:ml-auto">
          <Select
            label={t('filters.sort')}
            value={sort}
            onChange={setSort}
            options={RECIPE_SORTS.map((value) => ({ value, label: t(`filters.sorts.${value}`) }))}
            className="min-w-0"
          />
          <Button
            icon={ArrowDownUp}
            label={t('filters.reverseSort')}
            onClick={() => setSort(reversedSort(sort))}
          />
        </div>
        {filters !== NO_FILTERS && (
          <Button variant="ghost" onClick={() => setFilters(NO_FILTERS)} className="h-10 px-3">
            {t('common.showAll')}
          </Button>
        )}
      </div>
    </search>
  );
};

export default RecipeFilters;
