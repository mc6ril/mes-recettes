import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useBaseCandidates } from '@/hooks/base/useBaseShelf';
import Button from '@/ui/components/atoms/action/Button';
import { SearchInput } from '@/ui/components/atoms/form/fields';
import Text from '@/ui/components/atoms/text/Text';
import Modal from '@/ui/components/molecules/dialog/Modal';
import BaseRecipeRow from './BaseRecipeRow';

type BaseCandidatesDialogProps = { open: boolean; onClose: () => void };

const BaseCandidatesDialog = ({ open, onClose }: BaseCandidatesDialogProps) => {
  const [text, setText] = useState('');
  const { total, visible, add } = useBaseCandidates(text);
  return (
    <Modal open={open} title="Ajouter à la base commune" onClose={onClose}>
      {total === 0 ? (
        <Text>Toutes les recettes de votre foyer sont déjà dans la base.</Text>
      ) : (
        <div className="flex flex-col gap-4">
          <Text variant="muted">
            La recette sera visible par tous les foyers, sans votre variante, vos notes ni vos dates de
            cuisson.
          </Text>
          <SearchInput value={text} onChange={setText} label="Chercher dans votre foyer" />
          {visible.length > 0 ? (
            <ul className="border-t">
              {visible.map(({ id, title, category }) => (
                <BaseRecipeRow key={id} title={title} category={category}>
                  <Button variant="ghost" icon={Plus} label={`Ajouter ${title}`} onClick={() => void add(id)}>
                    Ajouter
                  </Button>
                </BaseRecipeRow>
              ))}
            </ul>
          ) : (
            <Text>Aucune recette ne correspond.</Text>
          )}
        </div>
      )}
    </Modal>
  );
};

export default BaseCandidatesDialog;
