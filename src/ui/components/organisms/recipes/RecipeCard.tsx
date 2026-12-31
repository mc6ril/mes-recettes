import { Check, ShoppingBasket } from 'lucide-react';
import { memo, useRef } from 'react';
import type { Recipe } from '@/core/domain/recipe/model';
import { useOpenRecipe } from '@/hooks/recipe/useOpenRecipe';
import IconButton from '@/ui/components/atoms/action/IconButton';
import Badge from '@/ui/components/atoms/display/Badge';
import Torchon from '@/ui/components/atoms/display/Torchon';
import CardLink from '@/ui/components/atoms/link/CardLink';
import Text from '@/ui/components/atoms/text/Text';
import Title from '@/ui/components/atoms/text/Title';
import { cx } from '@/ui/design-system/cx';
import { durationLabel } from '@/ui/labels/dates';
import { captionLabel } from '@/ui/labels/friends';
import { t } from '@/ui/locales/t';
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
        label={
          inShopping
            ? t('recipes.removeFromShopping', { title: recipe.title })
            : t('recipes.addToShopping', { title: recipe.title })
        }
        pressed={inShopping}
        onClick={() => onToggle(recipe.id)}
        className="absolute top-3 right-3 z-10"
      />
    </li>
  );
};

export default memo(RecipeCard);
