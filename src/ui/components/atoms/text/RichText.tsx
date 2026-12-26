import Text from '@/ui/components/atoms/text/Text';

type RichTextProps = { text: string; variant?: 'reading' | 'cooking'; className?: string };

/** Texte d'une étape : seul le **gras** des fiches est interprété, le reste est affiché tel quel. */
const RichText = ({ text, variant = 'reading', className = 'whitespace-pre-line' }: RichTextProps) => (
  <Text variant={variant} className={className}>
    {text.split(/\*\*(.+?)\*\*/g).map((part, index) =>
      index % 2 === 1 ? (
        <Text key={index} as="strong" variant="strong">
          {part}
        </Text>
      ) : (
        part
      ),
    )}
  </Text>
);

export default RichText;
