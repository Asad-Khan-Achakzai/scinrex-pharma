import { expect, test } from '@playwright/test';

test.describe('Scinrex Pharma website', () => {
  test('homepage and catalogue are reachable', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('banner')).toBeVisible();
    await expect(page.locator('#main')).toBeVisible();

    await page.goto('/products');
    await expect(page.getByRole('heading', { name: 'Products', level: 1 })).toBeVisible();
  });

  test('product detail pages render composition and identity', async ({ page }) => {
    await page.goto('/products/nervixa');
    await expect(page.getByRole('heading', { name: 'Nervixa', level: 1 })).toBeVisible();
    await expect(page.locator('[data-product-id="m9c3x"]')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Composition' })).toBeVisible();
  });

  test('QR redirects resolve to the product page', async ({ request }) => {
    const response = await request.get('/q/m9c3x', { maxRedirects: 0 });
    // Next.js may emit 307 (temporary) or, on some hosts, 308.
    expect([307, 308, 302]).toContain(response.status());
    const location = response.headers()['location'] ?? response.headers().location ?? '';
    expect(location).toContain('/products/nervixa');
  });

  test('contact page shows the form', async ({ page }) => {
    await page.goto('/contact');
    await expect(page.getByRole('heading', { name: 'Contact', level: 1 })).toBeVisible();
    await expect(page.getByLabel('Name')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Send message' })).toBeVisible();
  });

  test('unknown routes render the 404 page', async ({ page }) => {
    const response = await page.goto('/products/does-not-exist');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  });
});
