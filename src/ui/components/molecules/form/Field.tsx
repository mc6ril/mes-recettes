import type { ReactNode } from 'react';
import Text from '@/ui/components/atoms/text/Text';
import { cx } from '@/ui/design-system/cx';

type FieldProps = { label: string; children: ReactNode; hint?: string; className?: string };

/** L'aide reste hors de l'étiquette : elle ne fait pas partie du nom du champ. */
const Field = ({ label, children, hint, className }: FieldProps) => (
  <div className={cx('flex flex-col gap-1.5', className)}>
    {/* biome-ignore lint/a11y/noLabelWithoutControl: le champ est passé en enfant (children). */}
    <label className="flex flex-col gap-1.5">
      <Text as="span" variant="label">
        {label}
      </Text>
      {children}
    </label>
    {hint && <Text variant="caption">{hint}</Text>}
  </div>
);

export default Field;
