import { ArrowLeft, ArrowRight, List, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import type { Recipe } from '@/core/domain/recipe/model';
import { useContainer } from '@/hooks/app/useContainer';
import { useRecipe } from '@/hooks/app/useKitchen';
import { useReport } from '@/hooks/app/useReport';
import { useScreenAwake } from '@/hooks/cooking/useScreenAwake';
import { useTimers } from '@/hooks/cooking/useTimers';
import { useServings } from '@/hooks/recipe/useServings';
import Button from '@/ui/components/atoms/action/Button';
import Torchon from '@/ui/components/atoms/display/Torchon';
import Text from '@/ui/components/atoms/text/Text';
import Title from '@/ui/components/atoms/text/Title';
import Modal from '@/ui/components/molecules/dialog/Modal';
import StepSlide from '@/ui/components/organisms/cooking/StepSlide';
import TimerBar from '@/ui/components/organisms/cooking/TimerBar';
import IngredientList from '@/ui/components/organisms/recipe/IngredientList';
import VariantSteps from '@/ui/components/organisms/recipe/VariantSteps';
import { cx } from '@/ui/design-system/cx';
import { t } from '@/ui/locales/t';
import { paths } from '@/ui/routing/paths';

const Cooking = ({ recipe }: { recipe: Recipe }) => {
  const navigate = useNavigate();
  const { recipes } = useContainer();
  const report = useReport();
  const { servings } = useServings(recipe);
  const { timers, start, stop } = useTimers();
  const [{ index, direction }, setPosition] = useState<{ index: number; direction: 1 | -1 }>({
    index: 0,
    direction: 1,
  });
  const [showIngredients, setShowIngredients] = useState(false);
  const last = recipe.steps.length - 1;
  useScreenAwake();

  const move = (offset: 1 | -1) =>
    setPosition((current) => ({
      index: Math.min(last, Math.max(0, current.index + offset)),
      direction: offset,
    }));

  useEffect(() => {
    const onKey = ({ key }: KeyboardEvent) => {
      const offset = key === 'ArrowRight' ? 1 : key === 'ArrowLeft' ? -1 : null;
      if (offset) {
        setPosition((current) => ({
          index: Math.min(last, Math.max(0, current.index + offset)),
          direction: offset,
        }));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [last]);

  const leave = () => navigate(paths.recipe(recipe.id), { replace: true });
  const finish = () => {
    report(recipes.markCooked(recipe.id), t('cooking.finished'));
    leave();
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <Torchon category={recipe.category} seed={recipe.id} className="h-3 rounded-none after:hidden" />
      <header className="page-width flex items-center justify-between gap-3 py-3">
        <Title level={1} size="group" className="line-clamp-1">
          {recipe.title}
        </Title>
        <div className="flex gap-1">
          <Button icon={List} onClick={() => setShowIngredients(true)}>
            {t('cooking.ingredients')}
          </Button>
          <Button variant="ghost" icon={X} label={t('cooking.leave')} onClick={leave} />
        </div>
      </header>
      <main className="page-width flex flex-1 flex-col justify-center gap-6 overflow-x-clip py-6">
        <Text variant="counter" live>
          {t('cooking.step', { step: index + 1, total: recipe.steps.length })}
        </Text>
        <StepSlide
          step={recipe.steps[index] ?? ''}
          index={index}
          direction={direction}
          onMove={move}
          onStartTimer={(minutes) => start(minutes, index)}
        />
        {index === 0 && <VariantSteps steps={recipe.adaptedSteps} />}
      </main>
      <footer className="page-width flex flex-col gap-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <TimerBar timers={timers} onStop={stop} />
        <div aria-hidden className="flex gap-1.5">
          {recipe.steps.map((_, step) => (
            <div
              key={step}
              className={cx(
                'h-1.5 flex-1 rounded-full transition-colors',
                step <= index ? 'bg-accent' : 'bg-line',
              )}
            />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Button icon={ArrowLeft} onClick={() => move(-1)} disabled={index === 0} className="h-14">
            {t('cooking.previous')}
          </Button>
          {index === last ? (
            <Button variant="primary" onClick={finish} className="h-14">
              {t('cooking.done')}
            </Button>
          ) : (
            <Button variant="primary" icon={ArrowRight} onClick={() => move(1)} className="h-14">
              {t('cooking.next')}
            </Button>
          )}
        </div>
      </footer>
      <Modal
        open={showIngredients}
        title={t('cooking.ingredients')}
        onClose={() => setShowIngredients(false)}
      >
        <IngredientList recipe={recipe} servings={servings} />
      </Modal>
    </div>
  );
};

const CookPage = () => {
  const { id } = useParams();
  const recipe = useRecipe(id);
  return recipe && recipe.steps.length > 0 ? (
    <Cooking recipe={recipe} />
  ) : (
    <Navigate to={paths.recipes} replace />
  );
};

export default CookPage;
