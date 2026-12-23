import type { ReactNode } from 'react';
import { cx } from '@/ui/design-system/cx';

const TONES = { error: 'bg-danger-soft text-danger', success: 'bg-accent-soft text-accent' };

type NoticeProps = { tone: keyof typeof TONES; children: ReactNode };

const Notice = ({ tone, children }: NoticeProps) => (
  <p
    role={tone === 'error' ? 'alert' : 'status'}
    className={cx('rounded-md px-3.5 py-2.5 font-medium', TONES[tone])}
  >
    {children}
  </p>
);

export default Notice;
