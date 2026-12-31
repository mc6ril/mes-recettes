import type { Recipe } from '@/core/domain/recipe/model';
import { ShareableRecipes } from '@/core/domain/sharing/ShareableRecipes';
import { useContainer } from '@/hooks/app/useContainer';
import { useKitchen } from '@/hooks/app/useKitchen';
import { useToast } from '@/hooks/app/useReport';
import { useFormAction } from '@/hooks/auth/useAuth';
import { useShareLink } from '@/hooks/household/useShareLink';
import { t } from '@/ui/locales/t';
import { linkTo, paths } from '@/ui/routing/paths';

export const usePublicLink = ({ id, title }: Recipe, onDone: () => void) => {
  const { publicSharing } = useContainer();
  const kitchen = useKitchen();
  const show = useToast();
  const shareLink = useShareLink();
  const sending = useFormAction();
  const stopping = useFormAction();
  const link = kitchen.links.find(({ recipeId }) => recipeId === id);
  const shareable = new ShareableRecipes(kitchen).find(id) !== null;

  const send = () =>
    sending.run(async () => {
      const token = await publicSharing.share(id);
      if (token.ok && (await shareLink(title, linkTo(paths.shared(token.value))))) {
        onDone();
      }
      return token;
    });

  const stop = async () => {
    if (await stopping.run(() => publicSharing.stop(id))) {
      show(t('publicLink.stopped'));
      onDone();
    }
  };

  return {
    available: shareable || link !== undefined,
    url: link ? linkTo(paths.shared(link.token)) : null,
    shareable,
    sending: sending.pending,
    stopping: stopping.pending,
    error: sending.error ?? stopping.error,
    send,
    stop,
  };
};
