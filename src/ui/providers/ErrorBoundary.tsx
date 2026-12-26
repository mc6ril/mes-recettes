import { Component, type ReactNode } from 'react';
import Button from '@/ui/components/atoms/action/Button';
import EmptyState from '@/ui/components/molecules/feedback/EmptyState';
import { t } from '@/ui/locales/t';

type ErrorBoundaryProps = { children: ReactNode };

/** Dernier recours : une erreur imprévue affiche une sortie plutôt qu'une page blanche. */
class ErrorBoundary extends Component<ErrorBoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? (
      <main className="page-width">
        <EmptyState
          title={t('app.crashTitle')}
          text={t('app.crashText')}
          action={<Button onClick={() => window.location.reload()}>{t('app.reload')}</Button>}
        />
      </main>
    ) : (
      this.props.children
    );
  }
}

export default ErrorBoundary;
