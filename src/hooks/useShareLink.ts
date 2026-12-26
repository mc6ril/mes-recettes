import { useContainer } from './useContainer';
import { useToast } from './useReport';

export const useShareLink = () => {
  const { links } = useContainer();
  const show = useToast();
  return async (title: string, url: string) => {
    if ((await links.share({ title, url })) === 'copied') {
      show('Lien copié');
    }
  };
};
