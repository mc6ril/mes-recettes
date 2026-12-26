import { Plus, X } from 'lucide-react';
import type { IngredientEntry, IngredientRow, VariantForm } from '@/core/recettes/form';
import { IngredientText } from '@/core/recettes/IngredientText';
import { spliced } from '@/core/shared/list';
import Button from '@/ui/components/atoms/action/Button';
import IconButton from '@/ui/components/atoms/action/IconButton';
import Segmented from '@/ui/components/atoms/action/Segmented';
import Callout from '@/ui/components/atoms/display/Callout';
import Text from '@/ui/components/atoms/text/Text';
import { VARIANT_CHOICES } from '@/ui/labels/recipe';
import IngredientEntryInput from './IngredientEntryInput';

type VariantEditorProps = { row: IngredientRow; position: number; onChange: (variant: VariantForm) => void };

const VariantEditor = ({ row, position, onChange }: VariantEditorProps) => {
  const { text, known, variant } = row;
  const original = new IngredientText(text).ingredient;
  const by = variant.kind === 'replace' ? variant.by : [];
  const setBy = (entries: IngredientEntry[]) => onChange({ kind: 'replace', by: entries });

  const choose = (kind: VariantForm['kind']) => {
    if (kind === 'replace') {
      setBy([{ text, known }]);
    } else if (kind === 'remove' || kind === 'add') {
      onChange({ kind });
    }
  };

  return (
    <Callout tone="variant" className="flex flex-col gap-4 p-4">
      {variant.kind === 'unclear' && (
        <Text variant="caption" tone="inherit">
          Votre variante « {variant.text} » vient de l’ancienne fiche. Précise-la pour qu’elle compte dans les
          courses.
        </Text>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Segmented
          label={`Variante de l’ingrédient ${position}`}
          value={variant.kind}
          onChange={choose}
          options={VARIANT_CHOICES}
        />
        <Button variant="ghost" onClick={() => onChange({ kind: 'none' })}>
          Annuler la variante
        </Button>
      </div>
      {variant.kind === 'add' && (
        <Text variant="caption" tone="inherit">
          Cet ingrédient n’est pas dans la recette d’origine, seulement dans votre variante.
        </Text>
      )}
      {by.map((entry, index) => (
        <div key={index} className="flex items-start gap-1">
          <IngredientEntryInput
            label={`Remplaçant ${index + 1} de l’ingrédient ${position}`}
            amountLabel={`Quantité du remplaçant ${index + 1} de l’ingrédient ${position}`}
            value={entry.text}
            onChange={(value) => setBy(spliced(by, index, 1, { ...entry, text: value }))}
            onEnter={() => setBy(spliced(by, index + 1, 0, { text: '', known: null }))}
            catalogueExcept={original?.ingredientId ?? ''}
          />
          {by.length > 1 && (
            <IconButton
              icon={X}
              label={`Enlever le remplaçant ${index + 1} de l’ingrédient ${position}`}
              onClick={() => setBy(spliced(by, index, 1))}
            />
          )}
        </div>
      ))}
      {variant.kind === 'replace' && (
        <Button
          variant="ghost"
          icon={Plus}
          className="self-start"
          onClick={() => setBy([...by, { text: '', known: null }])}
        >
          Ajouter un remplaçant
        </Button>
      )}
    </Callout>
  );
};

export default VariantEditor;
