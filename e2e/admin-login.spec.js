const { test, expect } = require('@playwright/test');

// Must match the throwaway admin defined in playwright.config.js (TEST_ENV).
const ADMIN = { email: 'admin-test@example.com', password: 'Test-Password-123' };

test.describe('Admin login', () => {
  test('valid credentials redirect to the admin panel', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByRole('heading', { level: 1, name: 'Iniciar sesión' })).toBeVisible();

    await page.getByLabel('Email').fill(ADMIN.email);
    await page.getByLabel('Contraseña').fill(ADMIN.password);
    await page.getByRole('button', { name: 'Ingresar' }).click();

    await expect(page).toHaveURL(/\/admin(#.*)?$/);
    await expect(page).toHaveTitle(/Panel de gestión/);
    await expect(page.getByRole('button', { name: 'Cerrar sesión' })).toBeVisible();
  });

  test('wrong password shows an error and stays on the login page', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Email').fill(ADMIN.email);
    await page.getByLabel('Contraseña').fill('not-the-password');
    await page.getByRole('button', { name: 'Ingresar' }).click();

    await expect(page.getByRole('alert')).toHaveText('Email o contraseña incorrectos');
    await expect(page).toHaveURL(/\/login$/);
  });

  test('empty email is rejected client-side without calling the API', async ({ page }) => {
    const loginRequests = [];
    page.on('request', (req) => {
      if (req.url().includes('/api/') && req.url().includes('login')) loginRequests.push(req.url());
    });

    await page.goto('/login');
    await page.getByLabel('Contraseña').fill(ADMIN.password);
    await page.getByRole('button', { name: 'Ingresar' }).click();

    await expect(page.getByRole('alert')).toHaveText('Ingresá tu email y contraseña.');
    await expect(page.getByLabel('Email')).toBeFocused();
    expect(loginRequests).toEqual([]);
  });

  test('empty password is rejected client-side and focuses the password field', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Email').fill(ADMIN.email);
    await page.getByRole('button', { name: 'Ingresar' }).click();

    await expect(page.getByRole('alert')).toHaveText('Ingresá tu email y contraseña.');
    await expect(page.getByLabel('Contraseña')).toBeFocused();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('an already logged-in user is redirected away from /login', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Email').fill(ADMIN.email);
    await page.getByLabel('Contraseña').fill(ADMIN.password);
    await page.getByRole('button', { name: 'Ingresar' }).click();
    await expect(page).toHaveURL(/\/admin(#.*)?$/);

    // The token is stored in the browser, so visiting /login again must bounce back to /admin.
    await page.goto('/login');
    await expect(page).toHaveURL(/\/admin(#.*)?$/);
  });
});
