import {
  Check,
  ChefHat,
  CookingPot,
  Globe,
  GlobeLock,
  Pencil,
  ShoppingBasket,
  Trash2,
  Undo2,
} from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import type { Recipe } from '@/core/recettes/model';
import { useContainer } from '@/hooks/useContainer';
import { useReport } from '@/hooks/useReport';
import { useSharing } from '@/hooks/useSharing';
import Button from '@/ui/components/atoms/Button';
import ActionMenu from '@/ui/components/molecules/ActionMenu';
import ConfirmDialog from '@/ui/components/molecules/ConfirmDialog';
import IconAction from '@/ui/components/molecules/IconAction';
import { removalLabel } from '@/ui/labels/recipe';
import { paths } from '@/ui/routing/paths';
import NotesButton from './NotesPanel';

type RecipeActionsProps = { recipe: Recipe; inShopping: boolean; onToggleShopping: () => void };

const InShoppingBadge = () => (
  <div className="flex size-5.5 items-center justify-center rounded-full bg-accent">
    <Check className="size-3.5 stroke-page stroke-3" aria-hidden />
  </div>
);

const RecipeActions = ({ recipe, inShopping, onToggleShopping }: RecipeActionsProps) => {
  const { recipes } = useContainer();
  const report = useReport();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const [reverting, setReverting] = useState(false);
  const { admin, inBase, copied, revert, publish, withdraw } = useSharing(recipe);
  const baseActions = [
    { label: 'Publier dans la base commune', icon: Globe, onSelect: () => void publish() },
    ...(inBase
      ? [{ label: 'Retirer de la base commune', icon: GlobeLock, onSelect: () => void withdraw() }]
      : []),
  ];

  const remove = () => {
    if (report(recipes.remove(recipe.id), 'Recette supprimée')) {
      navigate(paths.recipes, { replace: true });
    }
  };

  return (
    <div className="flex shrink-0 flex-wrap items-start gap-3">
      {recipe.steps.length > 0 && (
        <Button variant="primary" icon={ChefHat} onClick={() => navigate(paths.cook(recipe.id))}>
          Cuisiner
        </Button>
      )}
      <IconAction
        icon={ShoppingBasket}
        label={inShopping ? 'Dans les courses' : 'Ajouter aux courses'}
        caption="Courses"
        pressed={inShopping}
        badge={inShopping && <InShoppingBadge />}
        onClick={onToggleShopping}
      />
      <NotesButton recipe={recipe} />
      <ActionMenu
        label="Plus d’actions"
        caption="Plus"
        actions={[
          {
            label: 'On l’a faite aujourd’hui',
            icon: CookingPot,
            onSelect: () => report(recipes.markCooked(recipe.id), 'Notée comme faite aujourd’hui'),
          },
          {
            label: 'Modifier la recette',
            icon: Pencil,
            onSelect: () => navigate(paths.editRecipe(recipe.id)),
          },
          ...(copied
            ? [{ label: 'Revenir à l’originale', icon: Undo2, onSelect: () => setReverting(true) }]
            : []),
          ...(admin ? baseActions : []),
          {
            label: 'Supprimer la recette',
            icon: Trash2,
            onSelect: () => setConfirming(true),
            danger: true,
          },
        ]}
      />
      <ConfirmDialog
        open={confirming}
        title="Supprimer cette recette ?"
        message={removalLabel(recipe.title, inBase)}
        confirmLabel="Supprimer la recette"
        onConfirm={remove}
        onClose={() => setConfirming(false)}
      />
      <ConfirmDialog
        open={reverting}
        title="Revenir à la recette d’origine ?"
        message="Vos modifications et vos variantes seront perdues. Vos notes et vos dates de cuisson restent."
        confirmLabel="Revenir à l’originale"
        onConfirm={revert}
        onClose={() => setReverting(false)}
      />
    </div>
  );
};

export default RecipeActions;
