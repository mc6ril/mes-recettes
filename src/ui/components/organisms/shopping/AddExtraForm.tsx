import { Plus } from 'lucide-react';
import { type FormEvent, useId, useState } from 'react';
import { useContainer } from '@/hooks/app/useContainer';
import { useReport } from '@/hooks/app/useReport';
import { useIngredientSuggestions } from '@/hooks/ingredients/useIngredientSuggestions';
import Button from '@/ui/components/atoms/action/Button';
import { Input } from '@/ui/components/atoms/form/fields';
import { t } from '@/ui/locales/t';

const AddExtraForm = () => {
  const { shopping } = useContainer();
  const report = useReport();
  const [text, setText] = useState('');
  const suggestions = useIngredientSuggestions(text);
  const listId = useId();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (report(shopping.addExtra(text))) {
      setText('');
    }
  };

  return (
    <form onSubmit={submit} className="flex gap-2">
      <Input
        value={text}
        onChange={setText}
        label={t('shopping.addItem')}
        placeholder={t('shopping.addItemPlaceholder')}
        list={listId}
        enterKeyHint="done"
        autoComplete="off"
      />
      <datalist id={listId}>
        {suggestions.map(({ id, name }) => (
          <option key={id} value={name} />
        ))}
      </datalist>
      <Button type="submit" icon={Plus} label={t('shopping.addItemSubmit')} />
    </form>
  );
};

export default AddExtraForm;
