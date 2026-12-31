import { Plus, Replace, Trash2 } from 'lucide-react';
import { isBlank } from '@/core/use-cases/recipe/form/entryFields';
import type { IngredientRow } from '@/core/use-cases/recipe/form/model';
import { useIngredientEditor } from '@/hooks/ingredients/useIngredientEditor';
import Button from '@/ui/components/atoms/action/Button';
import Text from '@/ui/components/atoms/text/Text';
import ActionMenu from '@/ui/components/molecules/action/ActionMenu';
import { t } from '@/ui/locales/t';
import IngredientEntryInput from './IngredientEntryInput';
import VariantEditor from './VariantEditor';

type IngredientEditorProps = {
  rows: IngredientRow[];
  onChange: (rows: IngredientRow[]) => void;
  withVariant: boolean;
};

const IngredientEditor = ({ rows, onChange, withVariant }: IngredientEditorProps) => {
  const { inputId, update, addAfter, remove, pasteLines } = useIngredientEditor({ rows, onChange });

  const addVariant = (row: IngredientRow, index: number) => {
    const { quantity, unit, name, known } = row;
    update(index, { ...row, variant: { kind: 'replace', by: [{ quantity, unit, name, known }] } });
  };

  return (
    <div className="@container flex min-w-0 flex-col gap-4">
      <div aria-hidden className="mr-13 @container">
        <div className="entry-columns">
          <Text variant="caption">{t('ingredientForm.amount')}</Text>
          <Text variant="caption">{t('ingredientForm.unit')}</Text>
          <Text variant="caption" className="entry-name">
            {t('ingredientForm.name')}
          </Text>
        </div>
      </div>
      <ul className="flex flex-col gap-6 @md:gap-3">
        {rows.map((row, index) => (
          <li key={index} className="flex flex-col gap-3">
            <div className="flex items-start gap-2">
              <IngredientEntryInput
                id={inputId(index)}
                label={t('ingredientForm.nameAt', { position: index + 1 })}
                amountLabel={t('ingredientForm.amountAt', { position: index + 1 })}
                unitLabel={t('ingredientForm.unitAt', { position: index + 1 })}
                value={row}
                onChange={(fields) => update(index, { ...row, ...fields })}
                onEnter={() => addAfter(index)}
                onPasteLines={(lines) => pasteLines(index, lines)}
              />
              {withVariant && row.variant.kind === 'none' && !isBlank(row) ? (
                <ActionMenu
                  label={t('ingredientForm.actionsAt', { position: index + 1 })}
                  actions={[
                    {
                      label: t('ingredientForm.addVariant'),
                      icon: Replace,
                      onSelect: () => addVariant(row, index),
                    },
                    {
                      label: t('ingredientForm.remove'),
                      icon: Trash2,
                      onSelect: () => remove(index),
                      danger: true,
                    },
                  ]}
                />
              ) : (
                <Button
                  variant="ghost"
                  icon={Trash2}
                  label={t('ingredientForm.removeAt', { position: index + 1 })}
                  onClick={() => remove(index)}
                />
              )}
            </div>
            {row.variant.kind !== 'none' && (
              <VariantEditor
                row={row}
                position={index + 1}
                onChange={(variant) => update(index, { ...row, variant })}
              />
            )}
          </li>
        ))}
      </ul>
      <Button icon={Plus} className="self-start" onClick={() => addAfter(rows.length - 1)}>
        {t('ingredientForm.add')}
      </Button>
    </div>
  );
};

export default IngredientEditor;
