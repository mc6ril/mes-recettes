import { googleSignInMode } from '@/core/domain/auth/googleSignInMode';

const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)';
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko)';
const ANDROID = 'Mozilla/5.0 (Linux; Android 16; Pixel 7';

const mode = (userAgent: string, touchPoints = 5, authDomain = 'recettes.exemple.fr') =>
  googleSignInMode({ userAgent, touchPoints, host: 'recettes.exemple.fr', authDomain });

it.each([
  ['Safari sur iPhone', `${IPHONE} Version/26.0 Mobile/15E148 Safari/604.1`],
  ['Chrome sur iPhone', `${IPHONE} CriOS/140.0 Mobile/15E148 Safari/604.1`],
  ['l’app installée sur iPhone', `${IPHONE} Mobile/15E148`],
  ['Safari sur iPad, qui se présente comme un Mac', `${MAC} Version/26.0 Safari/605.1.15`],
  ['Chrome sur Android', `${ANDROID}) AppleWebKit/537.36 Chrome/140.0 Mobile Safari/537.36`],
])('reste dans le même onglet avec %s', (_name, userAgent) => {
  expect(mode(userAgent)).toBe('redirect');
});

it('ouvre une fenêtre sur ordinateur', () => {
  expect(mode(`${MAC} Version/26.0 Safari/605.1.15`, 0)).toBe('window');
  expect(mode('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140.0 Safari/537.36', 10)).toBe('window');
});

it('garde la fenêtre si la connexion passe par un autre domaine : la redirection y échouerait', () => {
  expect(mode(`${IPHONE} Version/26.0 Mobile/15E148 Safari/604.1`, 5, 'projet.firebaseapp.com')).toBe(
    'window',
  );
});

it.each([
  ['Messenger sur iPhone', `${IPHONE} Mobile/15E148 [FBAN/MessengerForiOS;FBAV/500.0]`],
  ['Messenger sur Android', `${ANDROID}; wv) Chrome/140.0 Mobile Safari/537.36 [FB_IAB/Orca-Android]`],
  ['Instagram', `${IPHONE} Mobile/15E148 Instagram 400.0`],
  [
    'une autre app Android',
    `${ANDROID}; wv) AppleWebKit/537.36 Version/4.0 Chrome/140.0 Mobile Safari/537.36`,
  ],
])('demande un vrai navigateur dans %s', (_name, userAgent) => {
  expect(mode(userAgent)).toBe('unavailable');
  expect(mode(userAgent, 5, 'projet.firebaseapp.com')).toBe('unavailable');
});
