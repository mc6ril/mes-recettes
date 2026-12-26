import type { ComponentProps, ReactNode } from 'react';
import Button from '@/ui/components/atoms/action/Button';
import Text from '@/ui/components/atoms/text/Text';

type IconActionProps = Omit<ComponentProps<typeof Button>, 'children' | 'label' | 'nativeTooltip'> & {
  label: string;
  caption: string;
  badge?: ReactNode;
};

/** Bouton réduit à son icône : expliqué au survol, ou par un mot dessous si l'écran est tactile. */
const IconAction = ({ label, caption, badge, ...button }: IconActionProps) => (
  <div className="group relative flex flex-col items-center gap-1">
    <Button {...button} label={label} nativeTooltip={false} />
    {badge && <div className="pointer-events-none absolute -top-2 -right-2">{badge}</div>}
    <div aria-hidden className="[@media(hover:hover)]:hidden">
      <Text variant="caption">{caption}</Text>
    </div>
    <div
      aria-hidden
      className="absolute right-0 bottom-full z-20 hidden pb-2 group-has-focus-visible:block group-hover:block [@media(hover:none)]:hidden!"
    >
      <div className="rounded-md border bg-surface px-2.5 py-1.5 whitespace-nowrap shadow-float">
        <Text variant="caption" tone="ink">
          {label}
        </Text>
      </div>
    </div>
  </div>
);

export default IconAction;
