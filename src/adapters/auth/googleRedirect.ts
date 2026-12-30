import {
  type Auth,
  type AuthProvider,
  getRedirectResult,
  signInWithRedirect,
  type User,
} from 'firebase/auth';

const STARTED_KEY = 'mes-recettes:connexion-google';

/** « Précédent » depuis Google peut rouvrir la page telle quelle : la connexion y est abandonnée. */
const backFromGoogle = (): Promise<never> =>
  new Promise((_resolve, reject) => {
    const onShow = ({ persisted }: PageTransitionEvent) => {
      if (persisted) {
        window.removeEventListener('pageshow', onShow);
        sessionStorage.removeItem(STARTED_KEY);
        reject(Object.assign(new Error('Connexion Google abandonnée'), { code: 'auth/user-cancelled' }));
      }
    };
    window.addEventListener('pageshow', onShow);
  });

/** Quitte l'app pour Google ; la connexion se termine au retour, avec `resumeRedirect`. */
export const startRedirect = async (auth: Auth, provider: AuthProvider): Promise<never> => {
  sessionStorage.setItem(STARTED_KEY, '1');
  try {
    return await Promise.race([signInWithRedirect(auth, provider), backFromGoogle()]);
  } catch (error) {
    sessionStorage.removeItem(STARTED_KEY);
    throw error;
  }
};

/** Interroge Firebase seulement après un départ vers Google : sinon chaque ouverture l'attendrait. */
export const resumeRedirect = async (auth: Auth): Promise<User | null> => {
  if (!sessionStorage.getItem(STARTED_KEY)) {
    return null;
  }
  sessionStorage.removeItem(STARTED_KEY);
  return (await getRedirectResult(auth))?.user ?? null;
};
