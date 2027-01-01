import { isConfirmedInStoredToken, refuseSessionRequests } from '@/adapters/auth/sessionRequests';

const LOOKUP = 'https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=demo';
const TOKEN = 'https://securetoken.googleapis.com/v1/token?key=demo';
const FIRESTORE = 'https://firestore.googleapis.com/google.firestore.v1.Firestore/Listen/channel';

const network = () => ({ fetch: async () => new Response('réseau') });

it.each([LOOKUP, TOKEN])('à l’ouverture, refuse l’appel de session %s', async (address) => {
  const scope: { fetch: typeof fetch } = network();
  refuseSessionRequests(scope);
  await expect(scope.fetch(address)).rejects.toThrow(TypeError);
  await expect(scope.fetch(new Request(address))).rejects.toThrow(TypeError);
});

it('laisse passer les autres appels, puis tous une fois la session ouverte', async () => {
  const scope: { fetch: typeof fetch } = network();
  const allow = refuseSessionRequests(scope);
  expect(await (await scope.fetch(FIRESTORE)).text()).toBe('réseau');
  allow();
  expect(await (await scope.fetch(LOOKUP)).text()).toBe('réseau');
});

it('une fois la session ouverte, ne refuse plus rien, même si un autre script a remplacé fetch', async () => {
  const scope: { fetch: typeof fetch } = network();
  const allow = refuseSessionRequests(scope);
  const refusing = scope.fetch;
  scope.fetch = (input, init) => refusing(input, init);
  allow();
  expect(await (await scope.fetch(LOOKUP)).text()).toBe('réseau');
});

const stored = (claims: object) => ({
  toJSON: () => ({
    stsTokenManager: {
      accessToken: `e30.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.signature`,
    },
  }),
});

it('reconnaît une adresse confirmée dans le jeton gardé, même expiré', () => {
  expect(isConfirmedInStoredToken(stored({ email_verified: true, exp: 1, name: 'Zoé ÿ?>' }))).toBe(true);
});

it('ne tient pas pour confirmée une adresse absente du jeton, ni un jeton illisible', () => {
  expect(isConfirmedInStoredToken(stored({ email_verified: false }))).toBe(false);
  expect(isConfirmedInStoredToken(stored({}))).toBe(false);
  expect(
    isConfirmedInStoredToken({ toJSON: () => ({ stsTokenManager: { accessToken: 'illisible' } }) }),
  ).toBe(false);
  expect(isConfirmedInStoredToken({ toJSON: () => ({}) })).toBe(false);
});
