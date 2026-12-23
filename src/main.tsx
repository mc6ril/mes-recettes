import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { createContainer } from './app/container';
import './index.css';

const container = createContainer();
container.start();

// Au retour sur l'onglet, l'adresse vient peut-être d'être confirmée.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    void container.session.refresh();
  }
});

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App container={container} />
    </StrictMode>,
  );
}
