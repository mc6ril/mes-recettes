export type GoogleSignInMode = 'window' | 'redirect' | 'unavailable';

export type BrowserIdentity = {
  userAgent: string;
  touchPoints: number;
  /** Domaine de l'app, port compris. */
  host: string;
  /** Domaine qui sert la page de connexion de Firebase. */
  authDomain: string;
};

/** Apps qui ouvrent les liens chez elles ; `wv` signale toute page affichée dans une app Android. */
const IN_APP_BROWSER =
  /FBAN|FBAV|FB_IAB|Instagram|Snapchat|Pinterest|LinkedInApp|BytedanceWebview|musical_ly|MicroMessenger|\bLine\/|; wv\)/;

/**
 * Google refuse la connexion dans le navigateur intégré d'une app. Sur téléphone, une fenêtre peut
 * perdre l'état de la connexion : on reste dans l'onglet, à condition que Firebase réponde sur le
 * domaine de l'app, sinon le navigateur lui cache cet état.
 */
export const googleSignInMode = ({
  userAgent,
  touchPoints,
  host,
  authDomain,
}: BrowserIdentity): GoogleSignInMode => {
  if (IN_APP_BROWSER.test(userAgent)) {
    return 'unavailable';
  }
  const iPad = userAgent.includes('Macintosh') && touchPoints > 1;
  const mobile = iPad || /iPhone|iPad|Android/.test(userAgent);
  return mobile && host === authDomain ? 'redirect' : 'window';
};
