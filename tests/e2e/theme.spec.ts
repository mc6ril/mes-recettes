import { expect, type Page, test } from '@playwright/test';
import { createAccount, createHousehold, openTab, resetEmulators, signIn } from './support';

const LIGHT = 'rgb(241, 244, 239)';
const DARK = 'rgb(21, 32, 26)';

const expectPage = (page: Page, color: string) =>
  expect(page.locator('body')).toHaveCSS('background-color', color);

test.beforeEach(resetEmulators);

// Sur la version compilée : la compilation réécrit les couleurs, le mode développement ne montre pas ses erreurs.
test('le thème choisi passe avant celui de l’appareil, et reste à la réouverture', async ({ page }) => {
  await createAccount('anne@exemple.fr', 'Anne');
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await signIn(page, 'anne@exemple.fr');
  await createHousehold(page);
  await openTab(page, 'Réglages');
  await expectPage(page, LIGHT);

  await page.getByText('Sombre', { exact: true }).click();
  await expectPage(page, DARK);
  await page.reload();
  await expectPage(page, DARK);

  await page.emulateMedia({ colorScheme: 'dark' });
  await page.getByText('Clair', { exact: true }).click();
  await expectPage(page, LIGHT);
  await page.reload();
  await expectPage(page, LIGHT);

  await page.getByText('Automatique', { exact: true }).click();
  await expectPage(page, DARK);
  await page.emulateMedia({ colorScheme: 'light' });
  await expectPage(page, LIGHT);
});
