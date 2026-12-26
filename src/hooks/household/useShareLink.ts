import { useContainer } from '@/hooks/app/useContainer';
import { useToast } from '@/hooks/app/useReport';
import { t } from '@/ui/locales/t';

export const useShareLink = () => {
  const { links } = useContainer();
  const show = useToast();
  return async (title: string, url: string) => {
    if ((await links.share({ title, url })) === 'copied') {
      show(t('common.linkCopied'));
    }
  };
};
