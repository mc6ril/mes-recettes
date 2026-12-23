import type { IngredientLine, Recipe } from '@/core/recettes/model';
import { capitalize } from '@/core/shared/text';
import Badge from '@/ui/components/atoms/Badge';
import Text from '@/ui/components/atoms/Text';
import Title from '@/ui/components/atoms/Title';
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
    <Text as="span" tone={line.adaptation?.kind === 'add' ? 'variant' : 'ink'}>
      {capitalize(line.name)}
      {line.note && (
        <Text as="span" variant="muted">
          {' '}
          ({line.note})
        </Text>
      )}
    </Text>
    <Text as="span" variant="value">
      {quantity}
    </Text>
    {line.adaptation && (
      <Badge tone="variant" className="col-span-2 mt-1.5">
        {adaptationLabel(line.adaptation, line.name)}
      </Badge>
    )}
  </li>
);

type IngredientListProps = { recipe: Recipe; servings: number };

const IngredientList = ({ recipe, servings }: IngredientListProps) => (
  <div className="flex flex-col gap-5">
    {recipe.ingredients.some(({ adaptation }) => adaptation) && (
      <Text variant="caption">
        Les quantités sont celles de la recette d’origine. Vos changements sont indiqués en{' '}
        <Text as="strong" variant="strong" tone="variant">
          orange
        </Text>
        .
      </Text>
    )}
    {grouped(recipe.ingredients).map(({ name, lines }, index) => (
      <div key={name ?? index}>
        {name && (
          <Title level={3} size="group" className="pb-1">
            {name}
          </Title>
        )}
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
        <Title level={3} size="group" className="pb-1">
          Matériel
        </Title>
        <Text>{recipe.utensils.join(', ')}</Text>
      </div>
    )}
  </div>
);

export default IngredientList;
