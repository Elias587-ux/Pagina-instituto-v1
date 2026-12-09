const { test, expect } = require('@playwright/test');

test.describe('Home page', () => {
  test('loads with the institutional title and heading', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle(/IES N° 11/);
    await expect(
      page.getByRole('heading', { level: 1, name: /Instituto de Educación Superior N° 11/ })
    ).toBeAttached();
    await expect(page.getByRole('navigation', { name: 'Accesos por perfil' })).toBeVisible();

    // Evidence: always keep a screenshot of the first render.
    await page.screenshot({ path: 'e2e/evidence/home.png', fullPage: true });
  });

  test('does not log console errors on load', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect(errors).toEqual([]);
  });
});
