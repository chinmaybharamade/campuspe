const { test, expect } = require('@playwright/test');

test.describe('04 - Responsive Design, Performance & Accessibility', () => {
  test('TC-AUTO-10: No horizontal overflow on Desktop (1440px) and Mobile (375px), mobile menu works', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });
    const desktopOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(desktopOverflow).toBe(false);

    await page.setViewportSize({ width: 375, height: 812 });
    await page.waitForTimeout(300);
    const mobileOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(mobileOverflow).toBe(false);

    const menuBtn = page.locator('button[aria-label="Open menu"], button:has-text("Open menu")').first();
    await expect(menuBtn).toBeVisible();
    await menuBtn.click();
    await expect(page.locator('button:has-text("Sign In")').last()).toBeVisible();
  });

  test('TC-AUTO-11: Landing page meets performance budget (TTFB < 1000ms, Load < 5000ms)', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    const metrics = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0];
      return {
        ttfb: nav.responseStart - nav.requestStart,
        loadTime: nav.loadEventEnd - nav.startTime,
      };
    });
    expect(metrics.ttfb).toBeLessThan(1000);
    expect(metrics.loadTime).toBeLessThan(5000);
  });

  test('TC-AUTO-12: Accessibility audit - no empty headings on landing page (BUG-007)', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    const emptyHeadings = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('h1, h2, h3'))
        .filter(h => !h.innerText.trim())
        .map(h => h.tagName);
    });
    // Documented defect BUG-007: Empty H2/H3 elements exist in DOM
    expect(emptyHeadings, `Empty headings found: ${JSON.stringify(emptyHeadings)}`).toEqual([]);
  });
});
