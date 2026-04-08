import { test, expect } from '@playwright/test';

test.describe('Navigation', () => {
  test('home page redirects to login or dashboard', async ({ page }) => {
    await page.goto('/');
    const url = page.url();
    expect(url.includes('/login') || url.includes('/dashboard')).toBe(true);
  });

  test('404 page shows for unknown routes', async ({ page }) => {
    await page.goto('/nonexistent-page-xyz');
    await expect(page.getByText(/not found|404/i)).toBeVisible();
  });
});
