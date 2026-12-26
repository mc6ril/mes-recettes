import type { ReactNode } from 'react';
import Callout from '@/ui/components/atoms/display/Callout';
import Text from '@/ui/components/atoms/text/Text';

const TONES = { error: 'danger', success: 'accent' } as const;

type NoticeProps = { tone: keyof typeof TONES; children: ReactNode };

/** Résultat d'une action, affiché à l'endroit où elle a eu lieu. */
const Notice = ({ tone, children }: NoticeProps) => (
  <Callout tone={TONES[tone]} role={tone === 'error' ? 'alert' : 'status'} className="px-3.5 py-2.5">
    <Text variant="label" tone="inherit">
      {children}
    </Text>
  </Callout>
);

export default Notice;
