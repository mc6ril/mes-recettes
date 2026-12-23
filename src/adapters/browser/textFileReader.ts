import { fail, ok } from '@/core/shared/errors';
import type { TextFileReaderInterface } from '@/core/shared/ports';

export const browserTextFileReader: TextFileReaderInterface = {
  read: async (file) => {
    try {
      return ok(await file.text());
    } catch {
      return fail('file-unreadable');
    }
  },
};
