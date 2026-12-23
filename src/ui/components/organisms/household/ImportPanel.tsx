import { FileUp } from 'lucide-react';
import { motion } from 'motion/react';
import { type ChangeEvent, useRef, useState } from 'react';
import { useImport } from '@/hooks/useImport';
import Button from '@/ui/components/atoms/Button';
import Checkbox from '@/ui/components/atoms/Checkbox';
import Text from '@/ui/components/atoms/Text';
import Notice from '@/ui/components/molecules/Notice';
import { importedLabel } from '@/ui/labels/transfer';

type ImportPanelProps = { replaceable?: boolean };

/** Import d'un fichier, avec avancement ; `replaceable` quand le carnet contient déjà des recettes. */
const ImportPanel = ({ replaceable = false }: ImportPanelProps) => {
  const [replace, setReplace] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const { pending, error, progress, report, importFile } = useImport();

  const onFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) {
      importFile(file, replace);
      setReplace(false);
    }
  };

  return (
    <div className="flex w-full flex-col items-start gap-3">
      <input
        ref={input}
        type="file"
        accept="application/json,.json"
        onChange={onFile}
        className="sr-only"
        tabIndex={-1}
        aria-label="Fichier de recettes"
      />
      {replaceable && (
        <div className="flex flex-col gap-1">
          <Checkbox
            label="Mettre à jour les recettes déjà présentes"
            checked={replace}
            onChange={setReplace}
          />
          {replace && (
            <Text variant="muted">
              Une sauvegarde de l’app remplace toute la recette, vos notes comprises. Le fichier des fiches
              Word ne corrige que les titres.
            </Text>
          )}
        </div>
      )}
      <Button variant="primary" icon={FileUp} onClick={() => input.current?.click()} loading={pending}>
        Importer un fichier
      </Button>
      {pending && progress && (
        <div className="w-full max-w-sm">
          <div className="h-2 overflow-hidden rounded-full bg-surface-sunken">
            <motion.div
              className="h-full origin-left bg-accent"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: progress.done / progress.total }}
            />
          </div>
          <Text variant="caption">
            {progress.done} recettes sur {progress.total}
          </Text>
        </div>
      )}
      {report && <Notice tone="success">{importedLabel(report)}</Notice>}
      {error && <Notice tone="error">{error}</Notice>}
    </div>
  );
};

export default ImportPanel;
