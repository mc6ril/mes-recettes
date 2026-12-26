import { Input } from '@/ui/components/atoms/form/fields';
import Text from '@/ui/components/atoms/text/Text';
import { t } from '@/ui/locales/t';

type InvitationLinkProps = { label: string; url: string };

const InvitationLink = ({ label, url }: InvitationLinkProps) => (
  <div className="flex w-full flex-col gap-1.5">
    <Input value={url} onChange={() => {}} label={label} />
    <Text variant="caption">{t('household.invitation.linkHint')}</Text>
  </div>
);

export default InvitationLink;
