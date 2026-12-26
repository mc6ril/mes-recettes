import { useBaseAdoption } from '@/hooks/base/useBaseAdoption';
import Button from '@/ui/components/atoms/action/Button';
import Notice from '@/ui/components/molecules/feedback/Notice';
import { t } from '@/ui/locales/t';

import Panel from './Panel';

const BaseAdoptionPanel = () => {
  const { count, adopted, pending, error, adopt } = useBaseAdoption();
  return count === 0 && adopted === null ? null : (
    <Panel title={t('household.adoption.title')} text={t('household.adoption.text')}>
      {count > 0 && (
        <Button variant="primary" onClick={adopt} loading={pending}>
          {t('household.adoption.submit', { count })}
        </Button>
      )}
      {adopted !== null && !pending && (
        <Notice tone="success">{t('household.adoption.done', { count: adopted })}</Notice>
      )}
      {error && <Notice tone="error">{error}</Notice>}
    </Panel>
  );
};

export default BaseAdoptionPanel;
