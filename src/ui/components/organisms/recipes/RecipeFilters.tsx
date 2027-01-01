import { ArrowDownUp, Dices } from 'lucide-react';
import type { Friend } from '@/core/domain/friends/interface';
import type { Recipe } from '@/core/domain/recipe/model';
import { ALL_FRIENDS } from '@/core/domain/recipe-book/interface';
import { isFiltering, NO_FILTERS } from '@/core/domain/recipe-search/filters';
import { SORT_CRITERIA } from '@/core/domain/recipe-search/sort';
import { useOpenRecipe } from '@/hooks/recipe/useOpenRecipe';
import { useBrowse } from '@/hooks/recipes/useBrowse';
import Button from '@/ui/components/atoms/action/Button';
import Chip from '@/ui/components/atoms/action/Chip';
import Swatch from '@/ui/components/atoms/display/Swatch';
import { SearchInput, Select } from '@/ui/components/atoms/form/fields';
import Text from '@/ui/components/atoms/text/Text';
import { t } from '@/ui/locales/t';

const QUICK_MINUTES = 30;

type RecipeFiltersProps = {
  categories: { name: string; count: number }[];
  sharers: Friend[];
  /** Des recettes du foyer et d'autres venues d'ailleurs. */
  mixed: boolean;
  hasBatchCooking: boolean;
  visible: Recipe[];
};

const RecipeFilters = ({ categories, sharers, mixed, hasBatchCooking, visible }: RecipeFiltersProps) => {
  const { filters, setFilters, sort, setSort } = useBrowse();
  const openRecipe = useOpenRecipe();

  const direction = sort.reversed ? 'reversed' : 'natural';
  const order = t(`filters.orders.${sort.criterion}.${direction}`);

  const households = [
    ...(sharers.length > 1 ? [{ id: ALL_FRIENDS, label: t('filters.allFriends') }] : []),
    ...sharers.map(({ id, name }) => ({ id, label: t('filters.fromFriend', { name }) })),
  ];

  const chooseCategory = (category: string | null) => setFilters({ ...filters, category });
  const chooseFriend = (friendId: string | null) => setFilters({ ...filters, friendId, ours: false });

  const surprise = () => {
    const pick = visible[Math.floor(Math.random() * visible.length)];
    if (pick) {
      openRecipe(pick.id);
    }
  };

  return (
    <search className="@container flex flex-col gap-4">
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
      <div className="grid grid-fit-40 gap-2 @xl:hidden">
        <Select
          label={t('filters.category')}
          value={filters.category ?? ''}
          onChange={(name) => chooseCategory(name || null)}
          options={[
            { value: '', label: t('filters.allCategories') },
            ...categories.map(({ name }) => ({ value: name, label: name })),
          ]}
        />
        {sharers.length > 0 && (
          <Select
            label={t('filters.friends')}
            value={filters.friendId ?? ''}
            onChange={(id) => chooseFriend(id || null)}
            options={[
              { value: '', label: t('filters.allHouseholds') },
              ...households.map(({ id, label }) => ({ value: id, label })),
            ]}
          />
        )}
      </div>
      <div className="hidden flex-wrap gap-2 @xl:flex">
        {categories.map(({ name }) => (
          <Chip
            key={name}
            active={filters.category === name}
            onClick={() => chooseCategory(filters.category === name ? null : name)}
            swatch={<Swatch category={name} />}
          >
            {name}
          </Chip>
        ))}
      </div>
      {sharers.length > 0 && (
        <fieldset className="hidden min-w-0 @xl:block">
          <Text as="legend" hidden>
            {t('filters.friends')}
          </Text>
          <div className="flex flex-wrap gap-2">
            {households.map(({ id, label }) => (
              <Chip
                key={id}
                active={filters.friendId === id}
                onClick={() => chooseFriend(filters.friendId === id ? null : id)}
              >
                {label}
              </Chip>
            ))}
          </div>
        </fieldset>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {mixed && (
          <Chip
            active={filters.ours}
            onClick={() => setFilters({ ...filters, ours: !filters.ours, friendId: null })}
          >
            {t('filters.ours')}
          </Chip>
        )}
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
        <Chip
          active={filters.highProtein}
          onClick={() => setFilters({ ...filters, highProtein: !filters.highProtein })}
        >
          {t('filters.highProtein')}
        </Chip>
        {hasBatchCooking && (
          <Chip
            active={filters.batchCooking}
            onClick={() => setFilters({ ...filters, batchCooking: !filters.batchCooking })}
          >
            {t('filters.batchCooking')}
          </Chip>
        )}
        <div className="flex min-w-0 gap-2 sm:ml-auto">
          <Select
            label={t('filters.sort')}
            value={sort.criterion}
            onChange={(criterion) => setSort({ criterion, reversed: false })}
            options={SORT_CRITERIA.map((value) => ({ value, label: t(`filters.sorts.${value}`) }))}
            className="min-w-0"
          />
          <Button
            icon={ArrowDownUp}
            label={t('filters.reverseSort', { order })}
            onClick={() => setSort({ ...sort, reversed: !sort.reversed })}
            className="px-3"
          >
            {order}
          </Button>
        </div>
        {isFiltering(filters) && (
          <Button variant="ghost" onClick={() => setFilters(NO_FILTERS)} className="h-10 px-3">
            {t('common.showAll')}
          </Button>
        )}
      </div>
    </search>
  );
};

export default RecipeFilters;
