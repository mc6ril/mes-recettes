import { FileDown } from 'lucide-react';
import { useState } from 'react';
import { useFormAction } from '@/hooks/useAuth';
import { useContainer } from '@/hooks/useContainer';
import Button from '@/ui/components/atoms/Button';
import Notice from '@/ui/components/molecules/Notice';
import { exportedLabel } from '@/ui/labels/transfer';

const ExportPanel = () => {
  const { recipes } = useContainer();
  const { error, run } = useFormAction();
  const [count, setCount] = useState<number | null>(null);

  const download = () =>
    void run(async () => {
      const exported = recipes.exportFile();
      setCount(exported.ok ? exported.value : null);
      return exported;
    });

  return (
    <>
      <Button icon={FileDown} onClick={download}>
        Exporter les recettes
      </Button>
      {count !== null && <Notice tone="success">{exportedLabel(count)}</Notice>}
      {error && <Notice tone="error">{error}</Notice>}
    </>
  );
};

export default ExportPanel;
