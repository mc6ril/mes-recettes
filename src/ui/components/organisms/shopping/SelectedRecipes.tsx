import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useContainer } from '@/hooks/app/useContainer';
import { useKitchen } from '@/hooks/app/useKitchen';
import { useReport } from '@/hooks/app/useReport';
import Button from '@/ui/components/atoms/action/Button';
import Torchon from '@/ui/components/atoms/display/Torchon';
import TextLink from '@/ui/components/atoms/link/TextLink';
import ServingsStepper from '@/ui/components/molecules/form/ServingsStepper';
import { t } from '@/ui/locales/t';
import { paths } from '@/ui/routing/paths';

/** Recettes à l'origine de la liste, avec leurs portions. */
const SelectedRecipes = () => {
  const { shopping } = useContainer();
  const report = useReport();
  const { recipes, shopping: data } = useKitchen();
  const chosen = data.selection.flatMap(({ recipeId, servings }) => {
    const recipe = recipes.find(({ id }) => id === recipeId);
    return recipe ? [{ recipe, servings }] : [];
  });

  return (
    <ul className="grid grid-fit-72 gap-3">
      <AnimatePresence initial={false} mode="popLayout">
        {chosen.map(({ recipe, servings }) => (
          <motion.li
            key={recipe.id}
            layout
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            className="grid grid-cols-[4.5rem_minmax(0,1fr)_auto] items-start gap-3"
          >
            <Torchon category={recipe.category} seed={recipe.id} className="aspect-square" />
            <div className="flex flex-col items-start gap-2">
              <TextLink to={paths.recipe(recipe.id)} tone="ink" className="line-clamp-2">
                {recipe.title}
              </TextLink>
              <ServingsStepper
                value={servings}
                unit={recipe.servingsUnit}
                context={recipe.title}
                onChange={(next) => report(shopping.select(recipe.id, next))}
              />
            </div>
            <Button
              variant="ghost"
              icon={X}
              label={t('recipes.removeFromShopping', { title: recipe.title })}
              onClick={() => report(shopping.unselect(recipe.id))}
            />
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
};

export default SelectedRecipes;
