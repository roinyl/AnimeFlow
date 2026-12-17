const { test, expect } = require('@playwright/test');

test.use({ channel: 'msedge' });

test('la navigation est séparée et le thème reste actif après navigation et actualisation', async ({ page }) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('http://localhost:8081/');
  const themeSwitch = page.getByRole('switch', { name: 'Mode sombre' });
  await expect(themeSwitch).toBeVisible({ timeout: 30000 });
  const links = ['Découvrir', 'Ma watchlist', 'Ma collection', 'Mon compte'].map((name) => page.getByRole('link', { name, exact: true }));
  const positions = await Promise.all(links.map((link) => link.boundingBox()));
  await expect(links[0]).toHaveCSS('border-top-width', '1px');
  for (let i = 0; i < positions.length - 1; i++) {
    expect(positions[i]).not.toBeNull();
    expect(positions[i].x + positions[i].width).toBeLessThan(positions[i + 1].x);
  }
  await expect(themeSwitch).not.toBeChecked();
  await themeSwitch.click();
  await expect(themeSwitch).toBeChecked();
  const searchSurface = page.getByRole('textbox', { name: 'Rechercher un anime' }).locator('..');
  await expect(searchSurface).toHaveCSS('background-color', 'rgb(17, 20, 32)');
  await links[1].click();
  await expect(page).toHaveURL(/\/watchlist/);
  await expect(page.getByRole('switch', { name: 'Mode sombre' })).toBeChecked();
  await page.reload();
  await expect(page.getByRole('switch', { name: 'Mode sombre' })).toBeChecked({ timeout: 15000 });
  await page.getByRole('link', { name: 'Mon compte', exact: true }).last().click();
  await expect(page).toHaveURL(/\/profile/);
  await expect(page.getByPlaceholder('toi@exemple.fr')).toHaveCSS('background-color', 'rgb(17, 20, 32)', { timeout: 30000 });
  await page.getByRole('switch', { name: 'Mode sombre' }).last().click();
  await expect(page.getByRole('switch', { name: 'Mode sombre' }).last()).not.toBeChecked();
});

test('le switch et les onglets restent accessibles sur téléphone', async ({ page }) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('http://localhost:8081/');
  const themeSwitch = page.getByRole('switch', { name: 'Mode sombre' });
  await expect(themeSwitch).toBeVisible({ timeout: 30000 });
  await expect(page.getByRole('tab', { name: /Watchlist/ })).toBeVisible();
  await themeSwitch.click();
  await expect(themeSwitch).toBeChecked();
  await page.getByRole('tab', { name: /Watchlist/ }).click();
  await expect(page).toHaveURL(/\/watchlist/);
  await expect(page.getByRole('switch', { name: 'Mode sombre' })).toBeChecked();
});
