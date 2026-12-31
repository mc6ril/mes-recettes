import { HeartPulse, Lightbulb, StickyNote } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { noteCount, type Recipe } from '@/core/domain/recipe/model';
import { useContainer } from '@/hooks/app/useContainer';
import { useReport } from '@/hooks/app/useReport';
import Button from '@/ui/components/atoms/action/Button';
import { CountBadge } from '@/ui/components/atoms/display/Badge';
import Callout from '@/ui/components/atoms/display/Callout';
import { Textarea } from '@/ui/components/atoms/form/fields';
import Text from '@/ui/components/atoms/text/Text';
import Title from '@/ui/components/atoms/text/Title';
import IconAction from '@/ui/components/molecules/action/IconAction';
import Modal from '@/ui/components/molecules/dialog/Modal';
import Field from '@/ui/components/molecules/form/Field';
import { t } from '@/ui/locales/t';

type NoteGroupProps = { icon: ReactNode; title: string; notes: string[] };

const NoteGroup = ({ icon, title, notes }: NoteGroupProps) =>
  notes.length === 0 ? null : (
    <Callout as="section" tone="note" className="flex flex-col gap-2 p-4">
      <Title level={3} size="group" tone="inherit" className="flex items-center gap-2">
        {icon}
        {title}
      </Title>
      <ul className="flex flex-col gap-1.5">
        {notes.map((note, index) => (
          <li key={index}>
            <Text tone="ink">{note}</Text>
          </li>
        ))}
      </ul>
    </Callout>
  );

type NotesModalProps = { recipe: Recipe; onClose: () => void };

const NotesModal = ({ recipe, onClose }: NotesModalProps) => {
  const { recipes } = useContainer();
  const report = useReport();
  const [draft, setDraft] = useState(recipe.freeNote);

  const save = () => {
    const message = draft.trim() ? t('notes.saved') : t('notes.deleted');
    if (report(recipes.setFreeNote(recipe.id, draft), message)) {
      onClose();
    }
  };

  return (
    <Modal
      open
      title={t('notes.title')}
      onClose={onClose}
      footer={
        <Button variant="primary" onClick={save} disabled={draft.trim() === recipe.freeNote}>
          {t('notes.save')}
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <Field label={t('notes.yours')} hint={t('notes.visibility')}>
          <Textarea value={draft} onChange={setDraft} placeholder={t('notes.placeholder')} />
        </Field>
        <NoteGroup
          icon={<Lightbulb className="size-5" aria-hidden />}
          title={t('notes.ideas')}
          notes={recipe.suggestions}
        />
        <NoteGroup
          icon={<StickyNote className="size-5" aria-hidden />}
          title={t('notes.recipe')}
          notes={recipe.notes}
        />
        <NoteGroup
          icon={<HeartPulse className="size-5" aria-hidden />}
          title={t('notes.health')}
          notes={recipe.healthNotes}
        />
      </div>
    </Modal>
  );
};

/** Bouton « Notes » d'une fiche : moutarde quand il y a quelque chose à lire. */
const NotesButton = ({ recipe }: { recipe: Recipe }) => {
  const [open, setOpen] = useState(false);
  const count = noteCount(recipe);
  return (
    <>
      <IconAction
        icon={StickyNote}
        label={count > 0 ? t('notes.count', { count }) : t('notes.add')}
        caption={t('notes.title')}
        variant={count > 0 ? 'note' : 'secondary'}
        badge={<CountBadge count={count} tone="noteSolid" />}
        onClick={() => setOpen(true)}
      />
      {open && <NotesModal recipe={recipe} onClose={() => setOpen(false)} />}
    </>
  );
};

export default NotesButton;
