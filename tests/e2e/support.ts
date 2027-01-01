import { type Browser, expect, type Locator, type Page } from '@playwright/test';

const PROJECT = 'demo-recettes';
const AUTH = 'http://127.0.0.1:9099';
const FIRESTORE = 'http://127.0.0.1:8080';
const ADMIN = { authorization: 'Bearer owner', 'content-type': 'application/json' };

export const PASSWORD = 'secret-123';

export const resetEmulators = async () => {
  await fetch(`${AUTH}/emulator/v1/projects/${PROJECT}/accounts`, { method: 'DELETE', headers: ADMIN });
  await fetch(`${FIRESTORE}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, {
    method: 'DELETE',
  });
};

const verificationLink = async (email: string): Promise<string | undefined> => {
  const response = await fetch(`${AUTH}/emulator/v1/projects/${PROJECT}/oobCodes`);
  const { oobCodes } = (await response.json()) as { oobCodes: { email: string; oobLink: string }[] };
  return oobCodes.filter((code) => code.email === email).at(-1)?.oobLink;
};

/** Suit le lien de confirmation que l'émulateur aurait envoyé par e-mail. */
export const confirmEmail = async (email: string) => {
  await expect.poll(() => verificationLink(email)).toBeTruthy();
  await fetch((await verificationLink(email)) as string);
};

export const createAccount = async (email: string, displayName: string) => {
  const call = async (path: string, body: object) => {
    const response = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/${path}`, {
      method: 'POST',
      headers: ADMIN,
      body: JSON.stringify(body),
    });
    return (await response.json()) as { localId: string };
  };
  const { localId } = await call('accounts:signUp?key=demo', { email, password: PASSWORD, displayName });
  await call(`projects/${PROJECT}/accounts:update`, { localId, emailVerified: true });
  return localId;
};

export const disableAccount = async (localId: string) => {
  const response = await fetch(
    `${AUTH}/identitytoolkit.googleapis.com/v1/projects/${PROJECT}/accounts:update`,
    { method: 'POST', headers: ADMIN, body: JSON.stringify({ localId, disableUser: true }) },
  );
  expect(response.ok).toBe(true);
};

/** Vieillit le jeton gardé par Firebase, comme après une heure sans ouvrir l'app. */
export const expireToken = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        const opening = indexedDB.open('firebaseLocalStorageDb');
        opening.onerror = () => reject(opening.error);
        opening.onsuccess = () => {
          const transaction = opening.result.transaction('firebaseLocalStorage', 'readwrite');
          const store = transaction.objectStore('firebaseLocalStorage');
          const reading = store.getAll();
          reading.onsuccess = () => {
            for (const entry of reading.result) {
              if (entry.value?.stsTokenManager) {
                entry.value.stsTokenManager.expirationTime = 1;
                store.put(entry);
              }
            }
          };
          transaction.onerror = () => reject(transaction.error);
          transaction.oncomplete = () => {
            opening.result.close();
            resolve();
          };
        };
      }),
  );

export const householdCount = async (): Promise<number> => {
  const response = await fetch(
    `${FIRESTORE}/v1/projects/${PROJECT}/databases/(default)/documents/households`,
    {
      headers: ADMIN,
    },
  );
  const { documents = [] } = (await response.json()) as { documents?: unknown[] };
  return documents.length;
};

export const makeAdmin = (userId: string) =>
  fetch(`${FIRESTORE}/v1/projects/${PROJECT}/databases/(default)/documents/admins?documentId=${userId}`, {
    method: 'POST',
    headers: ADMIN,
    body: '{}',
  });

export const signIn = async (page: Page, email: string) => {
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Mot de passe', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Se connecter' }).click();
};

export const createHousehold = async (page: Page, name = 'Chez nous') => {
  await page.getByLabel('Nom du foyer').fill(name);
  await page.getByRole('button', { name: 'Créer le foyer' }).click();
};

export const importRecipes = async (page: Page) => {
  await expect(page.getByRole('heading', { name: 'Ton carnet est vide' })).toBeVisible();
  await page.getByLabel('Fichier de recettes').setInputFiles('tests/e2e/recettes-fictives.json');
  await expect(page.getByText('3 recettes', { exact: true })).toBeVisible();
};

export const openTab = async (page: Page, name: 'Membres' | 'Amis' | 'Carnet' | 'Réglages') => {
  await page.getByRole('link', { name: /Foyer/ }).click();
  await page.getByRole('navigation', { name: 'Rubriques du foyer' }).getByRole('link', { name }).click();
};

/** Pastille sur grand écran, liste déroulante sur téléphone. */
export const showFriend = async (page: Page, name: string) => {
  const list = page.getByRole('combobox', { name: 'Foyers amis' });
  const chip = page.getByRole('button', { name });
  await expect(list.or(chip)).toBeVisible();
  await ((await list.isVisible()) ? list.selectOption(name) : chip.click());
};

export const openBase = async (page: Page) => {
  await openTab(page, 'Carnet');
  await page.getByRole('link', { name: 'Gérer le carnet commun' }).click();
  await expect(page.getByRole('heading', { name: 'Carnet commun', level: 1 })).toBeVisible();
};

/** Fichier de fiches fictives « Plat 0 », « Plat 1 »… */
export const manyRecipes = (count: number): string =>
  JSON.stringify(
    Array.from({ length: count }, (_, index) => ({
      id: `plat-${index}`,
      titre: `Plat ${index}`,
      categorie: 'Viande',
      ingredients: [{ ingredientId: 'riz', nom: 'riz', quantite: 100, unite: 'g' }],
      etapes: ['Faites cuire.'],
    })),
  );

/** Fiche d'une ancienne version : unité hors liste, fourchette, variante écrite en texte. */
export const OLD_SHEET = JSON.stringify([
  {
    id: 'soupe-de-mais',
    titre: 'Soupe de maïs',
    categorie: 'Végétarien',
    ingredients: [
      { ingredientId: 'mais', nom: 'maïs', quantite: 2, unite: 'épi' },
      { ingredientId: 'ail', nom: 'ail', quantite: 2, quantiteMax: 3, unite: 'gousse' },
      { ingredientId: 'beurre', nom: 'beurre', quantite: 20, unite: 'g', adaptation: '10 g' },
    ],
    etapes: ['Faites cuire.'],
  },
]);

/** Colle un texte sans passer par le presse-papiers de l'appareil. */
export const pasteInto = (field: Locator, text: string) =>
  field.evaluate((input, pasted) => {
    const clipboardData = new DataTransfer();
    clipboardData.setData('text', pasted);
    input.dispatchEvent(new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true }));
  }, text);

/** Foyer prêt avec trois recettes fictives. */
export const openKitchen = async (page: Page) => {
  const userId = await createAccount('anne@exemple.fr', 'Anne');
  await page.goto('/');
  await signIn(page, 'anne@exemple.fr');
  await createHousehold(page);
  await importRecipes(page);
  return userId;
};

/** Second appareil, avec sa propre session. */
export const newDevice = async (browser: Browser, options: object): Promise<Page> =>
  (await browser.newContext(options)).newPage();
