import type { FileDownloadInterface } from '@/core/shared/ports';

export const browserFileDownload: FileDownloadInterface = {
  save: ({ name, content }) => {
    const url = URL.createObjectURL(new Blob([content], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
    // Safari lit le fichier après le clic : on ne libère pas l'adresse tout de suite.
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  },
};
