import { expect, test } from '@playwright/test';
import {
  confirmEmail,
  createAccount,
  createHousehold,
  disableAccount,
  expireToken,
  householdCount,
  importRecipes,
  makeAdmin,
  manyRecipes,
  newDevice,
  OLD_SHEET,
  openBase,
  openKitchen,
  openTab,
  PASSWORD,
  pasteInto,
  resetEmulators,
  showFriend,
  signIn,
} from './support';

test.beforeEach(resetEmulators);

test('s’inscrire, importer ses fiches et lire une recette', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Créer un compte' }).click();
  await page.getByLabel('Prénom').fill('Anne');
  await page.getByLabel('E-mail').fill('anne@exemple.fr');
  await page.getByLabel('Mot de passe', { exact: true }).fill(PASSWORD);
  await page.getByLabel('Confirmer le mot de passe', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Créer mon compte' }).click();
  await expect(page.getByRole('heading', { name: 'Confirme ton adresse' })).toBeVisible();
  await confirmEmail('anne@exemple.fr');
  await page.getByRole('button', { name: 'J’ai confirmé mon adresse' }).click();
  await createHousehold(page);
  await importRecipes(page);

  const titles = page.getByRole('listitem').getByRole('heading', { level: 2 });
  await expect(titles.first()).toHaveText('Cake au citron');
  await page.getByRole('button', { name: 'De A à Z, inverser le tri' }).click();
  await expect(titles.first()).toHaveText('Salade de tomates');
  await expect(page.getByRole('button', { name: 'De Z à A, inverser le tri' })).toBeVisible();

  await page.getByRole('searchbox').fill('citron');
  await expect(page.getByText('1 recette sur 3')).toBeVisible();
  await page.getByRole('link', { name: 'Cake au citron' }).click();

  await expect(page.getByRole('heading', { name: 'Cake au citron' })).toBeVisible();
  await expect(page.getByText('Faite pour la dernière fois en août 2023')).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'au lieu de' })).toContainText('80 g 40 g');
  await expect(page.getByText('200 g', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Plus de portions' }).click();
  await expect(page.getByText('250 g', { exact: true })).toBeVisible();

  const nutrition = page.getByRole('region', { name: 'Apports' });
  await expect(nutrition).toContainText(/≈ \d+ kcal par personne/);
  await nutrition.getByRole('button', { name: 'Détail des apports' }).click();
  await expect(page.getByRole('link', { name: 'table Ciqual 2025' })).toBeVisible();
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: 'Notes (2)' }).click();
  await expect(page.getByText('Servir une petite part')).toBeVisible();
  await page.getByLabel('Ta note').fill('Moins de sucre la prochaine fois');
  await page.getByRole('button', { name: 'Enregistrer la note' }).click();
  await expect(page.getByRole('button', { name: 'Notes (3)' })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('button', { name: 'Notes (3)' })).toBeVisible();
});

test('créer une liste de courses à partir de deux recettes', async ({ page }) => {
  await openKitchen(page);
  await page.getByRole('button', { name: 'Ajouter Cake au citron aux courses' }).click();
  await page.getByRole('button', { name: 'Ajouter Quiche aux poireaux aux courses' }).click();
  await page.getByRole('link', { name: 'Courses' }).click();

  await expect(page.getByRole('checkbox', { name: 'Farine, 250 g' })).toBeVisible();
  await expect(page.getByRole('checkbox', { name: 'Œuf, 5' })).toBeVisible();
  await expect(
    page.getByRole('region', { name: 'Dans le placard' }).getByRole('checkbox', { name: 'Sel' }),
  ).toBeVisible();

  await page.getByRole('button', { name: 'Plus de portions pour Quiche aux poireaux' }).click();
  await expect(page.getByRole('checkbox', { name: 'Farine, 275 g' })).toBeVisible();

  await page.getByLabel('Ajouter un article').fill('Éponges');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('checkbox', { name: 'Éponges' })).toBeVisible();

  await page.getByLabel('Ajouter un article').fill('Farine');
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'Recettes qui utilisent Farine' }).click();
  await expect(page.getByText('Ajouté à la main')).toBeVisible();
  await expect(page.getByRole('checkbox', { name: /^Farine/ })).toHaveCount(1);
  await page.getByRole('button', { name: 'Retirer l’ajout à la main : Farine' }).click();
  await expect(page.getByText('Ajouté à la main')).toBeHidden();

  await page.getByRole('checkbox', { name: 'Farine, 275 g' }).click({ force: true });
  await expect(page.getByText('1 sur 5 dans le panier')).toBeVisible();

  await page.getByRole('button', { name: 'Terminer' }).click();
  await page.getByRole('button', { name: 'Garder les articles manquants' }).click();
  await expect(page.getByText('0 sur 4 dans le panier')).toBeVisible();
  await expect(page.getByRole('checkbox', { name: 'Œuf, 6' })).toBeVisible();
  await expect(page.getByRole('checkbox', { name: 'Éponges' })).toBeVisible();
  await expect(page.getByRole('checkbox', { name: /^Farine/ })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Cake au citron' })).toHaveCount(0);

  await page.getByRole('button', { name: 'Terminer' }).click();
  await page.getByRole('button', { name: 'Vider la liste' }).click();
  await expect(page.getByRole('heading', { name: 'Rien à acheter pour l’instant' })).toBeVisible();

  await page.getByRole('link', { name: 'Semaine' }).click();
  await expect(page.getByRole('link', { name: 'Cake au citron' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Quiche aux poireaux' })).toBeVisible();
});

test('organiser sa semaine, puis noter une recette comme faite', async ({ page }) => {
  await openKitchen(page);
  await page.getByRole('button', { name: 'Ajouter Cake au citron aux courses' }).click();
  await page.getByRole('button', { name: 'Ajouter Quiche aux poireaux aux courses' }).click();
  await page.getByRole('link', { name: 'Semaine' }).click();

  const show = (name: 'Cette semaine' | 'Semaine prochaine') =>
    page.getByRole('main').getByRole('button', { name }).first().click();
  await show('Semaine prochaine');
  const monday = page.locator('[data-drop-target$="-diner"]').first();
  await page.getByRole('button', { name: 'Déplacer Cake au citron' }).hover();
  await page.mouse.down();
  await monday.hover();
  await page.mouse.up();
  await expect(monday.getByRole('link', { name: 'Cake au citron' })).toBeVisible();

  await page.getByRole('button', { name: 'Déplacer Quiche aux poireaux' }).click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: / au goûter$/ })
    .first()
    .click();
  await expect(page.getByText('Toutes tes recettes ont leur jour.')).toBeVisible();

  await page.reload();
  await expect(page.getByRole('heading', { name: 'Ma semaine' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Cake au citron' })).toBeHidden();
  await show('Semaine prochaine');
  await expect(monday.getByRole('link', { name: 'Cake au citron' })).toBeVisible();
  await expect(page.locator('[data-drop-target$="-gouter"]').first()).toContainText('Quiche aux poireaux');

  await page.getByRole('button', { name: 'Actions pour Quiche aux poireaux' }).click();
  await page.getByRole('menuitem', { name: 'Retirer de ma semaine' }).click();
  await expect(page.getByRole('link', { name: 'Quiche aux poireaux' })).toBeHidden();

  await page.getByRole('button', { name: 'Actions pour Cake au citron' }).click();
  await page.getByRole('menuitem', { name: 'Faite aujourd’hui' }).click();
  await expect(page.getByRole('heading', { name: 'Aucune recette prévue' })).toBeVisible();
  await page.getByRole('link', { name: 'Recettes', exact: true }).click();
  await page.getByRole('link', { name: 'Cake au citron' }).click();
  await expect(page.getByText(/Faite pour la dernière fois le/)).toBeVisible();
});

test('inviter quelqu’un et cocher à deux en temps réel', async ({ page, browser, contextOptions }) => {
  await openKitchen(page);
  await page.getByRole('link', { name: 'Foyer' }).click();
  await page.getByRole('button', { name: 'Inviter quelqu’un' }).click();
  const link = await page.getByLabel('Lien d’invitation').inputValue();

  await createAccount('bruno@exemple.fr', 'Bruno');
  const other = await newDevice(browser, contextOptions);
  await other.goto(link);
  await signIn(other, 'bruno@exemple.fr');
  await other.getByRole('button', { name: 'Rejoindre le foyer' }).click();
  await expect(other.getByText('3 recettes', { exact: true })).toBeVisible();
  await expect(page.getByText('Bruno')).toBeVisible();

  await other.getByRole('button', { name: 'Ajouter Salade de tomates aux courses' }).click();
  await page.getByRole('link', { name: 'Courses' }).click();
  const tomatoes = page.getByRole('checkbox', { name: 'Tomate, 500 g' });
  await expect(tomatoes).toBeVisible();

  await other.getByRole('link', { name: 'Courses' }).click();
  await other.getByRole('checkbox', { name: 'Tomate, 500 g' }).click({ force: true });
  await expect(tomatoes).toBeChecked();
  await expect(page.getByText('coché par Bruno')).toBeVisible();
  await expect(page.getByText('Tout y est !')).toBeVisible();

  // Coupure au fond du magasin : on décoche hors ligne, l'autre le voit au retour du réseau.
  await other.context().setOffline(true);
  await expect(other.getByText('Hors ligne.')).toBeVisible();
  await other.getByRole('checkbox', { name: 'Tomate, 500 g' }).click({ force: true });
  await expect(other.getByRole('checkbox', { name: 'Tomate, 500 g' })).not.toBeChecked();
  await expect(tomatoes).toBeChecked();
  await other.context().setOffline(false);
  await expect(tomatoes).not.toBeChecked({ timeout: 25_000 });
});

test('écrire une recette puis la cuisiner', async ({ page }) => {
  await openKitchen(page);
  await expect(page.getByRole('button', { name: 'Riche en protéines' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Batch cooking' })).toBeHidden();
  await page.getByRole('button', { name: 'Nouvelle recette' }).click();
  await page.getByLabel('Titre').fill('Riz au lait');
  await page.getByLabel('Catégorie').fill('Desserts');
  await page.getByLabel('Ingrédient 1', { exact: true }).fill('100 g riz rond de Camargue');
  await page.keyboard.press('Enter');
  await page.getByLabel('Quantité de l’ingrédient 2').fill('1/2');
  await page.getByLabel('Unité de l’ingrédient 2').selectOption('l');
  await page.getByLabel('Ingrédient 2', { exact: true }).fill('lait');
  await page
    .getByLabel('Étapes', { exact: true })
    .fill('Portez le lait à ébullition.\n\nLaissez cuire 25 min.');
  await page.getByText(/^Batch cooking/).click();
  await page.getByRole('button', { name: 'Enregistrer la recette' }).click();

  await expect(page.getByRole('heading', { name: 'Riz au lait' })).toBeVisible();
  await page.getByRole('button', { name: 'Cuisiner' }).click();
  await expect(page.getByText('Étape 1 sur 2')).toBeVisible();
  await page.getByRole('button', { name: 'Suivante' }).click();
  await page.getByRole('button', { name: 'Lancer 25 min' }).click();
  await expect(page.getByText(/2[45]:\d\d/)).toBeVisible();
  await page.getByRole('button', { name: 'C’est prêt' }).click();
  await expect(page.getByText(/Faite pour la dernière fois le/)).toBeVisible();

  await page.getByRole('link', { name: 'Recettes', exact: true }).first().click();
  await page.getByRole('button', { name: 'Batch cooking' }).click();
  await expect(page.getByText('1 recette sur 4')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Riz au lait' })).toBeVisible();
});

test('remplacer un ingrédient par deux autres, jusque dans les courses', async ({ page }) => {
  await openKitchen(page);
  await page.getByRole('link', { name: 'Quiche aux poireaux' }).click();
  await page.getByRole('button', { name: 'Plus d’actions' }).click();
  await page.getByRole('menuitem', { name: 'Modifier' }).click();
  await page.getByRole('button', { name: 'Actions de l’ingrédient 2' }).click();
  await page.getByRole('menuitem', { name: 'Ajouter une variante' }).click();
  const first = page.getByLabel('Remplaçant 1 de l’ingrédient 2', { exact: true });
  await expect(first).toHaveValue('farine');
  const firstAmount = page.getByLabel('Quantité du remplaçant 1 de l’ingrédient 2');
  const firstUnit = page.getByLabel('Unité du remplaçant 1 de l’ingrédient 2');
  await expect(firstAmount).toHaveValue('50');
  await expect(firstUnit).toHaveValue('g');
  await first.fill('3 kumquats confits');
  await page.getByRole('button', { name: 'Enregistrer la recette' }).click();
  await expect(page.getByText('Choisis l’ingrédient de la variante dans la liste proposée.')).toBeVisible();
  await first.fill('farine complète 30g');
  await first.blur();
  await expect(firstAmount).toHaveValue('30');
  await expect(firstUnit).toHaveValue('g');
  await expect(first).toHaveValue('farine complète');
  await page.getByRole('button', { name: 'Ajouter un remplaçant' }).click();
  await page.getByLabel('Remplaçant 2 de l’ingrédient 2', { exact: true }).fill('20 g poudre d’amandes');
  await page.getByRole('button', { name: 'Enregistrer la recette' }).click();

  await expect(page.getByRole('heading', { name: 'Quiche aux poireaux' })).toBeVisible();
  await expect(page.getByText('remplacé dans ta variante')).toBeAttached();
  await expect(page.getByRole('listitem').filter({ hasText: 'Farine complète' })).toContainText('30 g');
  await page
    .getByRole('button', { name: /courses/i })
    .first()
    .click();
  await page.getByRole('link', { name: 'Courses' }).click();
  await expect(page.getByRole('checkbox', { name: 'Farine complète, 30 g' })).toBeVisible();
  await expect(page.getByRole('checkbox', { name: "Poudre d'amandes, 20 g" })).toBeVisible();
  await expect(page.getByRole('checkbox', { name: 'Farine, 50 g' })).toHaveCount(0);
});

test('modifier une ancienne fiche sans rien perdre, et y coller des ingrédients', async ({ page }) => {
  await openKitchen(page);
  await openTab(page, 'Carnet');
  await page.getByLabel('Fichier de recettes').setInputFiles({
    name: 'ancienne-fiche.json',
    mimeType: 'application/json',
    buffer: Buffer.from(OLD_SHEET),
  });
  await expect(page.getByText('1 recette importée.')).toBeVisible();
  await page.getByRole('link', { name: 'Recettes', exact: true }).click();
  await page.getByRole('link', { name: 'Soupe de maïs' }).click();
  await page.getByRole('button', { name: 'Plus d’actions' }).click();
  await page.getByRole('menuitem', { name: 'Modifier' }).click();

  const amount = (position: number) => page.getByLabel(`Quantité de l’ingrédient ${position}`);
  const unit = (position: number) => page.getByLabel(`Unité de l’ingrédient ${position}`);
  await expect(unit(1)).toHaveValue('épi');
  await amount(1).fill('3');
  await expect(amount(2)).toHaveValue('2 à 3');
  await expect(unit(2)).toHaveValue('gousse');
  await expect(page.getByLabel('Quantité du remplaçant 1 de l’ingrédient 3')).toHaveValue('10');

  await page.getByRole('button', { name: 'Ajouter un ingrédient' }).click();
  await pasteInto(page.getByLabel('Ingrédient 4', { exact: true }), '1/2 l de lait\n2 c. à soupe de miel');
  await expect(amount(4)).toHaveValue('1/2');
  await expect(unit(4)).toHaveValue('l');
  await expect(unit(5)).toHaveValue('cs');
  await page.getByRole('button', { name: 'Enregistrer la recette' }).click();

  const ingredients = page.getByRole('listitem');
  await expect(ingredients.filter({ hasText: 'Maïs' })).toContainText('3 épis');
  await expect(ingredients.filter({ hasText: 'Ail' })).toContainText('2 à 3 gousses');
  await expect(ingredients.filter({ hasText: 'au lieu de' })).toContainText('20 g 10 g');
  await expect(ingredients.filter({ hasText: 'Lait' })).toContainText('0,5 l');
  await expect(ingredients.filter({ hasText: 'Miel' })).toContainText('2 c. à s.');
});

test('situer un plat par rapport aux repères, pas un dessert', async ({ page }) => {
  await openKitchen(page);
  await page.getByRole('link', { name: 'Quiche aux poireaux' }).click();
  await page.getByRole('button', { name: 'Détail des apports' }).click();
  const benchmarks = page.getByRole('region', { name: 'Repères pour un plat' });
  await expect(benchmarks.getByRole('listitem').filter({ hasText: 'Légumes et fruits' })).toContainText(
    '150 g',
  );
  await expect(benchmarks.getByRole('link', { name: 'conseils de l’OMS' })).toBeVisible();
  await page.keyboard.press('Escape');

  await page.getByRole('link', { name: 'Recettes', exact: true }).last().click();
  await page.getByRole('link', { name: 'Cake au citron' }).click();
  await page.getByRole('button', { name: 'Détail des apports' }).click();
  await expect(page.getByRole('link', { name: 'table Ciqual 2025' })).toBeVisible();
  await expect(benchmarks).toHaveCount(0);
});

test('chercher les apports d’un ingrédient', async ({ page }) => {
  await openKitchen(page);
  await page
    .getByRole('navigation', { name: 'Rubriques des recettes' })
    .getByRole('link', { name: 'Ingrédients' })
    .click();
  await expect(page.getByRole('heading', { name: 'Ingrédients', level: 1 })).toBeVisible();
  await page.getByRole('searchbox').fill('courgette');
  await expect(page.getByText('1 ingrédient, apports pour 100 g')).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'Courgette' })).toContainText('kcal');
  await expect(page.getByRole('link', { name: 'CC BY 4.0' })).toBeVisible();
});

test('importer des variantes, puis retrouver qui a changé quoi', async ({ page }) => {
  await openKitchen(page);
  await openTab(page, 'Carnet');
  await page.getByLabel('Fichier de recettes').setInputFiles('tests/e2e/variantes-fictives.json');
  await expect(page.getByText('1 recette mise à jour, 1 recette inchangée.')).toBeVisible();

  await page.getByRole('link', { name: 'Recettes', exact: true }).click();
  await page.getByRole('link', { name: 'Salade de tomates' }).click();
  await expect(page.getByText(/Dernière modification par Claude AI/)).toBeVisible();
  await expect(page.getByText('Servez avec le pain complet grillé.')).toBeVisible();

  await page.getByRole('button', { name: 'Plus d’actions' }).click();
  await page.getByRole('menuitem', { name: 'Modifier' }).click();
  const history = page.getByRole('region', { name: 'Historique' });
  await expect(history.getByText(/par Claude AI/)).toBeVisible();
  await expect(history.getByText('Ajouté : pain complet, 2 tranches')).toBeVisible();
  await page.getByLabel('Titre').fill('Salade du dimanche');
  await page.getByRole('button', { name: 'Enregistrer la recette' }).click();
  await expect(page.getByText(/Dernière modification par Anne/)).toBeVisible();
});

test('exporter, modifier, puis restaurer la sauvegarde', async ({ page }) => {
  await openKitchen(page);
  await openTab(page, 'Carnet');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Télécharger mes recettes' }).click();
  await expect(page.getByText('3 recettes téléchargées.')).toBeVisible();
  const backup = await (await download).path();

  await page.getByRole('link', { name: 'Recettes', exact: true }).click();
  await page.getByRole('link', { name: 'Cake au citron' }).click();
  await page.getByRole('button', { name: 'Plus d’actions' }).click();
  await page.getByRole('menuitem', { name: 'Modifier' }).click();
  await page.getByLabel('Titre').fill('Cake raté');
  await page.getByRole('button', { name: 'Enregistrer la recette' }).click();
  await expect(page.getByRole('heading', { name: 'Cake raté' })).toBeVisible();

  await openTab(page, 'Carnet');
  await page.getByLabel('Fichier de recettes').setInputFiles(backup);
  await expect(page.getByText('3 recettes inchangées.')).toBeVisible();
  await page
    .getByRole('checkbox', { name: 'Mettre à jour les recettes que j’ai déjà' })
    .click({ force: true });
  await page.getByLabel('Fichier de recettes').setInputFiles(backup);
  await expect(page.getByText('1 recette mise à jour, 2 recettes inchangées.')).toBeVisible();

  await page.getByRole('link', { name: 'Recettes', exact: true }).click();
  await expect(page.getByRole('link', { name: 'Cake au citron' })).toBeVisible();
});

test('se connecter avec Google sans quitter l’onglet sur téléphone', async ({ page, context }) => {
  await page.goto('/');
  const phone = test.info().project.name === 'téléphone';
  const opened = phone ? null : page.waitForEvent('popup');
  await page.getByRole('button', { name: 'Continuer avec Google' }).click();
  const google = (await opened) ?? page;
  const addAccount = google.getByRole('button', { name: 'Add new account' });
  await expect(addAccount).toBeVisible();
  await google.waitForLoadState();
  await addAccount.click();
  await google.locator('#email-input').fill('jean.d@exemple.fr');
  await google.getByRole('button', { name: /Sign in with Google/ }).click();
  await expect(page.getByLabel('Nom du foyer')).toBeVisible();
  expect(context.pages()).toHaveLength(1);
});

test('dans Messenger, inviter à ouvrir un vrai navigateur', async ({ browser }) => {
  const context = await browser.newContext({
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 [FBAN/MessengerForiOS]',
  });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.getByText('ouvre cette page dans Safari ou Chrome')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Continuer avec Google' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Se connecter' })).toBeVisible();
  await context.close();
});

test('rouvrir l’app sans attendre Google, retrouver sa place dans la liste', async ({ page }) => {
  const google: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).hostname === 'apis.google.com') {
      google.push(request.url());
    }
  });
  await openKitchen(page);
  // Safari n'ouvre la fenêtre Google que si le module est prêt avant le clic.
  if (test.info().project.name === 'téléphone') {
    expect(google.length).toBeGreaterThan(0);
  }

  google.length = 0;
  await page.reload();
  await expect(page.getByText('3 recettes', { exact: true })).toBeVisible();
  expect(google).toEqual([]);

  await openTab(page, 'Carnet');
  await page.getByLabel('Fichier de recettes').setInputFiles({
    name: 'beaucoup.json',
    mimeType: 'application/json',
    buffer: Buffer.from(manyRecipes(80)),
  });
  await expect(page.getByText('80 recettes importées.')).toBeVisible();
  await page.getByRole('link', { name: 'Recettes', exact: true }).click();
  await expect(page.getByRole('listitem').getByRole('heading', { level: 2 })).toHaveCount(83);
  await page.getByRole('searchbox').fill('plat 79');
  await expect(page.getByText('1 recette sur 83')).toBeVisible();
  await page.getByRole('searchbox').fill('');

  const far = page.getByRole('link', { name: 'Plat 60', exact: true });
  await far.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const topOf = async () => (await far.boundingBox())?.y ?? Number.NaN;
  const before = await topOf();
  await far.click();
  await expect(page.getByRole('heading', { name: 'Plat 60', level: 1 })).toBeVisible();
  await page.goBack();
  await expect(far).toBeInViewport();
  await expect.poll(async () => Math.abs((await topOf()) - before)).toBeLessThan(5);
});

test('rouvrir l’app sans attendre la vérification de la session', async ({ page }) => {
  await openKitchen(page);
  await expireToken(page);
  const unanswered: string[] = [];
  await page.route(
    ({ port }) => port === '9099',
    (route) => void unanswered.push(route.request().url()),
  );
  await page.reload();
  await expect(page.getByText('3 recettes', { exact: true })).toBeVisible();
  await expect.poll(() => unanswered.length).toBeGreaterThan(0);
});

test('un compte désactivé à distance est déconnecté à la réouverture', async ({ page }) => {
  const userId = await openKitchen(page);
  await disableAccount(userId);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Se connecter' })).toBeVisible();
});

test('une adresse confirmée entre deux ouvertures donne accès à l’app', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Créer un compte' }).click();
  await page.getByLabel('Prénom').fill('Anne');
  await page.getByLabel('E-mail').fill('anne@exemple.fr');
  await page.getByLabel('Mot de passe', { exact: true }).fill(PASSWORD);
  await page.getByLabel('Confirmer le mot de passe', { exact: true }).fill(PASSWORD);
  // L'émulateur garde les liens des parcours précédents : attendre celui-ci.
  const sent = page.waitForResponse(/accounts:sendOobCode/);
  await page.getByRole('button', { name: 'Créer mon compte' }).click();
  await sent;
  await expect(page.getByRole('heading', { name: 'Confirme ton adresse' })).toBeVisible();
  await confirmEmail('anne@exemple.fr');
  await page.reload();
  await createHousehold(page);
  await expect(page.getByRole('heading', { name: 'Ton carnet est vide' })).toBeVisible();
});

test('la base commune arrive chez un nouveau foyer, qui la change chez lui seul', async ({
  page,
  browser,
  contextOptions,
}) => {
  await makeAdmin(await createAccount('anne@exemple.fr', 'Anne'));
  await page.goto('/');
  await signIn(page, 'anne@exemple.fr');
  await createHousehold(page);
  await openBase(page);
  await page.getByLabel('Fichier du carnet commun').setInputFiles('tests/e2e/recettes-fictives.json');
  await expect(page.getByText('3 recettes importées.')).toBeVisible();

  await createAccount('bruno@exemple.fr', 'Bruno');
  const other = await newDevice(browser, contextOptions);
  await other.goto('/');
  await signIn(other, 'bruno@exemple.fr');
  await createHousehold(other);
  await expect(other.getByText('3 recettes', { exact: true })).toBeVisible();
  await expect(other.getByRole('button', { name: 'Mes recettes', exact: true })).toHaveCount(0);
  await openTab(other, 'Carnet');
  await expect(other.getByRole('link', { name: 'Gérer le carnet commun' })).toHaveCount(0);
  await other.goto('/#/foyer/base');
  await expect(other.getByRole('heading', { name: 'Foyer', level: 1 })).toBeVisible();
  await other.getByRole('link', { name: 'Recettes', exact: true }).click();

  await other.getByRole('link', { name: 'Cake au citron' }).click();
  await expect(other.getByRole('button', { name: 'Ajouter une note' })).toBeVisible();
  await other.getByRole('button', { name: 'Plus d’actions' }).click();
  await expect(other.getByRole('menuitem', { name: 'Supprimer' })).toHaveCount(0);
  await other.getByRole('menuitem', { name: 'Masquer de mon carnet' }).click();
  await expect(other.getByText('Tu pourras la réafficher depuis Foyer, dans Carnet.')).toBeVisible();
  await other.getByRole('button', { name: 'Masquer de mon carnet' }).last().click();
  await expect(other.getByText('2 recettes', { exact: true })).toBeVisible();

  await openTab(other, 'Carnet');
  await other.getByRole('button', { name: 'Réafficher Cake au citron' }).click();
  await other.getByRole('link', { name: 'Recettes', exact: true }).click();
  await expect(other.getByText('3 recettes', { exact: true })).toBeVisible();

  await other.getByRole('link', { name: 'Quiche aux poireaux' }).click();
  await other.getByRole('button', { name: 'Plus d’actions' }).click();
  await other.getByRole('menuitem', { name: 'Modifier' }).click();
  await other.getByLabel('Titre').fill('Quiche maison');
  await other.getByRole('button', { name: 'Enregistrer la recette' }).click();
  await expect(other.getByRole('heading', { name: 'Quiche maison' })).toBeVisible();

  await other.getByRole('link', { name: 'Recettes', exact: true }).last().click();
  await other.getByRole('button', { name: 'Mes recettes', exact: true }).click();
  await expect(other.getByText('1 recette sur 3')).toBeVisible();
  await other.getByRole('link', { name: 'Quiche maison' }).click();

  await page.getByRole('link', { name: 'Recettes', exact: true }).click();
  await expect(page.getByText('3 recettes', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Quiche aux poireaux' })).toBeVisible();

  await other.getByRole('button', { name: 'Plus d’actions' }).click();
  await expect(other.getByRole('menuitem', { name: /Supprimer|Masquer/ })).toHaveCount(0);
  await other.getByRole('menuitem', { name: 'Revenir à l’originale' }).click();
  await other.getByRole('button', { name: 'Revenir à l’originale' }).last().click();
  await expect(other.getByRole('heading', { name: 'Quiche aux poireaux' })).toBeVisible();
});

test('suivre la base commune sans perdre ses notes', async ({ page }) => {
  await makeAdmin(await createAccount('anne@exemple.fr', 'Anne'));
  await page.goto('/');
  await signIn(page, 'anne@exemple.fr');
  await createHousehold(page);
  await importRecipes(page);
  await openBase(page);
  await page.getByLabel('Fichier du carnet commun').setInputFiles('tests/e2e/recettes-fictives.json');
  await expect(page.getByText('3 recettes importées.')).toBeVisible();

  await openTab(page, 'Carnet');
  await page.getByRole('button', { name: /^Garder .* à jour$/ }).click();
  await expect(page.getByText(/restera|resteront à jour\./)).toBeVisible();
  await expect(page.getByRole('button', { name: /^Garder .* à jour$/ })).toHaveCount(0);

  await page.reload();
  await page.getByRole('link', { name: 'Recettes', exact: true }).click();
  await expect(page.getByText('3 recettes', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Cake au citron' }).click();
  await expect(page.getByRole('button', { name: 'Notes (2)' })).toBeVisible();
  await expect(page.getByText('Faite pour la dernière fois en août 2023')).toBeVisible();
});

test('l’administrateur gère la base sans toucher aux recettes de son foyer', async ({ page }) => {
  await makeAdmin(await createAccount('anne@exemple.fr', 'Anne'));
  await page.goto('/');
  await signIn(page, 'anne@exemple.fr');
  await createHousehold(page);
  await importRecipes(page);

  await page.getByRole('link', { name: 'Cake au citron' }).click();
  await page.getByRole('button', { name: 'Plus d’actions' }).click();
  await expect(page.getByRole('menuitem', { name: 'Modifier' })).toBeVisible();
  await expect(page.getByRole('menuitem', { name: /carnet commun/ })).toHaveCount(0);
  await page.keyboard.press('Escape');

  await openBase(page);
  await page.getByRole('button', { name: 'Ajouter une recette du foyer' }).click();
  await page.getByRole('button', { name: 'Ajouter Cake au citron' }).click();
  await expect(page.getByRole('button', { name: 'Ajouter Cake au citron' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Fermer' }).click();
  await expect(page.getByText('1 recette', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Modifier Cake au citron' }).click();
  await expect(page.getByRole('heading', { name: 'Ta variante' })).toHaveCount(0);
  await page.getByLabel('Titre').fill('Cake d’origine');
  await page.getByRole('button', { name: 'Enregistrer la recette' }).click();
  await expect(page.getByRole('button', { name: 'Modifier Cake d’origine' })).toBeVisible();

  await page.reload();
  await page.getByRole('button', { name: 'Retirer Cake d’origine' }).click();
  await expect(page.getByText('Ta version reste dans ton carnet.')).toBeVisible();
  await page.getByRole('button', { name: 'Retirer du carnet commun' }).click();
  await expect(page.getByText('0 recette', { exact: true })).toBeVisible();

  await page.getByRole('link', { name: 'Recettes', exact: true }).click();
  await expect(page.getByText('3 recettes', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Cake au citron' })).toBeVisible();
});

test('devenir foyers amis, échanger ses recettes, puis se séparer', async ({
  page,
  browser,
  contextOptions,
}) => {
  await openKitchen(page);
  await openTab(page, 'Amis');
  await expect(page.getByText(/y compris les anciennes/)).toBeVisible();
  await page.getByRole('button', { name: 'Créer le lien' }).click();
  const link = await page.getByLabel('Lien pour devenir amis').inputValue();

  await createAccount('bruno@exemple.fr', 'Bruno');
  const other = await newDevice(browser, contextOptions);
  await other.goto(link);
  await signIn(other, 'bruno@exemple.fr');
  await createHousehold(other, 'Les voisins');
  await expect(other.getByRole('heading', { name: 'Devenir amis avec « Chez nous »' })).toBeVisible();
  await expect(other.getByText(/y compris les anciennes/)).toBeVisible();
  await other.getByRole('button', { name: 'Devenir amis' }).click();
  await expect(other.getByText('3 recettes partagées')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Ne plus être amis avec Les voisins' })).toBeVisible();

  await other.getByRole('link', { name: 'Recettes', exact: true }).click();
  await expect(other.getByText('3 recettes', { exact: true })).toBeVisible();
  await other.getByRole('button', { name: 'Nouvelle recette' }).click();
  await other.getByLabel('Titre').fill('Riz au lait');
  await other.getByLabel('Catégorie').fill('Desserts');
  await other.getByLabel('Ingrédient 1', { exact: true }).fill('100 g riz rond de Camargue');
  await other.getByLabel('Étapes', { exact: true }).fill('Laissez cuire 25 min.');
  await other.getByRole('button', { name: 'Enregistrer la recette' }).click();
  await expect(other.getByRole('heading', { name: 'Riz au lait' })).toBeVisible();

  await page.getByRole('link', { name: 'Recettes', exact: true }).click();
  await expect(page.getByText('4 recettes', { exact: true })).toBeVisible();
  await showFriend(page, 'Chez Les voisins');
  await expect(page.getByText('1 recette sur 4')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Riz au lait' })).toBeVisible();
  await page.getByRole('button', { name: 'Tout afficher' }).click();

  await page.getByRole('link', { name: 'Cake au citron' }).click();
  await page.getByRole('button', { name: 'Plus d’actions' }).click();
  await page.getByRole('menuitem', { name: 'Modifier' }).click();
  await page.getByRole('checkbox', { name: 'Garder pour mon foyer' }).click({ force: true });
  await page.getByRole('button', { name: 'Enregistrer la recette' }).click();
  await expect(page.getByRole('heading', { name: 'Cake au citron' })).toBeVisible();

  await other.getByRole('link', { name: 'Recettes', exact: true }).last().click();
  await expect(other.getByText('3 recettes', { exact: true })).toBeVisible();
  await expect(other.getByRole('link', { name: 'Cake au citron' })).toHaveCount(0);
  await other.getByRole('button', { name: 'Ajouter Salade de tomates aux courses' }).click();
  await other.getByRole('link', { name: 'Quiche aux poireaux' }).click();
  await expect(other.getByText('Partagée par Chez nous')).toBeVisible();
  await other.getByRole('button', { name: 'Plus d’actions' }).click();
  await other.getByRole('menuitem', { name: 'Modifier' }).click();
  await expect(other.getByRole('checkbox', { name: 'Garder pour mon foyer' })).toHaveCount(0);
  await other.getByLabel('Titre').fill('Quiche des voisins');
  await other.getByRole('button', { name: 'Enregistrer la recette' }).click();
  await expect(other.getByRole('heading', { name: 'Quiche des voisins' })).toBeVisible();
  await other.getByRole('button', { name: 'Plus d’actions' }).click();
  await expect(other.getByRole('menuitem', { name: 'Revenir à l’originale' })).toBeVisible();
  await other.keyboard.press('Escape');

  await page.getByRole('link', { name: 'Recettes', exact: true }).last().click();
  await expect(page.getByText('4 recettes', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Quiche aux poireaux' })).toBeVisible();
  await openTab(page, 'Amis');
  await page.getByRole('button', { name: 'Ne plus être amis avec Les voisins' }).click();
  await page.getByRole('button', { name: 'Ne plus être amis', exact: true }).last().click();
  await expect(page.getByRole('button', { name: 'Ne plus être amis avec Les voisins' })).toHaveCount(0);
  await page.getByRole('link', { name: 'Recettes', exact: true }).click();
  await expect(page.getByText('3 recettes', { exact: true })).toBeVisible();

  await other.getByRole('link', { name: 'Recettes', exact: true }).last().click();
  await expect(other.getByText('2 recettes', { exact: true })).toBeVisible();
  await expect(other.getByRole('link', { name: 'Quiche des voisins' })).toBeVisible();
  await other.getByRole('link', { name: 'Courses' }).click();
  await expect(other.getByRole('heading', { name: 'Rien à acheter pour l’instant' })).toBeVisible();
});

test('inviter un foyer par e-mail, qui refuse puis accepte', async ({ page, browser, contextOptions }) => {
  await createAccount('bruno@exemple.fr', 'Bruno');
  await openKitchen(page);
  await openTab(page, 'Amis');
  const ask = async () => {
    await page.getByLabel('Son adresse e-mail').fill('Bruno@exemple.fr');
    await page.getByRole('button', { name: 'Envoyer la demande' }).click();
    await expect(page.getByText(/Demande envoyée\./)).toBeVisible();
    await expect(page.getByRole('button', { name: /envoyée à bruno@exemple.fr/ })).toBeVisible();
  };
  await ask();

  const other = await newDevice(browser, contextOptions);
  await other.goto('/');
  await signIn(other, 'bruno@exemple.fr');
  await createHousehold(other, 'Les voisins');
  await expect(other.getByRole('link', { name: /demande reçue/ }).first()).toBeVisible();
  await openTab(other, 'Amis');
  await other.getByRole('button', { name: 'Refuser la demande de Chez nous' }).click();
  await expect(other.getByText('Demandes reçues')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /envoyée à bruno@exemple.fr/ })).toHaveCount(0);

  await ask();
  await other.getByRole('button', { name: 'Accepter la demande de Chez nous' }).click();
  await expect(other.getByText('3 recettes partagées')).toBeVisible();
  await expect(other.getByText('Demandes reçues')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Ne plus être amis avec Les voisins' })).toBeVisible();
  await expect(page.getByRole('button', { name: /envoyée à bruno@exemple.fr/ })).toHaveCount(0);
});

test('changer son mot de passe, puis supprimer son compte', async ({ page, browser, contextOptions }) => {
  await openKitchen(page);
  await openTab(page, 'Réglages');
  await page.getByRole('button', { name: 'Changer le mot de passe' }).click();
  await page.getByLabel('Mot de passe actuel', { exact: true }).fill('faux-123');
  await page.getByLabel('Nouveau mot de passe', { exact: true }).fill('nouveau-123');
  await page.getByLabel('Confirmer le nouveau mot de passe', { exact: true }).fill('nouveau-123');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByText('Mot de passe incorrect.')).toBeVisible();
  await page.getByRole('button', { name: 'Recevoir un lien' }).click();
  await expect(page.getByText(/est parti à anne@exemple.fr/)).toBeVisible();
  await page.getByLabel('Mot de passe actuel', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByText('Mot de passe changé')).toBeVisible();

  await openTab(page, 'Membres');
  await page.getByRole('button', { name: 'Inviter quelqu’un' }).click();
  const link = await page.getByLabel('Lien d’invitation').inputValue();
  await createAccount('bruno@exemple.fr', 'Bruno');
  const other = await newDevice(browser, contextOptions);
  await other.goto(link);
  await signIn(other, 'bruno@exemple.fr');
  await other.getByRole('button', { name: 'Rejoindre le foyer' }).click();
  await expect(page.getByText('Bruno')).toBeVisible();

  await openTab(page, 'Réglages');
  await page.getByRole('button', { name: 'Supprimer mon compte' }).click();
  await expect(page.getByText(/Bruno gérera le foyer/)).toBeVisible();
  await page.getByLabel('Ton mot de passe', { exact: true }).fill('nouveau-123');
  await page.getByRole('button', { name: 'Supprimer définitivement' }).click();
  await expect(page.getByText('Ton compte est supprimé')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Se connecter' })).toBeVisible();
  await expect(other.getByText('3 recettes', { exact: true })).toBeVisible();

  await openTab(other, 'Réglages');
  await other.getByRole('button', { name: 'Supprimer mon compte' }).click();
  await expect(other.getByText(/seront effacées/)).toBeVisible();
  await other.getByLabel('Ton mot de passe', { exact: true }).fill(PASSWORD);
  await other.getByRole('button', { name: 'Supprimer définitivement' }).click();
  await expect(other.getByText('Ton compte est supprimé')).toBeVisible();
  expect(await householdCount()).toBe(0);
  await signIn(other, 'bruno@exemple.fr');
  await expect(other.getByText('E-mail ou mot de passe incorrect.')).toBeVisible();
});

test('partager une recette par lien, l’ajouter à un autre carnet, puis la retirer', async ({
  page,
  browser,
  contextOptions,
}) => {
  await openKitchen(page);
  await page.getByRole('link', { name: 'Cake au citron' }).click();
  await page.getByRole('button', { name: 'Plus d’actions' }).click();
  await page.getByRole('menuitem', { name: 'Partager par lien' }).click();
  await page.getByRole('button', { name: 'Créer le lien' }).click();
  await expect(page.getByRole('button', { name: 'Créer le lien' })).toHaveCount(0);
  if (!(await page.getByLabel('Lien de la recette').isVisible())) {
    await page.getByRole('button', { name: 'Plus d’actions' }).click();
    await page.getByRole('menuitem', { name: 'Partager par lien' }).click();
  }
  const link = await page.getByLabel('Lien de la recette').inputValue();

  const visitor = await newDevice(browser, contextOptions);
  await visitor.goto(link);
  await expect(visitor.getByRole('heading', { name: 'Cake au citron' })).toBeVisible();
  await expect(visitor.getByText('Servir une petite part')).toHaveCount(0);
  await expect(visitor.getByText('au lieu de')).toHaveCount(0);
  await visitor.getByRole('button', { name: 'Signaler cette recette' }).click();
  await expect(visitor.getByText('Merci, cette recette sera vérifiée')).toBeVisible();

  await createAccount('bruno@exemple.fr', 'Bruno');
  await visitor.getByRole('button', { name: 'Ajouter à mon carnet' }).click();
  await visitor.getByRole('link', { name: 'Se connecter' }).click();
  await expect(visitor.getByRole('heading', { name: 'À table !' })).toBeVisible();
  await signIn(visitor, 'bruno@exemple.fr');
  await createHousehold(visitor, 'Les voisins');
  await visitor.getByRole('button', { name: 'Ajouter à mon carnet' }).click();
  await expect(visitor.getByText('Recette ajoutée à ton carnet')).toBeVisible();
  await expect(visitor.getByText('Pas encore cuisinée')).toBeVisible();

  await makeAdmin(await createAccount('chef@exemple.fr', 'Chef'));
  const admin = await newDevice(browser, contextOptions);
  await admin.goto('/');
  await signIn(admin, 'chef@exemple.fr');
  await createHousehold(admin, 'Cuisine');
  await openBase(admin);
  await admin.getByRole('button', { name: 'Garder Cake au citron' }).click();
  await expect(admin.getByRole('heading', { name: 'Recettes signalées' })).toHaveCount(0);

  await page.getByRole('button', { name: 'Ne plus partager' }).click();
  await expect(page.getByText('Le lien ne fonctionne plus')).toBeVisible();
  const late = await newDevice(browser, contextOptions);
  await late.goto(link);
  await expect(late.getByRole('heading', { name: 'Impossible d’ouvrir cette recette' })).toBeVisible();
});
