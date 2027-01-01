import { MotionConfig } from 'motion/react';
import { lazy, Suspense } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router';
import type { Container } from '@/app/container';
import { useApplyTheme } from '@/hooks/app/useTheme';
import { useAuthState } from '@/hooks/auth/useAuth';
import StartLoader from '@/ui/components/atoms/loading/StartLoader';
import EmptyState from '@/ui/components/molecules/feedback/EmptyState';
import { errorMessage } from '@/ui/errorMessages';
import { t } from '@/ui/locales/t';
import ForgotPasswordPage from '@/ui/pages/auth/ForgotPasswordPage';
import SignInPage from '@/ui/pages/auth/SignInPage';
import SignUpPage from '@/ui/pages/auth/SignUpPage';
import VerifyEmailPage from '@/ui/pages/auth/VerifyEmailPage';
import BrowseProvider from '@/ui/providers/BrowseProvider';
import ContainerProvider from '@/ui/providers/ContainerProvider';
import ErrorBoundary from '@/ui/providers/ErrorBoundary';
import LoadingProvider from '@/ui/providers/LoadingProvider';
import ToastProvider from '@/ui/providers/ToastProvider';
import KitchenRoutes from '@/ui/routing/KitchenRoutes';
import { paths } from '@/ui/routing/paths';
import RememberInvitation from '@/ui/routing/RememberInvitation';

const SharedRecipePage = lazy(() => import('@/ui/pages/recipe/SharedRecipePage'));

const SignedOutRoutes = () => (
  <Routes>
    <Route path={paths.signIn} element={<SignInPage />} />
    <Route path={paths.signUp} element={<SignUpPage />} />
    <Route path={paths.forgotPassword} element={<ForgotPasswordPage />} />
    <Route path={paths.join(':token')} element={<RememberInvitation kind="pendingInvitation" />} />
    <Route path={paths.befriend(':token')} element={<RememberInvitation kind="pendingFriendInvitation" />} />
    <Route
      path={paths.shared(':token')}
      element={
        <Suspense fallback={<StartLoader />}>
          <SharedRecipePage />
        </Suspense>
      }
    />
    <Route path="*" element={<Navigate to={paths.signIn} replace />} />
  </Routes>
);

const AuthGate = () => {
  const { status, error } = useAuthState();
  useApplyTheme();
  switch (status) {
    case 'checking':
      return <StartLoader />;
    case 'unavailable':
      return (
        <main className="page-width">
          <EmptyState title={t('app.signInUnavailable')} text={error ? errorMessage(error) : ''} />
        </main>
      );
    case 'signed-out':
      return <SignedOutRoutes />;
    case 'unverified':
      return <VerifyEmailPage />;
    case 'signed-in':
      return (
        <BrowseProvider>
          <KitchenRoutes />
        </BrowseProvider>
      );
  }
};

const App = ({ container }: { container: Container }) => (
  <MotionConfig reducedMotion="user">
    <ErrorBoundary>
      <ContainerProvider container={container}>
        <LoadingProvider>
          <ToastProvider>
            <HashRouter>
              <AuthGate />
            </HashRouter>
          </ToastProvider>
        </LoadingProvider>
      </ContainerProvider>
    </ErrorBoundary>
  </MotionConfig>
);

export default App;
