import type { ReactNode, Ref } from 'react';
import { cx } from '@/ui/design-system/cx';
import { torchonStyle } from '@/ui/design-system/torchon';

type TorchonProps = {
  category: string;
  seed: string;
  ref?: Ref<HTMLDivElement>;
  transitionName?: string;
  children?: ReactNode;
  className?: string;
};

/** Visuel d'une recette, à la place d'une photo : un torchon aux couleurs de sa catégorie. */
const Torchon = ({ category, seed, ref, transitionName, children, className }: TorchonProps) => (
  <div
    ref={ref}
    style={{ ...torchonStyle(category, seed), viewTransitionName: transitionName }}
    className={cx('stitched relative overflow-hidden rounded-sm', className)}
  >
    {children}
  </div>
);

export default Torchon;
