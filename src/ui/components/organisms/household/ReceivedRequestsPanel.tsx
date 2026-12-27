import { useContainer } from '@/hooks/app/useContainer';
import { useToast } from '@/hooks/app/useReport';
import { useFormAction } from '@/hooks/auth/useAuth';
import { useFriendRequests } from '@/hooks/household/useFriendRequests';
import Button from '@/ui/components/atoms/action/Button';
import Text from '@/ui/components/atoms/text/Text';
import Notice from '@/ui/components/molecules/feedback/Notice';
import { t } from '@/ui/locales/t';
import Panel from './Panel';

const ReceivedRequestsPanel = () => {
  const { friends } = useContainer();
  const { received } = useFriendRequests();
  const { pending, error, run } = useFormAction();
  const show = useToast();

  const accept = async (token: string) => {
    if (await run(() => friends.accept(token))) {
      show(t('household.invitation.befriended'));
    }
  };

  return received.length === 0 && !error ? null : (
    <Panel title={t('household.requests.title')} text={t('household.friends.terms')}>
      <ul className="w-full">
        {received.map(({ token, householdName: name }) => (
          <li key={token} className="flex flex-wrap items-center justify-between gap-3 border-b py-3">
            <Text as="span" variant="label" className="wrap-anywhere">
              {t('household.requests.from', { name })}
            </Text>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="primary"
                onClick={() => void accept(token)}
                disabled={pending}
                label={t('household.requests.acceptOne', { name })}
              >
                {t('household.requests.accept')}
              </Button>
              <Button
                onClick={() => void run(() => friends.decline(token))}
                disabled={pending}
                label={t('household.requests.declineOne', { name })}
              >
                {t('household.requests.decline')}
              </Button>
            </div>
          </li>
        ))}
      </ul>
      {error && <Notice tone="error">{error}</Notice>}
    </Panel>
  );
};

export default ReceivedRequestsPanel;
