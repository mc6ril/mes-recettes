import { Check, ShoppingBasket } from 'lucide-react';
import { memo, useRef } from 'react';
import type { Recipe } from '@/core/recettes/model';
import { durationLabel } from '@/core/shared/time';
import { useOpenRecipe } from '@/hooks/useOpenRecipe';
import Text from '@/ui/components/atoms/Text';
import Title from '@/ui/components/atoms/Title';
import Torchon from '@/ui/components/atoms/Torchon';
import { cx } from '@/ui/design-system/cx';
import { paths } from '@/ui/routing/paths';

type RecipeCardProps = {
  recipe: Recipe;
  inShopping: boolean;
  onToggle: (recipeId: string) => void;
  lazy: boolean;
};

/** Carte d'une recette ; tout le torchon ouvre la fiche, le panier l'ajoute aux courses sans l'ouvrir. */
const RecipeCard = ({ recipe, inShopping, onToggle, lazy }: RecipeCardProps) => {
  const torchon = useRef<HTMLDivElement>(null);
  const openRecipe = useOpenRecipe();
  const Icon = inShopping ? Check : ShoppingBasket;
  return (
    <li className={cx('group relative flex flex-col gap-3', lazy && 'render-lazily')}>
      <Torchon ref={torchon} category={recipe.category} seed={recipe.id} className="aspect-4/3">
        {recipe.totalMinutes !== null && (
          <span className="absolute bottom-3 left-3 rounded-xs bg-white px-2 py-0.5 text-caption font-semibold text-[#17261e]">
            {durationLabel(recipe.totalMinutes)}
          </span>
        )}
      </Torchon>
      <div className="flex flex-col gap-0.5">
        <Title level={2} size="small">
          <a
            href={`#${paths.recipe(recipe.id)}`}
            className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4"
            onClick={(event) => {
              if (!event.metaKey && !event.ctrlKey && !event.shiftKey) {
                event.preventDefault();
                openRecipe(recipe.id, torchon.current);
              }
            }}
          >
            {recipe.title}
          </a>
        </Title>
        <Text variant="caption">{recipe.category}</Text>
      </div>
      <button
        type="button"
        onClick={() => onToggle(recipe.id)}
        aria-pressed={inShopping}
        aria-label={
          inShopping ? `Retirer ${recipe.title} des courses` : `Ajouter ${recipe.title} aux courses`
        }
        className={cx(
          'absolute top-3 right-3 z-10 flex size-11 items-center justify-center rounded-full shadow-sm transition-[background-color,scale] active:scale-88',
          inShopping ? 'bg-accent text-inverse' : 'bg-surface text-ink hover:bg-accent-soft',
        )}
      >
        <Icon className="size-5" aria-hidden />
      </button>
    </li>
  );
};

export default memo(RecipeCard);
