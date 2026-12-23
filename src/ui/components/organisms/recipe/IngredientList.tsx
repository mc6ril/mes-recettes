import type { IngredientLine, Recipe } from '@/core/recettes/model';
import { capitalize } from '@/core/shared/text';
import Text from '@/ui/components/atoms/Text';
import { cx } from '@/ui/design-system/cx';
import { adaptationLabel, quantityLabel } from '@/ui/labels/recipe';

type Group = { name: string | null; lines: IngredientLine[] };

const grouped = (lines: IngredientLine[]): Group[] => {
  const groups: Group[] = [];
  for (const line of lines) {
    const last = groups.at(-1);
    if (last?.name === line.group) {
      last.lines.push(line);
    } else {
      groups.push({ name: line.group, lines: [line] });
    }
  }
  return groups;
};

type IngredientRowProps = { line: IngredientLine; quantity: string };

const IngredientRow = ({ line, quantity }: IngredientRowProps) => (
  <li className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 border-b py-2.5">
    <span className={cx('text-ink', line.adaptation?.kind === 'add' && 'text-variant')}>
      {capitalize(line.name)}
      {line.note && <span className="text-ink-muted"> ({line.note})</span>}
    </span>
    <span className="font-semibold text-ink tabular-nums">{quantity}</span>
    {line.adaptation && (
      <span className="col-span-2 mt-1.5 w-fit rounded-xs border border-variant-line bg-variant-soft px-2 py-0.5 text-caption font-medium text-variant">
        {adaptationLabel(line.adaptation, line.name)}
      </span>
    )}
  </li>
);

type IngredientListProps = { recipe: Recipe; servings: number };

const IngredientList = ({ recipe, servings }: IngredientListProps) => (
  <div className="flex flex-col gap-5">
    {recipe.ingredients.some(({ adaptation }) => adaptation) && (
      <Text variant="caption">
        Les quantités sont celles de la recette d’origine. Vos changements sont indiqués en{' '}
        <strong className="font-semibold text-variant">orange</strong>.
      </Text>
    )}
    {grouped(recipe.ingredients).map(({ name, lines }, index) => (
      <div key={name ?? index}>
        {name && <h3 className="pb-1 font-semibold text-ink">{name}</h3>}
        <ul className="border-t">
          {lines.map((line, position) => (
            <IngredientRow
              key={`${line.ingredientId}-${position}`}
              line={line}
              quantity={quantityLabel(line, servings, recipe.servings)}
            />
          ))}
        </ul>
      </div>
    ))}
    {recipe.utensils.length > 0 && (
      <div>
        <h3 className="pb-1 font-semibold text-ink">Matériel</h3>
        <Text>{recipe.utensils.join(', ')}</Text>
      </div>
    )}
  </div>
);

export default IngredientList;
