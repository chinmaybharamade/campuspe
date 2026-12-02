const { test, expect } = require('@playwright/test');

test.describe('01 - Landing Page & Navigation', () => {
  test('TC-AUTO-01: Landing page loads with HTTP 200, expected title, and primary CTAs', async ({ page }) => {
    const consoleErrors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    const response = await page.goto('/', { waitUntil: 'networkidle' });
    expect(response.status()).toBe(200);
    await expect(page).toHaveTitle(/CampusPe/i);
    await expect(page.locator('h1')).toContainText('Connect 10X Faster.');

    // Primary nav & hero actions visible
    await expect(page.locator('button:has-text("Sign In")').first()).toBeVisible();
    await expect(page.locator('button:has-text("Sign Up")').first()).toBeVisible();
    await expect(page.locator('button:has-text("Explore Jobs")').first()).toBeVisible();

    expect(consoleErrors, 'No console errors on landing page').toEqual([]);
  });

  test('TC-AUTO-02: Hero & CTA navigation routes to /jobs and /coming-soon/college', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    // Explore opportunities CTA -> /jobs
    await page.locator('button:has-text("Explore opportunities")').first().click();
    await expect(page).toHaveURL(/\/jobs/);
    await expect(page.locator('h1')).toContainText('Job Search');

    // Navigate back home and test Join Waitlist -> /coming-soon/college
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.locator('button:has-text("Join Waitlist")').first().click();
    await expect(page).toHaveURL(/\/coming-soon\/college/);
    await expect(page.locator('body')).toContainText('CampusPe for College');
  });

  test('TC-AUTO-03: Detect broken image assets on landing page (BUG-004)', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    const brokenImages = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('img'))
        .filter(img => !img.complete || img.naturalWidth === 0)
        .map(img => ({ src: img.src, alt: img.alt }));
    });

    // Documented defect BUG-004: iPhone 12 Pro.webp fails to load.
    // Assert zero broken images so CI catches regressions (expected to FAIL until BUG-004 is fixed).
    expect(brokenImages, `Broken images found: ${JSON.stringify(brokenImages)}`).toEqual([]);
  });
});
