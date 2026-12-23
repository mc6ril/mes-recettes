import { swatchStyle } from '@/ui/design-system/torchon';

/** Échantillon rond aux couleurs d'une catégorie. */
const Swatch = ({ category }: { category: string }) => (
  <span aria-hidden style={swatchStyle(category)} className="size-7 rounded-full ring-1 ring-black/10" />
);

export default Swatch;
