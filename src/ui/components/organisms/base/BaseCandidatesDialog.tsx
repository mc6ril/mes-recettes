import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useBaseCandidates } from '@/hooks/base/useBaseShelf';
import Button from '@/ui/components/atoms/action/Button';
import { SearchInput } from '@/ui/components/atoms/form/fields';
import Text from '@/ui/components/atoms/text/Text';
import Modal from '@/ui/components/molecules/dialog/Modal';
import { t } from '@/ui/locales/t';
import BaseRecipeRow from './BaseRecipeRow';

type BaseCandidatesDialogProps = { open: boolean; onClose: () => void };

const BaseCandidatesDialog = ({ open, onClose }: BaseCandidatesDialogProps) => {
  const [text, setText] = useState('');
  const { total, visible, add } = useBaseCandidates(text);
  return (
    <Modal open={open} title={t('commonBook.candidatesTitle')} onClose={onClose}>
      {total === 0 ? (
        <Text>{t('commonBook.candidatesNone')}</Text>
      ) : (
        <div className="flex flex-col gap-4">
          <Text variant="muted">{t('commonBook.candidatesText')}</Text>
          <SearchInput value={text} onChange={setText} label={t('commonBook.candidatesSearch')} />
          {visible.length > 0 ? (
            <ul className="border-t">
              {visible.map(({ id, title, category }) => (
                <BaseRecipeRow key={id} title={title} category={category}>
                  <Button
                    variant="ghost"
                    icon={Plus}
                    label={t('commonBook.addOne', { title })}
                    onClick={() => void add(id)}
                  >
                    {t('common.add')}
                  </Button>
                </BaseRecipeRow>
              ))}
            </ul>
          ) : (
            <Text>{t('commonBook.candidatesNoMatch')}</Text>
          )}
        </div>
      )}
    </Modal>
  );
};

export default BaseCandidatesDialog;
