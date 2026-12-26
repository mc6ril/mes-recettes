import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { useSyncErrors } from '@/hooks/app/useSync';
import Brand from '@/ui/components/atoms/display/Brand';
import Navigation from '@/ui/components/organisms/layout/Navigation';
import SyncBanner from '@/ui/components/organisms/layout/SyncBanner';
import { t } from '@/ui/locales/t';
import { paths } from '@/ui/routing/paths';

const AppShell = ({ children }: { children: ReactNode }) => {
  useSyncErrors();
  return (
    <>
      <SyncBanner />
      <header className="z-30 bg-page/95 md:sticky md:top-0">
        <div className="page-width flex h-16 items-center justify-between">
          <Link to={paths.recipes} aria-label={t('app.homeLink')}>
            <Brand />
          </Link>
          <Navigation placement="top" />
        </div>
      </header>
      <main className="page-width pt-3 pb-28 md:pt-8 md:pb-16">{children}</main>
      <Navigation placement="bottom" />
    </>
  );
};

export default AppShell;
