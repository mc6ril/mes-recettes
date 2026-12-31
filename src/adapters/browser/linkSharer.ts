import type { LinkSharerInterface } from '@/core/domain/device/interface';

export const browserLinkSharer: LinkSharerInterface = {
  share: async (link) => {
    if (navigator.canShare?.(link)) {
      try {
        await navigator.share(link);
        return 'shared';
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return 'cancelled';
        }
      }
    }
    try {
      await navigator.clipboard.writeText(link.url);
      return 'copied';
    } catch {
      return 'cancelled';
    }
  },
};
