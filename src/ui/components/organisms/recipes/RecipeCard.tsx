import { Check, ShoppingBasket } from 'lucide-react';
import { memo, useRef } from 'react';
import type { Recipe } from '@/core/recettes/model';
import { durationLabel } from '@/core/shared/time';
import { useOpenRecipe } from '@/hooks/useOpenRecipe';
import Badge from '@/ui/components/atoms/Badge';
import CardLink from '@/ui/components/atoms/CardLink';
import IconButton from '@/ui/components/atoms/IconButton';
import Text from '@/ui/components/atoms/Text';
import Title from '@/ui/components/atoms/Title';
import Torchon from '@/ui/components/atoms/Torchon';
import { cx } from '@/ui/design-system/cx';
import { captionLabel } from '@/ui/labels/friends';
import { paths } from '@/ui/routing/paths';

type RecipeCardProps = {
  recipe: Recipe;
  friendName: string | null;
  inShopping: boolean;
  onToggle: (recipeId: string) => void;
  lazy: boolean;
};

/** Carte d'une recette ; tout le torchon ouvre la fiche, le panier l'ajoute aux courses sans l'ouvrir. */
const RecipeCard = ({ recipe, friendName, inShopping, onToggle, lazy }: RecipeCardProps) => {
  const torchon = useRef<HTMLDivElement>(null);
  const openRecipe = useOpenRecipe();
  return (
    <li
      data-recipe-id={recipe.id}
      className={cx('group relative flex flex-col gap-3', lazy && 'render-lazily')}
    >
      <Torchon ref={torchon} category={recipe.category} seed={recipe.id} className="aspect-4/3">
        {recipe.totalMinutes !== null && (
          <Badge tone="tag" className="absolute bottom-3 left-3">
            {durationLabel(recipe.totalMinutes)}
          </Badge>
        )}
      </Torchon>
      <div className="flex flex-col gap-0.5">
        <Title level={2} size="section">
          <CardLink
            href={`#${paths.recipe(recipe.id)}`}
            onOpen={() => openRecipe(recipe.id, torchon.current)}
          >
            {recipe.title}
          </CardLink>
        </Title>
        <Text variant="caption" className="wrap-anywhere">
          {captionLabel(recipe.category, friendName)}
        </Text>
      </div>
      <IconButton
        icon={inShopping ? Check : ShoppingBasket}
        variant={inShopping ? 'floatingActive' : 'floating'}
        label={inShopping ? `Retirer ${recipe.title} des courses` : `Ajouter ${recipe.title} aux courses`}
        pressed={inShopping}
        onClick={() => onToggle(recipe.id)}
        className="absolute top-3 right-3 z-10"
      />
    </li>
  );
};

export default memo(RecipeCard);
