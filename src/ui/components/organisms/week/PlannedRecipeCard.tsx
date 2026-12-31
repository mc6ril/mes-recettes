import { CalendarDays, ChefHat, CookingPot, X } from 'lucide-react';
import type { MouseEvent, PointerEvent } from 'react';
import { useNavigate } from 'react-router';
import type { PlannedRecipe } from '@/core/domain/week/interface';
import Button from '@/ui/components/atoms/action/Button';
import DragHandle from '@/ui/components/atoms/action/DragHandle';
import TextLink from '@/ui/components/atoms/link/TextLink';
import ActionMenu from '@/ui/components/molecules/action/ActionMenu';
import { cx } from '@/ui/design-system/cx';
import { t } from '@/ui/locales/t';
import { paths } from '@/ui/routing/paths';

type PlannedRecipeCardProps = {
  planned: PlannedRecipe;
  dragged: boolean;
  onDragStart: (event: PointerEvent<HTMLButtonElement>) => void;
  onHandleClick: (event: MouseEvent<HTMLButtonElement>) => void;
  onMove: () => void;
  onCooked: () => void;
  onRemove: () => void;
};

const PlannedRecipeCard = ({
  planned: { recipe },
  dragged,
  onDragStart,
  onHandleClick,
  onMove,
  onCooked,
  onRemove,
}: PlannedRecipeCardProps) => {
  const navigate = useNavigate();
  return (
    <li
      data-drag-item
      className={cx(
        'flex min-w-0 items-center gap-1 rounded-md border bg-surface p-1',
        dragged && 'relative z-40 shadow-float',
      )}
    >
      <DragHandle
        label={t('week.move', { title: recipe.title })}
        onPointerDown={onDragStart}
        onClick={onHandleClick}
      />
      <div className="min-w-0 flex-1">
        <TextLink to={paths.recipe(recipe.id)} tone="ink" className="line-clamp-2">
          {recipe.title}
        </TextLink>
      </div>
      {recipe.steps.length > 0 && (
        <Button
          variant="ghost"
          icon={ChefHat}
          label={t('week.cook', { title: recipe.title })}
          onClick={() => navigate(paths.cook(recipe.id))}
        />
      )}
      <ActionMenu
        label={t('week.actions', { title: recipe.title })}
        actions={[
          { label: t('week.cookedToday'), icon: CookingPot, onSelect: onCooked },
          { label: t('week.moveTo'), icon: CalendarDays, onSelect: onMove },
          { label: t('week.remove'), icon: X, onSelect: onRemove },
        ]}
      />
    </li>
  );
};

export default PlannedRecipeCard;
