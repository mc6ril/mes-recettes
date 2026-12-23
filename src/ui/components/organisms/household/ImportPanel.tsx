import { FileUp } from 'lucide-react';
import { motion } from 'motion/react';
import { type ChangeEvent, useRef } from 'react';
import { useImport } from '@/hooks/useImport';
import Button from '@/ui/components/atoms/Button';
import Text from '@/ui/components/atoms/Text';
import Notice from '@/ui/components/molecules/Notice';

/** Import de recettes.json, avec avancement ; utilisable seul ou dans la page du foyer. */
const ImportPanel = () => {
  const input = useRef<HTMLInputElement>(null);
  const { pending, error, progress, report, importFile } = useImport();

  const onFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) {
      importFile(file);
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
      {report && (
        <Notice tone="success">
          {report.added} recettes importées
          {report.skipped > 0 && `, ${report.skipped} déjà présentes et laissées telles quelles`}.
        </Notice>
      )}
      {error && <Notice tone="error">{error}</Notice>}
    </div>
  );
};

export default ImportPanel;
