import { useId, useLayoutEffect, useRef } from 'react';
import { spliced } from '@/core/shared/list';
import { isBlank } from '@/core/use-cases/recipe/form/entryFields';
import { IngredientText } from '@/core/use-cases/recipe/form/IngredientText';
import { type IngredientRow, newRow } from '@/core/use-cases/recipe/form/model';
import { useLanguage } from '@/hooks/app/useLanguage';

type IngredientEditorProps = { rows: IngredientRow[]; onChange: (rows: IngredientRow[]) => void };

export const useIngredientEditor = ({ rows, onChange }: IngredientEditorProps) => {
  const language = useLanguage();
  const id = useId();
  const focusNext = useRef<number | null>(null);
  const inputId = (index: number) => `${id}-${index}`;

  useLayoutEffect(() => {
    if (focusNext.current !== null) {
      document.getElementById(`${id}-${focusNext.current}`)?.focus();
      focusNext.current = null;
    }
  });

  const update = (index: number, row: IngredientRow) => onChange(spliced(rows, index, 1, row));

  const addAfter = (index: number) => {
    focusNext.current = index + 1;
    onChange(spliced(rows, index + 1, 0, newRow()));
  };

  const remove = (index: number) => {
    const left = spliced(rows, index, 1);
    focusNext.current = Math.max(0, index - 1);
    onChange(left.length > 0 ? left : [newRow()]);
  };

  const pasteLines = (index: number, lines: string[]) => {
    const row = rows[index];
    const kept = row && !isBlank(row) ? 1 : 0;
    const pasted = lines.map((line) => newRow(new IngredientText(line, language).fields));
    focusNext.current = index + kept + lines.length - 1;
    onChange(spliced(rows, index + kept, 1 - kept, ...pasted));
  };

  return { inputId, update, addAfter, remove, pasteLines };
};
