import { FileDown } from 'lucide-react';
import { useState } from 'react';
import { useContainer } from '@/hooks/app/useContainer';
import { useFormAction } from '@/hooks/auth/useAuth';
import Button from '@/ui/components/atoms/action/Button';
import Notice from '@/ui/components/molecules/feedback/Notice';
import { t } from '@/ui/locales/t';

const ExportPanel = () => {
  const { recipeTransfer } = useContainer();
  const { error, run } = useFormAction();
  const [count, setCount] = useState<number | null>(null);

  const download = () =>
    void run(async () => {
      const exported = recipeTransfer.exportFile();
      setCount(exported.ok ? exported.value : null);
      return exported;
    });

  return (
    <>
      <Button icon={FileDown} onClick={download}>
        {t('household.backup.download')}
      </Button>
      {count !== null && <Notice tone="success">{t('household.backup.done', { count })}</Notice>}
      {error && <Notice tone="error">{error}</Notice>}
    </>
  );
};

export default ExportPanel;
