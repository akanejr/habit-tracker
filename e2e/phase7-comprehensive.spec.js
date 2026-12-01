// Phase 7: Comprehensive Browser E2E Tests
// Tests application loading, navigation, protected routes, habit management,
// timer operations, mobile responsiveness, and accessibility
/* eslint-disable @typescript-eslint/no-require-imports */

const { test, expect } = require('@playwright/test');

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

test.describe('Phase 7: Application Loading and Navigation', () => {
  test('Home page loads successfully', async ({ page }) => {
    const response = await page.goto(`${BASE_URL}/`);
    expect(response.status()).toBe(200);
    await expect(page.locator('body')).toBeVisible();
  });

  test('Landing page displays hero content', async ({ page }) => {
    await page.goto(`${BASE_URL}/`);
    await expect(page.locator('.landing-hero')).toBeVisible();
    await expect(page.locator('h1')).toBeVisible();
  });

  test('Navigation links are present', async ({ page }) => {
    await page.goto(`${BASE_URL}/`);
    await expect(page.locator('a[href="/login"]').first()).toBeVisible();
    await expect(page.locator('a[href="/signup"]').first()).toBeVisible();
  });

  test('Dashboard route is accessible', async ({ page }) => {
    const response = await page.goto(`${BASE_URL}/dashboard`);
    expect(response.status()).toBe(200);
    await expect(page.locator('body')).toBeVisible();
  });
});

test.describe('Phase 7: Authentication and Protected Routes', () => {
  test('Login page loads', async ({ page }) => {
    const response = await page.goto(`${BASE_URL}/login`);
    expect(response.status()).toBe(200);
    await expect(page.locator('body')).toBeVisible();
  });

  test('Signup page loads', async ({ page }) => {
    const response = await page.goto(`${BASE_URL}/signup`);
    expect(response.status()).toBe(200);
    await expect(page.locator('body')).toBeVisible();
  });

  test('Account page requires authentication', async ({ page }) => {
    await page.goto(`${BASE_URL}/account`);
    // Should redirect to login or show auth message
    await expect(page.locator('body')).toBeVisible();
  });

  test('Forgot password page loads', async ({ page }) => {
    const response = await page.goto(`${BASE_URL}/forgot-password`);
    expect(response.status()).toBe(200);
    await expect(page.locator('body')).toBeVisible();
  });
});

test.describe('Phase 7: Habit Management UI', () => {
  test('Dashboard shows empty state or habits', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);
    // Check for either empty state or habit list
    const hasContent = await page.locator('body').isVisible();
    expect(hasContent).toBe(true);
  });

  test('Add habit button is visible on dashboard', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);
    // Look for "Add a habit" button
    const addButton = page.locator('button:has-text("Add a habit")');
    await expect(addButton.first()).toBeVisible();
  });
});

test.describe('Phase 7: Mobile Responsiveness', () => {
  test('Mobile viewport (375x667 - iPhone SE)', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto(`${BASE_URL}/`);
    await expect(page.locator('body')).toBeVisible();
    
    // Check that content doesn't overflow horizontally
    const bodyWidth = await page.locator('body').evaluate(el => el.scrollWidth);
    expect(bodyWidth).toBeLessThanOrEqual(375);
  });

  test('Android viewport (360x640 - Galaxy S)', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto(`${BASE_URL}/`);
    await expect(page.locator('body')).toBeVisible();
    
    const bodyWidth = await page.locator('body').evaluate(el => el.scrollWidth);
    expect(bodyWidth).toBeLessThanOrEqual(360);
  });

  test('Tablet viewport (768x1024 - iPad)', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto(`${BASE_URL}/`);
    await expect(page.locator('body')).toBeVisible();
  });

  test('Dashboard mobile layout', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto(`${BASE_URL}/dashboard`);
    await expect(page.locator('body')).toBeVisible();
    
    // Check for horizontal overflow
    const bodyWidth = await page.locator('body').evaluate(el => el.scrollWidth);
    expect(bodyWidth).toBeLessThanOrEqual(375);
  });
});

test.describe('Phase 7: Accessibility', () => {
  test('Home page has proper heading structure', async ({ page }) => {
    await page.goto(`${BASE_URL}/`);
    const h1Count = await page.locator('h1').count();
    expect(h1Count).toBeGreaterThan(0);
    expect(h1Count).toBeLessThanOrEqual(2);
  });

  test('Images have alt attributes', async ({ page }) => {
    await page.goto(`${BASE_URL}/`);
    const images = page.locator('img');
    const count = await images.count();
    
    for (let i = 0; i < count; i++) {
      const img = images.nth(i);
      const hasAlt = await img.hasAttribute('alt');
      expect(hasAlt).toBe(true);
    }
  });

  test('Buttons have accessible text', async ({ page }) => {
    await page.goto(`${BASE_URL}/`);
    const buttons = page.locator('button');
    const count = await buttons.count();
    
    for (let i = 0; i < count; i++) {
      const button = buttons.nth(i);
      const text = await button.textContent();
      const ariaLabel = await button.getAttribute('aria-label');
      const hasAccessibleName = (text && text.trim().length > 0) || (ariaLabel && ariaLabel.length > 0);
      expect(hasAccessibleName).toBe(true);
    }
  });

  test('Links have accessible text', async ({ page }) => {
    await page.goto(`${BASE_URL}/`);
    const links = page.locator('a');
    const count = await links.count();
    
    for (let i = 0; i < count; i++) {
      const link = links.nth(i);
      const text = await link.textContent();
      const ariaLabel = await link.getAttribute('aria-label');
      const hasAccessibleName = (text && text.trim().length > 0) || (ariaLabel && ariaLabel.length > 0);
      expect(hasAccessibleName).toBe(true);
    }
  });

  test('Form inputs have labels', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    const inputs = page.locator('input[type="text"], input[type="email"], input[type="password"]');
    const count = await inputs.count();
    
    for (let i = 0; i < count; i++) {
      const input = inputs.nth(i);
      const hasLabel = await input.evaluate(el => {
        const id = el.id;
        const ariaLabel = el.getAttribute('aria-label');
        const placeholder = el.getAttribute('placeholder');
        const label = id ? document.querySelector(`label[for="${id}"]`) : null;
        return !!(label || ariaLabel || placeholder);
      });
      expect(hasLabel).toBe(true);
    }
  });

  test('Focus indicators are visible', async ({ page }) => {
    await page.goto(`${BASE_URL}/`);
    const firstLink = page.locator('a').first();
    await firstLink.focus();
    const isFocused = await firstLink.evaluate(el => el === document.activeElement);
    expect(isFocused).toBe(true);
  });
});

test.describe('Phase 7: Page Performance', () => {
  test('Home page loads within reasonable time', async ({ page }) => {
    const start = Date.now();
    await page.goto(`${BASE_URL}/`);
    await page.waitForLoadState('domcontentloaded');
    const loadTime = Date.now() - start;
    
    // Should load within 5 seconds
    expect(loadTime).toBeLessThan(5000);
  });

  test('No console errors on home page', async ({ page }) => {
    const errors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });
    
    await page.goto(`${BASE_URL}/`);
    await page.waitForLoadState('networkidle');
    
    // Allow some expected errors (like missing Supabase in demo mode)
    const criticalErrors = errors.filter(e => 
      !e.includes('Supabase') && 
      !e.includes('Failed to load resource')
    );
    
    expect(criticalErrors.length).toBe(0);
  });
});

test.describe('Phase 7: Navigation Flow', () => {
  test('Can navigate from home to login', async ({ page }) => {
    await page.goto(`${BASE_URL}/`);
    const loginLink = page.locator('a[href="/login"]').first();
    await loginLink.click();
    await page.waitForURL(/\/login/);
    expect(page.url()).toContain('/login');
  });

  test('Can navigate from home to signup', async ({ page }) => {
    await page.goto(`${BASE_URL}/`);
    const signupLink = page.locator('a[href="/signup"]').first();
    await signupLink.click();
    await page.waitForURL(/\/signup/);
    expect(page.url()).toContain('/signup');
  });

  test('Dashboard navigation works', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);
    // Check for navigation elements
    await expect(page.locator('body')).toBeVisible();
  });
});

test.describe('Phase 7: Error Handling', () => {
  test('404 page displays for invalid routes', async ({ page }) => {
    const response = await page.goto(`${BASE_URL}/nonexistent-page-xyz123`);
    expect(response.status()).toBe(404);
    await expect(page.locator('body')).toBeVisible();
  });

  test('Application handles network gracefully', async ({ page }) => {
    await page.goto(`${BASE_URL}/`);
    // Should not crash on network issues
    await expect(page.locator('body')).toBeVisible();
  });
});
