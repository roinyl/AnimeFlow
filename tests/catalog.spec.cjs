const { test, expect } = require('@playwright/test');

test.use({ channel: 'msedge' });

for (const viewport of [{ width: 1366, height: 768 }, { width: 1024, height: 600 }]) {
  test(`catalogue et genres restent accessibles en ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('http://localhost:8081/');
    const genre = page.getByRole('button', { name: 'Slice of Life', exact: true });
    const firstAnime = page.getByRole('button', { name: /Attack on Titan/ }).first();
    await expect(firstAnime).toBeVisible({ timeout: 30000 });
    await expect(genre).toBeInViewport();
    await expect(firstAnime).toBeInViewport({ ratio: 0.5 });
    await genre.click();
    await expect(page.getByRole('button', { name: '✓ Slice of Life', exact: true })).toBeVisible();
  });
}

test('la recherche et le filtre genre fonctionnent ensemble', async ({ page }) => {
  await page.goto('http://localhost:8081/');
  await expect(page.getByRole('link', { name: /Mon compte/ })).toBeVisible({ timeout: 30000 });
  await expect(page.getByRole('textbox', { name: 'Rechercher un anime' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Rechercher un anime' }).fill('Naruto');
  await page.getByRole('button', { name: 'Action', exact: true }).click();
  await expect(page.getByRole('button', { name: '✓ Action', exact: true })).toBeVisible();
  await expect(page.getByText('Naruto', { exact: true }).first()).toBeVisible({ timeout: 30000 });
  await page.getByRole('button', { name: 'Effacer la recherche' }).click();
  await expect(page.getByRole('textbox', { name: 'Rechercher un anime' })).toHaveValue('');
});

test('la navigation ouvre le compte puis la collection', async ({ page }) => {
  test.setTimeout(60000);
  await page.goto('http://localhost:8081/');
  await page.getByRole('link', { name: /Mon compte/ }).click();
  await expect(page).toHaveURL(/\/profile/);
  await expect(page.getByText('Ravi de te revoir')).toBeVisible({ timeout: 30000 });
  await page.getByRole('link', { name: 'Ma collection' }).last().click();
  await expect(page).toHaveURL(/\/collection/);
  await expect(page.getByText('Ta collection t’attend')).toBeVisible({ timeout: 30000 });
});

test('les filtres et la recherche restent utilisables sur téléphone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('http://localhost:8081/');
  await expect(page.getByRole('button', { name: /Attack on Titan/ }).first()).toBeVisible({ timeout: 30000 });
  const search = page.getByRole('textbox', { name: 'Rechercher un anime' });
  await expect(search).toBeVisible();
  await search.fill('Naruto');
  await page.getByRole('button', { name: 'Action', exact: true }).click();
  await expect(page.getByRole('button', { name: '✓ Action', exact: true })).toBeVisible();
  await expect(page.getByText('Naruto', { exact: true }).first()).toBeVisible({ timeout: 30000 });
});

test('une fiche anime est accessible directement et permet de revenir au catalogue', async ({ page }) => {
  test.setTimeout(60000);
  await page.goto('http://localhost:8081/anime/20');
  await expect(page.getByText('Naruto', { exact: true }).last()).toBeVisible({ timeout: 30000 });
  await expect(page.getByText('220 épisodes')).toBeVisible();
  await page.getByRole('button', { name: /Retour au catalogue/ }).click();
  await expect(page).toHaveURL('http://localhost:8081/');
});

test('le compte est accessible et indique si Firebase est absent', async ({ page }) => {
  test.setTimeout(60000);
  await page.goto('http://localhost:8081/profile');
  await expect(page.getByText('Ravi de te revoir')).toBeVisible({ timeout: 30000 });
  if (await page.getByText('Connexion Firebase à finaliser').isVisible()) {
    await page.getByPlaceholder('toi@exemple.fr').fill('test@example.com');
    await page.getByPlaceholder('6 caractères minimum').fill('password123');
    await page.getByRole('button', { name: 'Se connecter', exact: true }).click();
    await expect(page.getByText(/Firebase n’est pas encore configuré/)).toBeVisible();
  } else {
    await expect(page.getByRole('button', { name: 'Se connecter', exact: true })).toBeVisible();
  }
});
