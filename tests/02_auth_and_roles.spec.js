const { test, expect } = require('@playwright/test');

test.describe('02 - Authentication & Role Selection', () => {
  test('TC-AUTO-04: Sign In modal validation and invalid credentials error handling', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.locator('button:has-text("Sign In")').first().click();

    const submitBtn = page.locator('button[type="submit"].si-primary');
    await expect(submitBtn).toBeVisible();
    await expect(submitBtn).toBeDisabled();

    // Invalid email + short password keeps submit disabled
    await page.fill('input[type="email"]', 'invalid-email');
    await page.fill('input[type="password"]', '123');
    await expect(submitBtn).toBeDisabled();

    // Valid-format email + password enables submit and shows API error on wrong creds
    await page.fill('input[type="email"]', 'qa-nonexistent@campuspe.test');
    await page.fill('input[type="password"]', 'WrongPassword123!');
    await expect(submitBtn).toBeEnabled();
    await submitBtn.click();

    await expect(page.locator('body')).toContainText('Email or password is incorrect.');
  });

  test('TC-AUTO-05: Forgot Password modal opens from Sign In and displays 6-digit code prompt', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.locator('button:has-text("Sign In")').first().click();
    await page.locator('button:has-text("Forgot password?")').click();

    await expect(page.locator('body')).toContainText('Reset Password');
    await expect(page.locator('body')).toContainText('6-digit code');
    await expect(page.locator('button:has-text("Send Code")')).toBeVisible();
  });

  test('TC-AUTO-06: Sign Up role selection routes Candidate, College, and Hiring flows', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.locator('button:has-text("Sign Up")').first().click();

    // Verify all 3 role cards exist
    await expect(page.locator('button.au-role:has-text("Candidate")').first()).toBeVisible();
    await expect(page.locator('button.au-role:has-text("I Represent a College")').first()).toBeVisible();
    await expect(page.locator('button.au-role:has-text("I’m Hiring")').first()).toBeVisible();

    // Candidate opens registration form with disabled submit until valid & terms checked
    await page.locator('button.au-role:has-text("Candidate")').first().click();
    const createBtn = page.locator('button[type="submit"]:has-text("Create Account")');
    await expect(createBtn).toBeVisible();
    await expect(createBtn).toBeDisabled();

    // College role routes to /coming-soon/college
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.locator('button:has-text("Sign Up")').first().click();
    await page.locator('button.au-role:has-text("I Represent a College")').first().click();
    await expect(page).toHaveURL(/\/coming-soon\/college/);

    // Hiring role routes to /coming-soon/company
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.locator('button:has-text("Sign Up")').first().click();
    await page.locator('button.au-role:has-text("I’m Hiring")').first().click();
    await expect(page).toHaveURL(/\/coming-soon\/company/);
  });
});
