import type { TextFileReaderInterface } from '@/core/domain/device/interface';
import { fail, ok } from '@/core/shared/errors';

export const browserTextFileReader: TextFileReaderInterface = {
  read: async (file) => {
    try {
      return ok(await file.text());
    } catch {
      return fail('file-unreadable');
    }
  },
};
