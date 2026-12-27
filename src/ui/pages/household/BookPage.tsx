import { useKitchen } from '@/hooks/app/useKitchen';
import TextLink from '@/ui/components/atoms/link/TextLink';
import Text from '@/ui/components/atoms/text/Text';
import BaseAdoptionPanel from '@/ui/components/organisms/household/BaseAdoptionPanel';
import ExportPanel from '@/ui/components/organisms/household/ExportPanel';
import HiddenRecipesPanel from '@/ui/components/organisms/household/HiddenRecipesPanel';
import ImportPanel from '@/ui/components/organisms/household/ImportPanel';
import Panel from '@/ui/components/organisms/household/Panel';
import { t } from '@/ui/locales/t';
import { paths } from '@/ui/routing/paths';

const BookPage = () => {
  const { admin } = useKitchen();
  return (
    <>
      <BaseAdoptionPanel />
      <HiddenRecipesPanel />
      {admin && (
        <Panel title={t('commonBook.title')} text={t('commonBook.text')}>
          <TextLink to={paths.base}>{t('commonBook.manage')}</TextLink>
        </Panel>
      )}
      <Panel title={t('household.backup.title')} text={t('household.backup.text')}>
        <ExportPanel />
        <Text>{t('household.import.text')}</Text>
        <ImportPanel replaceable />
      </Panel>
    </>
  );
};

export default BookPage;
