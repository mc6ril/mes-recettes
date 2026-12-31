import type { TextFileReaderInterface } from '@/core/domain/device/interface';
import { fail, ok, type Result } from '@/core/shared/errors';

export class BrowserTextFileReader implements TextFileReaderInterface {
  async read(file: Blob): Promise<Result<string>> {
    try {
      return ok(await file.text());
    } catch {
      return fail('file-unreadable');
    }
  }
}
