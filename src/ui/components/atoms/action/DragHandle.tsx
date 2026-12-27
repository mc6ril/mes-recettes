import { GripVertical } from 'lucide-react';
import type { MouseEvent, PointerEvent } from 'react';
import { cx } from '@/ui/design-system/cx';
import { TEXT_TONES } from '@/ui/design-system/typography';

type DragHandleProps = {
  label: string;
  onPointerDown: (event: PointerEvent<HTMLButtonElement>) => void;
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
};

const DragHandle = ({ label, onPointerDown, onClick }: DragHandleProps) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    onPointerDown={onPointerDown}
    onClick={onClick}
    className={cx(
      'drag-handle flex h-11 w-8 shrink-0 items-center justify-center rounded-md hover:bg-surface-sunken',
      TEXT_TONES.muted,
    )}
  >
    <GripVertical className="size-5" aria-hidden />
  </button>
);

export default DragHandle;
