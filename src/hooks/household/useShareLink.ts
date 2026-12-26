import { useContainer } from '@/hooks/app/useContainer';
import { useToast } from '@/hooks/app/useReport';

export const useShareLink = () => {
  const { links } = useContainer();
  const show = useToast();
  return async (title: string, url: string) => {
    if ((await links.share({ title, url })) === 'copied') {
      show('Lien copié');
    }
  };
};
