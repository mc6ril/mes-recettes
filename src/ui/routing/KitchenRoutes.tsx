import { lazy, Suspense } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router';
import { useContainer } from '@/hooks/app/useContainer';
import { useKitchen } from '@/hooks/app/useKitchen';
import Button from '@/ui/components/atoms/action/Button';
import PageLoader from '@/ui/components/atoms/loading/PageLoader';
import StartLoader from '@/ui/components/atoms/loading/StartLoader';
import EmptyState from '@/ui/components/molecules/feedback/EmptyState';
import AppShell from '@/ui/components/templates/AppShell';
import { errorMessage } from '@/ui/errorMessages';
import { t } from '@/ui/locales/t';
import CreateHouseholdPage from '@/ui/pages/household/CreateHouseholdPage';
import JoinPage from '@/ui/pages/household/JoinPage';
import RecipePage from '@/ui/pages/recipe/RecipePage';
import RecipesPage from '@/ui/pages/recipes/RecipesPage';
import RecipesSection from '@/ui/pages/recipes/RecipesSection';
import ShoppingPage from '@/ui/pages/shopping/ShoppingPage';
import { paths } from './paths';

const BasePage = lazy(() => import('@/ui/pages/base/BasePage'));
const BaseRecipePage = lazy(() => import('@/ui/pages/base/BaseRecipePage'));
const BookPage = lazy(() => import('@/ui/pages/household/BookPage'));
const CookPage = lazy(() => import('@/ui/pages/cooking/CookPage'));
const FriendInvitationPage = lazy(() => import('@/ui/pages/household/FriendInvitationPage'));
const FriendsPage = lazy(() => import('@/ui/pages/household/FriendsPage'));
const HouseholdPage = lazy(() => import('@/ui/pages/household/HouseholdPage'));
const IngredientsPage = lazy(() => import('@/ui/pages/ingredients/IngredientsPage'));
const MembersPanel = lazy(() => import('@/ui/components/organisms/household/MembersPanel'));
const RecipeFormPage = lazy(() => import('@/ui/pages/recipe/RecipeFormPage'));
const SettingsPage = lazy(() => import('@/ui/pages/household/SettingsPage'));

const SharedRecipePage = lazy(() => import('@/ui/pages/recipe/SharedRecipePage'));
const WeekPage = lazy(() => import('@/ui/pages/week/WeekPage'));

const Shell = () => (
  <AppShell>
    <Suspense fallback={<PageLoader />}>
      <Outlet />
    </Suspense>
  </AppShell>
);

/** Selon l'état du foyer : chargement, erreur, création, ou l'application. */
const Home = () => {
  const { status, error } = useKitchen();
  if (status === 'error') {
    return (
      <main className="page-width">
        <EmptyState
          title={t('app.openFailed')}
          text={error ? errorMessage(error) : ''}
          action={<Button onClick={() => window.location.reload()}>{t('app.retry')}</Button>}
        />
      </main>
    );
  }
  if (status === 'loading') {
    return <StartLoader />;
  }
  return status === 'no-household' ? <CreateHouseholdPage /> : <Outlet />;
};

const AdminOnly = () => {
  const { admin } = useKitchen();
  if (admin === null) {
    return <PageLoader />;
  }
  return admin ? <Outlet /> : <Navigate to={paths.household} replace />;
};

const usePendingPath = (): string | null => {
  const { pendingInvitation, pendingFriendInvitation, pendingSharedRecipe } = useContainer();
  const token = pendingInvitation.pending();
  if (token) {
    return paths.join(token);
  }
  const friendToken = pendingFriendInvitation.pending();
  if (friendToken) {
    return paths.befriend(friendToken);
  }
  const sharedToken = pendingSharedRecipe.pending();
  return sharedToken ? paths.shared(sharedToken) : null;
};

const KitchenRoutes = () => {
  const { pathname } = useLocation();
  const pendingPath = usePendingPath();

  // Lien ouvert avant la connexion : on y revient ; JoinPage l'oublie une fois affichée.
  if (pendingPath && pathname !== pendingPath) {
    return <Navigate to={pendingPath} replace />;
  }

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path={paths.join(':token')} element={<JoinPage />} />
        <Route element={<Home />}>
          <Route path={paths.befriend(':token')} element={<FriendInvitationPage />} />
          <Route path={paths.shared(':token')} element={<SharedRecipePage />} />
          <Route path={paths.cook(':id')} element={<CookPage />} />
          <Route element={<Shell />}>
            <Route element={<RecipesSection />}>
              <Route path={paths.recipes} element={<RecipesPage />} />
              <Route path={paths.ingredients} element={<IngredientsPage />} />
            </Route>
            <Route path={paths.newRecipe} element={<RecipeFormPage key="nouvelle" />} />
            <Route path={paths.recipe(':id')} element={<RecipePage />} />
            <Route path={paths.editRecipe(':id')} element={<RecipeFormPage key="modifier" />} />
            <Route path={paths.week} element={<WeekPage />} />
            <Route path={paths.shopping} element={<ShoppingPage />} />
            <Route element={<HouseholdPage />}>
              <Route path={paths.household} element={<MembersPanel />} />
              <Route path={paths.friends} element={<FriendsPage />} />
              <Route path={paths.book} element={<BookPage />} />
              <Route path={paths.settings} element={<SettingsPage />} />
            </Route>
            <Route element={<AdminOnly />}>
              <Route path={paths.base} element={<BasePage />} />
              <Route path={paths.editBase(':id')} element={<BaseRecipePage />} />
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<Navigate to={paths.recipes} replace />} />
      </Routes>
    </Suspense>
  );
};

export default KitchenRoutes;
