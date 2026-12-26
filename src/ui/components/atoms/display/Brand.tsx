import { t } from '@/ui/locales/t';

const Brand = () => (
  <span className="inline-flex items-center gap-2.5 font-display text-xl font-extrabold tracking-tight text-ink">
    <img src="/favicon.svg" alt="" className="size-8 rotate-6" />
    {t('app.name')}
  </span>
);

export default Brand;
