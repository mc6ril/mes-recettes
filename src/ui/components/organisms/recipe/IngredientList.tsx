import type { Ingredient } from '@/core/domain/ingredients/model';
import type { Recipe } from '@/core/domain/recipe/model';
import type { VariantRow } from '@/core/domain/variants/interface';
import { useIngredientRows } from '@/hooks/ingredients/useIngredientRows';
import Badge from '@/ui/components/atoms/display/Badge';
import Phrase from '@/ui/components/atoms/text/Phrase';
import Text from '@/ui/components/atoms/text/Text';
import Title from '@/ui/components/atoms/text/Title';
import type { TextTone } from '@/ui/design-system/typography';
import { quantityLabel } from '@/ui/labels/recipe';
import { capitalize } from '@/ui/labels/text';
import { t } from '@/ui/locales/t';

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
          {t(`variant.${kind}`)}
        </Text>
      ) : (
        <Text as="span" variant="value" tone={ROW_TONES[kind]}>
          {kind === 'changed' && quantityOf(row.original) !== '' ? (
            <Phrase
              text={t('variant.insteadOf', { old: quantityOf(row.original), quantity: quantityOf(line) })}
              tags={{
                hidden: (content) => (
                  <Text as="span" hidden>
                    {content}
                  </Text>
                ),
                old: (content) => (
                  <Text as="s" variant="muted">
                    {content}
                  </Text>
                ),
              }}
            />
          ) : (
            quantityOf(line)
          )}
        </Text>
      )}
      {kind === 'unclear' && (
        <Badge tone="variant" className="col-span-2 mt-1.5">
          {t('variant.unclear', { text: row.text })}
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
          <Phrase
            text={t('variant.legend')}
            tags={{
              variant: (content) => (
                <Text as="strong" variant="strong" tone="variant">
                  {content}
                </Text>
              ),
            }}
          />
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
            {t('recipe.utensils')}
          </Title>
          <Text>{recipe.utensils.join(', ')}</Text>
        </div>
      )}
    </div>
  );
};

export default IngredientList;
