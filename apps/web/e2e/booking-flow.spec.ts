import { test, expect } from '@playwright/test';

test.describe('Hotel Booking Platform E2E', () => {
  test('homepage, search, hotel detail, and booking flow render', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    await page.goto('/hotels');
    await expect(page.getByText('Explore Hotels & Resorts')).toBeVisible();

    await page.goto('/booking');
    await expect(page.getByText('Complete Your Booking')).toBeVisible();

    await page.goto('/login');
    await expect(page.getByText('Welcome back')).toBeVisible();

    await page.goto('/admin');
    await expect(page.getByText('Admin Overview')).toBeVisible();

    await page.goto('/partner');
    await expect(page.getByText('Partner Overview')).toBeVisible();
  });
});
