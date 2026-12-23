import { Check, ChefHat, CookingPot, Pencil, ShoppingBasket, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import type { Recipe } from '@/core/recettes/model';
import { useContainer } from '@/hooks/useContainer';
import { useReport } from '@/hooks/useReport';
import Button from '@/ui/components/atoms/Button';
import ConfirmDialog from '@/ui/components/molecules/ConfirmDialog';
import { paths } from '@/ui/routing/paths';
import NotesButton from './NotesPanel';

type RecipeActionsProps = { recipe: Recipe; inShopping: boolean; onToggleShopping: () => void };

const RecipeActions = ({ recipe, inShopping, onToggleShopping }: RecipeActionsProps) => {
  const { recipes } = useContainer();
  const report = useReport();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);

  const remove = () => {
    if (report(recipes.remove(recipe.id), 'Recette supprimée')) {
      navigate(paths.recipes, { replace: true });
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      {recipe.steps.length > 0 && (
        <Button variant="primary" icon={ChefHat} onClick={() => navigate(paths.cook(recipe.id))}>
          Cuisiner
        </Button>
      )}
      <Button icon={inShopping ? Check : ShoppingBasket} pressed={inShopping} onClick={onToggleShopping}>
        {inShopping ? 'Dans les courses' : 'Ajouter aux courses'}
      </Button>
      <NotesButton recipe={recipe} />
      <Button
        icon={CookingPot}
        onClick={() => report(recipes.markCooked(recipe.id), 'Notée comme faite aujourd’hui')}
      >
        On l’a faite
      </Button>
      <span className="flex gap-1">
        <Button
          variant="ghost"
          icon={Pencil}
          label="Modifier la recette"
          onClick={() => navigate(paths.editRecipe(recipe.id))}
        />
        <Button
          variant="ghost"
          icon={Trash2}
          label="Supprimer la recette"
          onClick={() => setConfirming(true)}
        />
      </span>
      <ConfirmDialog
        open={confirming}
        title="Supprimer cette recette ?"
        message={`« ${recipe.title} » disparaîtra pour tout le foyer. Cette action est définitive.`}
        confirmLabel="Supprimer la recette"
        onConfirm={remove}
        onClose={() => setConfirming(false)}
      />
    </div>
  );
};

export default RecipeActions;
