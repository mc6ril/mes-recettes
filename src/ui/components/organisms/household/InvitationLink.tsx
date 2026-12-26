import { Input } from '@/ui/components/atoms/form/fields';
import Text from '@/ui/components/atoms/text/Text';

type InvitationLinkProps = { label: string; url: string };

const InvitationLink = ({ label, url }: InvitationLinkProps) => (
  <div className="flex w-full flex-col gap-1.5">
    <Input value={url} onChange={() => {}} label={label} />
    <Text variant="caption">Ce lien sert une seule fois et reste valable sept jours.</Text>
  </div>
);

export default InvitationLink;
