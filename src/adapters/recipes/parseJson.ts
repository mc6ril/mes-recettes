import { fail, ok, type Result } from '@/core/shared/errors';

export const parseJson = (text: string): Result<unknown> => {
  try {
    return ok(JSON.parse(text));
  } catch {
    return fail('import-not-json');
  }
};
