import { useBaseAdoption } from '@/hooks/base/useBaseAdoption';
import Button from '@/ui/components/atoms/action/Button';
import Notice from '@/ui/components/molecules/feedback/Notice';
import { adoptedLabel, adoptLabel } from '@/ui/labels/transfer';
import Panel from './Panel';

const BaseAdoptionPanel = () => {
  const { count, adopted, pending, error, adopt } = useBaseAdoption();
  return count === 0 && adopted === null ? null : (
    <Panel
      title="Suivre la base commune"
      text="Certaines de vos recettes sont identiques à la base. En la suivant, elles recevront ses corrections. Vos notes et vos dates de cuisson restent."
    >
      {count > 0 && (
        <Button variant="primary" onClick={adopt} loading={pending}>
          {adoptLabel(count)}
        </Button>
      )}
      {adopted !== null && !pending && <Notice tone="success">{adoptedLabel(adopted)}</Notice>}
      {error && <Notice tone="error">{error}</Notice>}
    </Panel>
  );
};

export default BaseAdoptionPanel;
