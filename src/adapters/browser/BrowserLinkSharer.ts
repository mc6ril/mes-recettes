import type { LinkSharerInterface } from '@/core/domain/device/interface';

export class BrowserLinkSharer implements LinkSharerInterface {
  async share(link: { title: string; url: string }): Promise<'shared' | 'copied' | 'cancelled'> {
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
  }
}
