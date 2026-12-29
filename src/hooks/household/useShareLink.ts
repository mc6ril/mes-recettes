import { useContainer } from '@/hooks/app/useContainer';
import { useToast } from '@/hooks/app/useReport';
import { t } from '@/ui/locales/t';

export const useShareLink = () => {
  const { links } = useContainer();
  const show = useToast();
  return async (title: string, url: string): Promise<boolean> => {
    const outcome = await links.share({ title, url });
    if (outcome === 'copied') {
      show(t('common.linkCopied'));
    }
    return outcome !== 'cancelled';
  };
};
