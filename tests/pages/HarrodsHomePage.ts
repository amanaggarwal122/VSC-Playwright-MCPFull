import { Page, expect } from '@playwright/test';

export class HarrodsHomePage {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // Locators
  private signInRegisterButton = 'button:has-text("Sign in"), a:has-text("Sign in"), [data-testid*="sign"], [aria-label*="sign"]';

  async navigateToHarrods(url: string): Promise<void> {
    console.log(`Navigating to: ${url}`);
    try {
      await this.page.goto(url, { 
        waitUntil: 'domcontentloaded',
        timeout: 60000 
      });
      
      // Wait for page to be fully loaded
      await this.page.waitForTimeout(3000);
      
      // Handle cookie consent dialog
      await this.handleCookieConsent();
      
      console.log('Successfully navigated to Harrods website');
    } catch (error) {
      console.error('Navigation failed:', error);
      throw error;
    }
  }

  async handleCookieConsent(): Promise<void> {
    try {
      console.log('Checking for cookie consent dialog...');
      
      // Wait for cookie dialog to appear and then close it
      const cookieSelectors = [
        'span:has-text("Agree and close")',
        'button:has-text("Agree and close")',
        'span:has-text("Accept")',
        'button:has-text("Accept")',
        'span:has-text("Accept All")',
        'button:has-text("Accept All")',
        '[data-testid*="cookie"]',
        '[aria-label*="cookie"]'
      ];

      for (const selector of cookieSelectors) {
        const element = this.page.locator(selector).first();
        if (await element.isVisible({ timeout: 5000 }).catch(() => false)) {
          console.log(`Found cookie consent: ${selector}`);
          await element.click();
          await this.page.waitForTimeout(1000); // Wait for dialog to close
          console.log('Cookie consent handled successfully');
          return;
        }
      }
      
      console.log('No cookie consent dialog found');
    } catch (error) {
      console.log('Could not handle cookie consent:', error);
      // Don't throw error - continue with test
    }
  }

  async getPageTitle(): Promise<string> {
    return await this.page.title();
  }

  async verifyPageTitle(): Promise<void> {
    const title = await this.getPageTitle();
    expect(title).toContain('Harrods');
  }

  async clickSignInRegister(): Promise<void> {
    // Wait for page to load and try multiple possible selectors
    await this.page.waitForTimeout(2000);
    
    try {
      // Try common sign in button patterns
      const signInSelectors = [
        'button:has-text("Sign in")',
        'a:has-text("Sign in")',
        'button:has-text("Register")',
        'a:has-text("Register")',
        '[data-testid*="sign"]',
        '[aria-label*="sign"]',
        '.sign-in',
        '.register',
        'button[class*="sign"]',
        'a[class*="sign"]'
      ];

      for (const selector of signInSelectors) {
        const element = this.page.locator(selector).first();
        if (await element.isVisible({ timeout: 1000 }).catch(() => false)) {
          await element.click();
          return;
        }
      }

      // If no specific sign in button found, look for any clickable element with sign/register text
      await this.page.click('text=/sign.*in|register/i');
    } catch (error) {
      console.log('Could not find sign in button, trying alternative approach...');
      // Fallback: take screenshot for debugging
      await this.page.screenshot({ path: 'debug-homepage.png' });
      throw new Error('Sign in/Register button not found');
    }
    
    // Wait for navigation to complete after clicking sign in
    console.log('Waiting for navigation after clicking sign in...');
    await this.page.waitForLoadState('domcontentloaded', { timeout: 10000 });
  }
}
