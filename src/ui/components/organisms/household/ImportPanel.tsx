import { FileUp } from 'lucide-react';
import { motion } from 'motion/react';
import { type ChangeEvent, useRef, useState } from 'react';
import { type ImportTarget, useImport } from '@/hooks/household/useImport';
import Button from '@/ui/components/atoms/action/Button';
import Checkbox from '@/ui/components/atoms/form/Checkbox';
import Text from '@/ui/components/atoms/text/Text';
import Notice from '@/ui/components/molecules/feedback/Notice';
import { importedLabel } from '@/ui/labels/transfer';
import { type TextKey, t } from '@/ui/locales/t';

type ImportPanelProps = { replaceable?: boolean; target?: ImportTarget };

const FILE_LABELS: Record<ImportTarget, TextKey> = {
  household: 'household.import.file',
  base: 'commonBook.file',
};

const BUTTON_LABELS: Record<ImportTarget, TextKey> = {
  household: 'household.import.submit',
  base: 'commonBook.importFile',
};

/** Import d'un fichier, avec avancement ; `replaceable` quand le carnet contient déjà des recettes. */
const ImportPanel = ({ replaceable = false, target = 'household' }: ImportPanelProps) => {
  const [replace, setReplace] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const { pending, error, progress, report, importFile } = useImport(target);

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
        aria-label={t(FILE_LABELS[target])}
      />
      {replaceable && (
        <div className="flex flex-col gap-1">
          <Checkbox label={t('household.import.replace')} checked={replace} onChange={setReplace} />
          {replace && <Text variant="muted">{t('household.import.replaceWarning')}</Text>}
        </div>
      )}
      <Button variant="primary" icon={FileUp} onClick={() => input.current?.click()} loading={pending}>
        {t(BUTTON_LABELS[target])}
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
          <Text variant="caption">{t('household.import.progress', progress)}</Text>
        </div>
      )}
      {report && <Notice tone="success">{importedLabel(report)}</Notice>}
      {error && <Notice tone="error">{error}</Notice>}
    </div>
  );
};

export default ImportPanel;
