import type { AppError } from '@/core/shared/errors';
import { t } from '@/ui/locales/t';

export const errorMessage = ({ code }: AppError): string => t(`errors.${code}`);
