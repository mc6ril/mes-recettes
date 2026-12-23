import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Link } from 'react-router';
import { useContainer } from '@/hooks/useContainer';
import { useKitchen } from '@/hooks/useKitchen';
import { useReport } from '@/hooks/useReport';
import Button from '@/ui/components/atoms/Button';
import Torchon from '@/ui/components/atoms/Torchon';
import ServingsStepper from '@/ui/components/molecules/ServingsStepper';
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
              <Link
                to={paths.recipe(recipe.id)}
                className="line-clamp-2 font-semibold text-ink hover:underline"
              >
                {recipe.title}
              </Link>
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
              label={`Retirer ${recipe.title} des courses`}
              onClick={() => report(shopping.unselect(recipe.id))}
            />
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
};

export default SelectedRecipes;
