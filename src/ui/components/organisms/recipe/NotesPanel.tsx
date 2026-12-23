import { HeartPulse, Lightbulb, StickyNote } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { noteCount, type Recipe } from '@/core/recettes/model';
import { useContainer } from '@/hooks/useContainer';
import { useReport } from '@/hooks/useReport';
import Button from '@/ui/components/atoms/Button';
import { Textarea } from '@/ui/components/atoms/fields';
import Field from '@/ui/components/molecules/Field';
import Modal from '@/ui/components/molecules/Modal';
import { cx } from '@/ui/design-system/cx';

type NoteGroupProps = { icon: ReactNode; title: string; notes: string[] };

const NoteGroup = ({ icon, title, notes }: NoteGroupProps) =>
  notes.length === 0 ? null : (
    <section className="flex flex-col gap-2 rounded-md border border-note-line bg-note-soft p-4">
      <h3 className="flex items-center gap-2 font-semibold text-note">
        {icon}
        {title}
      </h3>
      <ul className="flex flex-col gap-1.5 text-ink">
        {notes.map((note, index) => (
          <li key={index}>{note}</li>
        ))}
      </ul>
    </section>
  );

type NotesModalProps = { recipe: Recipe; onClose: () => void };

const NotesModal = ({ recipe, onClose }: NotesModalProps) => {
  const { recipes } = useContainer();
  const report = useReport();
  const [draft, setDraft] = useState(recipe.freeNote);

  const save = () => {
    const message = draft.trim() ? 'Note enregistrée' : 'Note supprimée';
    if (report(recipes.setFreeNote(recipe.id, draft), message)) {
      onClose();
    }
  };

  return (
    <Modal
      open
      title="Notes"
      onClose={onClose}
      footer={
        <Button variant="primary" onClick={save} disabled={draft.trim() === recipe.freeNote}>
          Enregistrer la note
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <Field label="Votre note" hint="Visible par tout le foyer.">
          <Textarea
            value={draft}
            onChange={setDraft}
            placeholder="Moins de sucre la prochaine fois, doubler la sauce…"
          />
        </Field>
        <NoteGroup
          icon={<Lightbulb className="size-5" aria-hidden />}
          title="Idées d’ajout"
          notes={recipe.suggestions}
        />
        <NoteGroup
          icon={<StickyNote className="size-5" aria-hidden />}
          title="Sur la fiche"
          notes={recipe.notes}
        />
        <NoteGroup
          icon={<HeartPulse className="size-5" aria-hidden />}
          title="Santé"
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
      <Button
        icon={StickyNote}
        onClick={() => setOpen(true)}
        label={count > 0 ? `Notes (${count})` : 'Ajouter une note'}
        className={cx(count > 0 && 'bg-note-soft text-note ring-note-line hover:bg-note-soft')}
      >
        Notes
        {count > 0 && (
          <span className="flex size-6 items-center justify-center rounded-full bg-note text-caption font-semibold text-inverse">
            {count}
          </span>
        )}
      </Button>
      {open && <NotesModal recipe={recipe} onClose={() => setOpen(false)} />}
    </>
  );
};

export default NotesButton;
