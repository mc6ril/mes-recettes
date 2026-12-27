import { Link2, Send } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { useContainer } from '@/hooks/app/useContainer';
import { useFormAction } from '@/hooks/auth/useAuth';
import { useFriendLink } from '@/hooks/household/useFriendLink';
import { useFriendRequests } from '@/hooks/household/useFriendRequests';
import Button from '@/ui/components/atoms/action/Button';
import { Input } from '@/ui/components/atoms/form/fields';
import Text from '@/ui/components/atoms/text/Text';
import Notice from '@/ui/components/molecules/feedback/Notice';
import Field from '@/ui/components/molecules/form/Field';
import { t } from '@/ui/locales/t';
import InvitationLink from './InvitationLink';
import Panel from './Panel';

const FriendInvitePanel = () => {
  const { friends } = useContainer();
  const { sent } = useFriendRequests();
  const request = useFormAction();
  const cancellation = useFormAction();
  const link = useFriendLink();
  const [email, setEmail] = useState('');
  const [asked, setAsked] = useState(false);

  const change = (value: string) => {
    setEmail(value);
    setAsked(false);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (await request.run(() => friends.request(email))) {
      setEmail('');
      setAsked(true);
    }
  };

  return (
    <Panel title={t('household.friends.inviteTitle')} text={t('household.friends.terms')}>
      <form
        className="flex w-full max-w-md flex-col gap-3"
        onSubmit={(event) => void submit(event)}
        aria-label={t('household.friends.inviteTitle')}
        noValidate
      >
        <Field label={t('household.requests.email')} hint={t('household.requests.emailHint')}>
          <Input
            type="email"
            value={email}
            onChange={change}
            autoComplete="off"
            enterKeyHint="done"
            placeholder={t('auth.emailPlaceholder')}
          />
        </Field>
        {request.error && <Notice tone="error">{request.error}</Notice>}
        {asked && <Notice tone="success">{t('household.requests.sent')}</Notice>}
        <Button type="submit" variant="primary" icon={Send} loading={request.pending} className="self-start">
          {t('household.requests.send')}
        </Button>
      </form>
      {sent.length > 0 && (
        <ul className="w-full" aria-label={t('household.requests.sentList')}>
          {sent.map(({ token, email: address, expired }) => (
            <li key={token} className="flex min-h-12 items-center justify-between gap-3 border-b py-2">
              <div className="flex min-w-0 flex-col wrap-anywhere">
                <Text as="span" variant="label">
                  {address}
                </Text>
                <Text as="span" variant="caption">
                  {expired ? t('household.requests.expired') : t('household.requests.waiting')}
                </Text>
              </div>
              <Button
                variant="ghost"
                onClick={() => void cancellation.run(() => friends.cancel(token))}
                disabled={cancellation.pending}
                label={t('household.requests.cancelOne', { email: address })}
              >
                {t('common.cancel')}
              </Button>
            </li>
          ))}
        </ul>
      )}
      {cancellation.error && <Notice tone="error">{cancellation.error}</Notice>}
      <Text>{t('household.friends.linkText')}</Text>
      <Button icon={Link2} onClick={() => void link.create()} loading={link.pending}>
        {t('household.friends.createLink')}
      </Button>
      {link.url && <InvitationLink label={t('household.friends.link')} url={link.url} />}
      {link.error && <Notice tone="error">{link.error}</Notice>}
    </Panel>
  );
};

export default FriendInvitePanel;
