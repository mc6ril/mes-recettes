import TextLink from '@/ui/components/atoms/link/TextLink';
import Text from '@/ui/components/atoms/text/Text';
import { CIQUAL } from '@/ui/labels/nutrition';

const CiqualSource = () => (
  <Text variant="caption">
    Source : Anses, <TextLink href={CIQUAL.dataset}>table Ciqual 2025</TextLink>, licence{' '}
    <TextLink href={CIQUAL.licence}>CC BY 4.0</TextLink>. Valeurs arrondies.
  </Text>
);

export default CiqualSource;
