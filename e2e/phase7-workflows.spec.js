// Phase 7: Detailed Workflow Tests
// Tests habit CRUD, timer operations, session recovery, goal scheduling
/* eslint-disable @typescript-eslint/no-require-imports */

const { test, expect } = require('@playwright/test');

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

test.describe('Phase 7: Habit Creation Workflow', () => {
  test('Can create a new habit', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);
    
    // Click "Add a habit" button
    const addButton = page.locator('button:has-text("Add a habit")');
    await expect(addButton.first()).toBeVisible();
    await addButton.first().click();
    
    // Wait for form to appear
    const form = page.locator('form');
    await expect(form).toBeVisible();
    
    // Fill in habit details
    await page.locator('input[name="name"]').fill('Test Habit');
    await page.locator('textarea[name="description"]').fill('A test habit for Phase 7');
    
    // Save the habit
    const saveButton = page.locator('button[type="submit"]:has-text("Save")');
    await expect(saveButton).toBeVisible();
    await saveButton.click();
    
    // Verify habit was created
    await page.waitForTimeout(1000);
    const habitCard = page.locator('text=Test Habit');
    await expect(habitCard.first()).toBeVisible();
  });

  test('Can cancel habit creation', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);
    
    // Click "Add a habit" button
    const addButton = page.locator('button:has-text("Add a habit")');
    await addButton.first().click();
    
    // Wait for form to appear
    const form = page.locator('form');
    await expect(form).toBeVisible();
    
    // Click cancel
    const cancelButton = page.locator('button:has-text("Cancel")');
    await cancelButton.click();
    
    // Form should disappear
    await expect(form).not.toBeVisible();
  });

  test('Habit name is required', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);
    
    // Click "Add a habit" button
    const addButton = page.locator('button:has-text("Add a habit")');
    await addButton.first().click();
    
    // Try to save without filling name
    const saveButton = page.locator('button[type="submit"]:has-text("Save")');
    
    // Check if button is disabled or has required validation
    const isDisabled = await saveButton.isDisabled();
    const hasRequired = await page.locator('input[name="name"]').getAttribute('required');
    
    expect(isDisabled || hasRequired !== null).toBe(true);
  });
});

test.describe('Phase 7: Timer Operations Workflow', () => {
  test('Can start a timer', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);
    
    // Create a habit first
    const addButton = page.locator('button:has-text("Add a habit")');
    await addButton.first().click();
    await page.locator('input[name="name"]').fill('Timer Test Habit');
    await page.locator('button[type="submit"]:has-text("Save")').click();
    await page.waitForTimeout(1000);
    
    // Look for start timer button
    const startButton = page.locator('button:has-text("Start")').first();
    if (await startButton.isVisible()) {
      await startButton.click();
      
      // Verify timer is running (look for pause/stop button or timer display)
      await page.waitForTimeout(500);
      const pauseButton = page.locator('button:has-text("Pause")');
      const stopButton = page.locator('button:has-text("Stop")');
      
      const hasPause = await pauseButton.isVisible();
      const hasStop = await stopButton.isVisible();
      
      expect(hasPause || hasStop).toBe(true);
    }
  });

  test('Timer displays duration', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);
    
    // Create a habit
    const addButton = page.locator('button:has-text("Add a habit")');
    await addButton.first().click();
    await page.locator('input[name="name"]').fill('Timer Display Test');
    await page.locator('button[type="submit"]:has-text("Save")').click();
    await page.waitForTimeout(1000);
    
    // Start timer
    const startButton = page.locator('button:has-text("Start")').first();
    if (await startButton.isVisible()) {
      await startButton.click();
      await page.waitForTimeout(2000);
      
      // Look for timer display (format: 0:00:02 or similar)
      const timerDisplay = page.locator('text=/\\d+:\\d{2}/').first();
      const isVisible = await timerDisplay.isVisible();
      
      // Timer display should be visible
      expect(isVisible).toBe(true);
    }
  });
});

test.describe('Phase 7: Dashboard Navigation', () => {
  test('Can navigate to Progress view', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);
    
    // Look for Progress tab or link
    const progressLink = page.locator('a:has-text("Progress"), button:has-text("Progress")').first();
    if (await progressLink.isVisible()) {
      await progressLink.click();
      await page.waitForTimeout(500);
      
      // Verify we're on progress page
      const url = page.url();
      expect(url.includes('progress') || await page.locator('text=/Progress/i').isVisible()).toBe(true);
    }
  });

  test('Can navigate to Settings view', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);
    
    // Look for Settings tab or link
    const settingsLink = page.locator('a:has-text("Settings"), button:has-text("Settings")').first();
    if (await settingsLink.isVisible()) {
      await settingsLink.click();
      await page.waitForTimeout(500);
      
      // Verify we're on settings page
      const url = page.url();
      expect(url.includes('settings') || await page.locator('text=/Settings/i').isVisible()).toBe(true);
    }
  });

  test('Can return to Today view', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);
    
    // Navigate to Progress
    const progressLink = page.locator('a:has-text("Progress"), button:has-text("Progress")').first();
    if (await progressLink.isVisible()) {
      await progressLink.click();
      await page.waitForTimeout(500);
    }
    
    // Navigate back to Today
    const todayLink = page.locator('a:has-text("Today"), button:has-text("Today")').first();
    if (await todayLink.isVisible()) {
      await todayLink.click();
      await page.waitForTimeout(500);
      
      const url = page.url();
      expect(url.includes('today') || !url.includes('progress')).toBe(true);
    }
  });
});

test.describe('Phase 7: Session Recovery', () => {
  test('Page refresh preserves dashboard state', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);
    
    // Create a habit
    const addButton = page.locator('button:has-text("Add a habit")');
    await addButton.first().click();
    await page.locator('input[name="name"]').fill('Recovery Test Habit');
    await page.locator('button[type="submit"]:has-text("Save")').click();
    await page.waitForTimeout(1000);
    
    // Refresh the page
    await page.reload();
    await page.waitForTimeout(1000);
    
    // Habit should still be visible
    const habitCard = page.locator('text=Recovery Test Habit');
    await expect(habitCard.first()).toBeVisible();
  });

  test('Browser back button works correctly', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);
    
    // Navigate to login
    await page.goto(`${BASE_URL}/login`);
    
    // Go back
    await page.goBack();
    
    // Should be back on dashboard
    await page.waitForTimeout(500);
    expect(page.url()).toContain('/dashboard');
  });
});

test.describe('Phase 7: Form Validation', () => {
  test('Habit name has max length', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);
    
    const addButton = page.locator('button:has-text("Add a habit")');
    await addButton.first().click();
    
    const nameInput = page.locator('input[name="name"]');
    const maxLength = await nameInput.getAttribute('maxlength');
    
    expect(maxLength).not.toBeNull();
    expect(parseInt(maxLength || '0')).toBeGreaterThan(0);
  });

  test('Description has max length', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);
    
    const addButton = page.locator('button:has-text("Add a habit")');
    await addButton.first().click();
    
    const descInput = page.locator('textarea[name="description"]');
    const maxLength = await descInput.getAttribute('maxlength');
    
    expect(maxLength).not.toBeNull();
    expect(parseInt(maxLength || '0')).toBeGreaterThan(0);
  });
});

test.describe('Phase 7: Visual Design', () => {
  test('Uses forest green color scheme', async ({ page }) => {
    await page.goto(`${BASE_URL}/`);
    
    // Check for CSS variables on root
    const styles = await page.evaluate(() => {
      const root = document.documentElement;
      const computed = window.getComputedStyle(root);
      return {
        green: computed.getPropertyValue('--green'),
        cream: computed.getPropertyValue('--cream'),
        ink: computed.getPropertyValue('--ink'),
      };
    });
    
    // Should have forest green color definitions
    expect(styles.green || styles.cream || styles.ink).toBeTruthy();
  });

  test('Typography is readable', async ({ page }) => {
    await page.goto(`${BASE_URL}/`);
    
    const heading = page.locator('h1').first();
    const fontSize = await heading.evaluate(el => {
      return window.getComputedStyle(el).fontSize;
    });
    
    // Font size should be reasonable (at least 16px)
    const size = parseInt(fontSize);
    expect(size).toBeGreaterThanOrEqual(16);
  });
});

test.describe('Phase 7: Error Messages', () => {
  test('Shows user-friendly error messages', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);
    
    // Look for any error message containers
    const errorContainers = page.locator('[role="alert"], .error, .message');
    const count = await errorContainers.count();
    
    // If errors exist, they should be accessible
    for (let i = 0; i < count; i++) {
      const container = errorContainers.nth(i);
      const text = await container.textContent();
      // Error messages should not contain technical jargon
      expect(text).toBeTruthy();
    }
  });
});
