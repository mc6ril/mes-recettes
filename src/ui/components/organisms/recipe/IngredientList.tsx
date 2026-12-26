import type { Ingredient, Recipe } from '@/core/recettes/model';
import { capitalize } from '@/core/shared/text';
import type { VariantRow } from '@/core/variantes/interface';
import { useIngredientRows } from '@/hooks/ingredients/useIngredientRows';
import Badge from '@/ui/components/atoms/display/Badge';
import Text from '@/ui/components/atoms/text/Text';
import Title from '@/ui/components/atoms/text/Title';
import type { TextTone } from '@/ui/design-system/typography';
import { quantityLabel, STRUCK_LABELS } from '@/ui/labels/recipe';

const ROW_TONES: Record<VariantRow['kind'], TextTone> = {
  plain: 'ink',
  unclear: 'ink',
  replaced: 'muted',
  removed: 'muted',
  changed: 'variant',
  new: 'variant',
};

type IngredientRowProps = { row: VariantRow; quantityOf: (ingredient: Ingredient) => string };

const IngredientRow = ({ row, quantityOf }: IngredientRowProps) => {
  const { kind, line } = row;
  const struck = kind === 'replaced' || kind === 'removed';
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 border-b py-2.5">
      <Text as={struck ? 's' : 'span'} tone={ROW_TONES[kind]}>
        {capitalize(line.name)}
        {line.note && (
          <Text as="span" variant="muted">
            {' '}
            ({line.note})
          </Text>
        )}
      </Text>
      {struck ? (
        <Text as="span" hidden>
          {STRUCK_LABELS[kind]}
        </Text>
      ) : (
        <Text as="span" variant="value" tone={ROW_TONES[kind]}>
          {kind === 'changed' && quantityOf(row.original) !== '' && (
            <>
              <Text as="span" hidden>
                au lieu de{' '}
              </Text>
              <Text as="s" variant="muted">
                {quantityOf(row.original)}
              </Text>{' '}
            </>
          )}
          {quantityOf(line)}
        </Text>
      )}
      {kind === 'unclear' && (
        <Badge tone="variant" className="col-span-2 mt-1.5">
          Variante à préciser : {row.text}
        </Badge>
      )}
    </li>
  );
};

type IngredientListProps = { recipe: Recipe; servings: number };

const IngredientList = ({ recipe, servings }: IngredientListProps) => {
  const { groups, hasVariant } = useIngredientRows(recipe);
  return (
    <div className="flex flex-col gap-5">
      {hasVariant && (
        <Text variant="caption">
          Barré : la recette d’origine. Votre variante, celle des courses, est en{' '}
          <Text as="strong" variant="strong" tone="variant">
            orange
          </Text>
          .
        </Text>
      )}
      {groups.map(({ name, rows }, index) => (
        <div key={name ?? index}>
          {name && (
            <Title level={3} size="group" className="pb-1">
              {name}
            </Title>
          )}
          <ul className="border-t">
            {rows.map((row, position) => (
              <IngredientRow
                key={`${row.line.ingredientId}-${position}`}
                row={row}
                quantityOf={(ingredient) => quantityLabel(ingredient, servings, recipe.servings)}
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
};

export default IngredientList;
