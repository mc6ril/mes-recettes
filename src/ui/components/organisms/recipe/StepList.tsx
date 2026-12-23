import type { Recipe } from '@/core/recettes/model';
import RichText from './RichText';

const StepList = ({ recipe }: { recipe: Recipe }) => (
  <div className="flex flex-col gap-8">
    {recipe.steps.length === 0 && <p className="text-ink-muted">Aucune étape n’est notée sur la fiche.</p>}
    <ol className="flex flex-col gap-6">
      {recipe.steps.map((step, index) => (
        <li key={index} className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-2">
          <span className="font-display text-title font-extrabold leading-none text-accent tabular-nums">
            {index + 1}
          </span>
          <RichText text={step} className="max-w-[68ch] leading-relaxed" />
        </li>
      ))}
    </ol>
    {recipe.adaptedSteps.length > 0 && (
      <section className="flex flex-col gap-3 rounded-md border border-variant-line bg-variant-soft p-4">
        <h3 className="font-semibold text-variant">Ce qui change dans votre variante</h3>
        <ul className="flex flex-col gap-2">
          {recipe.adaptedSteps.map((step, index) => (
            <li key={index}>
              <RichText text={step} className="max-w-[68ch]" />
            </li>
          ))}
        </ul>
      </section>
    )}
  </div>
);

export default StepList;
