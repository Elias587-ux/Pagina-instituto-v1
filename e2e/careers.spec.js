const { test, expect } = require('@playwright/test');

// Data comes from scripts/seed.js: 4 careers, 3 in "Formación Docente" (Presencial)
// and 1 in "Tecnología" (Semipresencial).
test.describe('Careers list', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/ingresantes');
    await expect(page.locator('.career-card').first()).toBeVisible();
  });

  test('shows every seeded career and a matching counter', async ({ page }) => {
    await expect(page.locator('.career-card')).toHaveCount(4);
    await expect(page.locator('#careersCount')).toHaveText('4 carreras');
    await expect(page.getByRole('heading', { name: 'Tecnicatura Superior en Desarrollo de Software' })).toBeVisible();
  });

  test('filtering by modality narrows the list and can be reset', async ({ page }) => {
    await page.getByLabel('Modalidad').selectOption('Semipresencial');

    await expect(page.locator('.career-card')).toHaveCount(1);
    await expect(page.locator('#careersCount')).toHaveText('1 carrera');
    await expect(page.locator('.career-card__title')).toHaveText('Tecnicatura Superior en Desarrollo de Software');

    await page.locator('#filtersReset').click();
    await expect(page.locator('.career-card')).toHaveCount(4);
  });

  test('a combination with no matches shows an empty message', async ({ page }) => {
    await page.getByLabel('Modalidad').selectOption('A distancia');

    await expect(page.locator('.career-card')).toHaveCount(0);
    await expect(page.getByText('No hay carreras con esa combinación de filtros')).toBeVisible();
  });
});
