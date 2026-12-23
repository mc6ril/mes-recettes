import { aisleOf } from '@/core/ingredients/catalogue';
import { parseIngredientLine } from '@/core/recettes/parseIngredient';
import { formatRange } from '@/core/shared/quantity';
import Text from '@/ui/components/atoms/Text';

/** Lecture de la saisie, ligne par ligne : on voit tout de suite une quantité mal comprise. */
const IngredientPreview = ({ text }: { text: string }) => {
  const lines = text.split('\n').flatMap((line) => parseIngredientLine(line) ?? []);
  return (
    <div className="flex flex-col gap-1.5">
      <span className="font-medium text-ink">Ce qui sera ajouté aux courses</span>
      {lines.length === 0 ? (
        <Text variant="muted">Les ingrédients reconnus s’affichent ici pendant que tu écris.</Text>
      ) : (
        <ul className="rounded-md bg-surface px-4 py-1">
          {lines.map((line, index) => (
            <li key={index} className="flex flex-wrap items-baseline gap-x-3 border-b py-2 last:border-0">
              <strong className="min-w-16 font-semibold text-ink tabular-nums">
                {formatRange(line.quantity, line.quantityMax, line.unit) || 'Libre'}
              </strong>
              <span className="flex-1 text-ink">{line.name}</span>
              <Text variant="caption" as="span">
                {aisleOf(line.ingredientId)}
              </Text>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default IngredientPreview;
