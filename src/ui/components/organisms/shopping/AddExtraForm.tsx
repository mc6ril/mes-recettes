import { Plus } from 'lucide-react';
import { type FormEvent, useId, useState } from 'react';
import { searchIngredients } from '@/core/ingredients/catalogue';
import { useContainer } from '@/hooks/app/useContainer';
import { useReport } from '@/hooks/app/useReport';
import Button from '@/ui/components/atoms/action/Button';
import { Input } from '@/ui/components/atoms/form/fields';
import { t } from '@/ui/locales/t';

const SUGGESTIONS = 6;

const AddExtraForm = () => {
  const { shopping } = useContainer();
  const report = useReport();
  const [text, setText] = useState('');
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
        {searchIngredients(text, SUGGESTIONS).map(({ id, name }) => (
          <option key={id} value={name} />
        ))}
      </datalist>
      <Button type="submit" icon={Plus} label={t('shopping.addItemSubmit')} />
    </form>
  );
};

export default AddExtraForm;
