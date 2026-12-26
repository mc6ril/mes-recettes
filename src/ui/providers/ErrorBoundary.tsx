import { Component, type ReactNode } from 'react';
import Button from '@/ui/components/atoms/action/Button';
import EmptyState from '@/ui/components/molecules/feedback/EmptyState';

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
          title="Cette page a rencontré un problème"
          text="Tes recettes et tes courses sont enregistrées. Recharge la page pour continuer."
          action={<Button onClick={() => window.location.reload()}>Recharger</Button>}
        />
      </main>
    ) : (
      this.props.children
    );
  }
}

export default ErrorBoundary;
