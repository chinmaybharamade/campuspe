const { test, expect } = require('@playwright/test');

test.describe('03 - Routing, SPA Fallback & 404 Handling', () => {
  test('TC-AUTO-07: Direct navigation / refresh on /coming-soon/college should return 200 (BUG-001)', async ({ page }) => {
    const resp = await page.goto('/coming-soon/college', { waitUntil: 'domcontentloaded' });
    // Documented defect BUG-001: Server returns HTTP 404 blank page on direct load/refresh
    expect(resp.status(), 'Expected HTTP 200 SPA fallback for /coming-soon/college').toBe(200);
  });

  test('TC-AUTO-08: Unknown route should render a user-friendly 404 page instead of blank screen (BUG-002)', async ({ page }) => {
    const resp = await page.goto('/non-existent-route-qa-check', { waitUntil: 'domcontentloaded' });
    expect(resp.status()).toBe(404);
    const bodyText = (await page.locator('body').innerText()).trim();
    // Documented defect BUG-002: Body is completely empty on 404
    expect(bodyText.length, '404 page should display helpful error message & navigation').toBeGreaterThan(20);
  });

  test('TC-AUTO-09: /jobs page renders Job Search UI and filter controls', async ({ page }) => {
    await page.goto('/jobs', { waitUntil: 'networkidle' });
    await expect(page.locator('h1')).toContainText('Job Search');
    await expect(page.locator('input[placeholder="Location"]')).toBeVisible();
    await expect(page.locator('input[placeholder="Ask CampusPe anything..."]')).toBeVisible();
    await expect(page.locator('button:has-text("Full-Time")')).toBeVisible();
    await expect(page.locator('button:has-text("Internship")')).toBeVisible();
  });
});
