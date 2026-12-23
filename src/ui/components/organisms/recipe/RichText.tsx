import { cx } from '@/ui/design-system/cx';

type RichTextProps = { text: string; className?: string };

/** Texte d'une étape : seul le **gras** des fiches est interprété, le reste est affiché tel quel. */
const RichText = ({ text, className }: RichTextProps) => (
  <p className={cx('whitespace-pre-line', className)}>
    {text.split(/\*\*(.+?)\*\*/g).map((part, index) =>
      index % 2 === 1 ? (
        <strong key={index} className="font-semibold text-ink">
          {part}
        </strong>
      ) : (
        part
      ),
    )}
  </p>
);

export default RichText;
