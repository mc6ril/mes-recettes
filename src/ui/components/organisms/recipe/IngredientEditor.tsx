import { Plus, Replace, X } from 'lucide-react';
import type { IngredientRow } from '@/core/recettes/form';
import { useIngredientEditor } from '@/hooks/useIngredientEditor';
import Button from '@/ui/components/atoms/Button';
import IconButton from '@/ui/components/atoms/IconButton';
import Text from '@/ui/components/atoms/Text';
import IngredientEntryInput from './IngredientEntryInput';
import VariantEditor from './VariantEditor';

type IngredientEditorProps = { rows: IngredientRow[]; onChange: (rows: IngredientRow[]) => void };

const IngredientEditor = ({ rows, onChange }: IngredientEditorProps) => {
  const { inputId, update, addAfter, remove, pasteLines } = useIngredientEditor({ rows, onChange });
  return (
    <fieldset className="flex min-w-0 flex-col gap-3">
      <Text as="legend" variant="label" className="mb-1.5">
        Ingrédients
      </Text>
      <Text variant="caption">
        Comme sur une fiche : 150 g farine, 1/2 botte de persil. Tu peux coller toute une liste d’un coup.
      </Text>
      <ul className="flex flex-col gap-3">
        {rows.map((row, index) => (
          <li key={index} className="flex flex-col gap-2">
            <div className="flex items-start gap-1">
              <IngredientEntryInput
                id={inputId(index)}
                label={`Ingrédient ${index + 1}`}
                value={row.text}
                onChange={(text) => update(index, { ...row, text })}
                onEnter={() => addAfter(index)}
                onPasteLines={(lines) => pasteLines(index, lines)}
              />
              {row.variant.kind === 'none' && row.text.trim() !== '' && (
                <Button
                  variant="ghost"
                  icon={Replace}
                  label={`Variante de l’ingrédient ${index + 1}`}
                  compact
                  onClick={() =>
                    update(index, {
                      ...row,
                      variant: { kind: 'replace', by: [{ text: row.text, known: row.known }] },
                    })
                  }
                >
                  Variante
                </Button>
              )}
              <IconButton
                icon={X}
                label={`Supprimer l’ingrédient ${index + 1}`}
                onClick={() => remove(index)}
              />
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
        Ajouter un ingrédient
      </Button>
    </fieldset>
  );
};

export default IngredientEditor;
