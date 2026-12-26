import TextLink from '@/ui/components/atoms/link/TextLink';
import Phrase from '@/ui/components/atoms/text/Phrase';
import Text from '@/ui/components/atoms/text/Text';
import { CIQUAL } from '@/ui/labels/nutrition';
import { t } from '@/ui/locales/t';

const CiqualSource = () => (
  <Text variant="caption">
    <Phrase
      text={t('nutrition.ciqualSource')}
      tags={{
        table: (content) => <TextLink href={CIQUAL.dataset}>{content}</TextLink>,
        licence: (content) => <TextLink href={CIQUAL.licence}>{content}</TextLink>,
      }}
    />
  </Text>
);

export default CiqualSource;
