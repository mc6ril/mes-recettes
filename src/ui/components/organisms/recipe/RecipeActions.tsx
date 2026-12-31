import {
  CalendarDays,
  Check,
  ChefHat,
  CookingPot,
  Link,
  Pencil,
  ShoppingBasket,
  Trash2,
  Undo2,
} from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import type { Recipe } from '@/core/domain/recipe/model';
import { useContainer } from '@/hooks/app/useContainer';
import { useReport } from '@/hooks/app/useReport';
import { usePublicLink } from '@/hooks/recipe/usePublicLink';
import { useSharing } from '@/hooks/recipe/useSharing';
import Button from '@/ui/components/atoms/action/Button';
import ActionMenu from '@/ui/components/molecules/action/ActionMenu';
import IconAction from '@/ui/components/molecules/action/IconAction';
import ConfirmDialog from '@/ui/components/molecules/dialog/ConfirmDialog';
import { removalLabel } from '@/ui/labels/recipe';
import { t } from '@/ui/locales/t';
import { paths } from '@/ui/routing/paths';
import NotesButton from './NotesPanel';
import PublicLinkDialog from './PublicLinkDialog';

type RecipeActionsProps = {
  recipe: Recipe;
  inShopping: boolean;
  onToggleShopping: () => void;
  inWeek: boolean;
  onToggleWeek: () => void;
};

const InShoppingBadge = () => (
  <div className="flex size-5.5 items-center justify-center rounded-full bg-accent">
    <Check className="size-3.5 stroke-page stroke-3" aria-hidden />
  </div>
);

const RecipeActions = ({
  recipe,
  inShopping,
  onToggleShopping,
  inWeek,
  onToggleWeek,
}: RecipeActionsProps) => {
  const { recipes } = useContainer();
  const report = useReport();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const [reverting, setReverting] = useState(false);
  const [linking, setLinking] = useState(false);
  const { available, ...publicLink } = usePublicLink(recipe, () => setLinking(false));
  const { followed, copied, revert } = useSharing(recipe);

  const remove = () => {
    if (report(recipes.remove(recipe.id), t('recipeActions.removed'))) {
      navigate(paths.recipes, { replace: true });
    }
  };

  return (
    <div className="flex shrink-0 flex-wrap items-start gap-3">
      {recipe.steps.length > 0 && (
        <Button variant="primary" icon={ChefHat} onClick={() => navigate(paths.cook(recipe.id))}>
          {t('recipeActions.cook')}
        </Button>
      )}
      <IconAction
        icon={ShoppingBasket}
        label={inShopping ? t('recipeActions.inShopping') : t('recipeActions.addToShopping')}
        caption={t('recipeActions.shopping')}
        pressed={inShopping}
        badge={inShopping && <InShoppingBadge />}
        onClick={onToggleShopping}
      />
      <NotesButton recipe={recipe} />
      <ActionMenu
        label={t('recipeActions.more')}
        caption={t('recipeActions.moreCaption')}
        actions={[
          {
            label: t('recipeActions.markCooked'),
            icon: CookingPot,
            onSelect: () => report(recipes.markCooked(recipe.id), t('recipeActions.markedCooked')),
          },
          {
            label: inWeek ? t('week.remove') : t('week.add'),
            icon: CalendarDays,
            onSelect: onToggleWeek,
          },
          {
            label: t('recipeActions.edit'),
            icon: Pencil,
            onSelect: () => navigate(paths.editRecipe(recipe.id)),
          },
          ...(available
            ? [{ label: t('publicLink.title'), icon: Link, onSelect: () => setLinking(true) }]
            : []),
          ...(copied
            ? [{ label: t('recipeActions.revert'), icon: Undo2, onSelect: () => setReverting(true) }]
            : []),
          {
            label: t('recipeActions.remove'),
            icon: Trash2,
            onSelect: () => setConfirming(true),
            danger: true,
          },
        ]}
      />
      <PublicLinkDialog {...publicLink} open={linking} onClose={() => setLinking(false)} />
      <ConfirmDialog
        open={confirming}
        title={t('recipeActions.removeTitle')}
        message={removalLabel(recipe.title, followed)}
        confirmLabel={t('recipeActions.remove')}
        onConfirm={remove}
        onClose={() => setConfirming(false)}
      />
      <ConfirmDialog
        open={reverting}
        title={t('recipeActions.revertTitle')}
        message={t('recipeActions.revertText')}
        confirmLabel={t('recipeActions.revert')}
        onConfirm={revert}
        onClose={() => setReverting(false)}
      />
    </div>
  );
};

export default RecipeActions;
