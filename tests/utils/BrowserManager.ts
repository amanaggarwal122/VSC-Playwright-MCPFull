import { chromium, Browser, BrowserContext, Page } from 'playwright';

/**
 * BROWSER MANAGEMENT SOLUTION:
 * 
 * PROBLEM IDENTIFIED:
 * - Multiple tests were trying to launch browsers simultaneously causing conflicts
 * - Race conditions between BeforeAll hooks from different step definition files
 * - Browser was not being closed properly between test runs
 * - Tests were sharing browser state instead of having fresh instances
 * 
 * SOLUTION IMPLEMENTED:
 * - Added forceRelaunch parameter to allow forced browser restart for each test
 * - Added isLaunching flag to prevent race conditions during browser initialization
 * - Enhanced error handling for browser cleanup operations
 * - Implemented singleton pattern with proper lifecycle management
 */

export class BrowserManager {
  private browser: Browser | null = null;
  private context: BrowserContext | null = null;
  private page: Page | null = null;
  private isLaunching: boolean = false; // Prevents race conditions during browser launch

  /**
   * Launch browser with option to force restart
   * @param forceRelaunch - If true, closes existing browser before launching new one
   * 
   * CHANGE MADE: Added forceRelaunch parameter to enable fresh browser for each test
   * This solves the problem of shared browser state between different test scenarios
   */
  async launchBrowser(forceRelaunch: boolean = false): Promise<void> {
    // Close existing browser if force relaunch is requested
    if (forceRelaunch && this.browser) {
      console.log('Force relaunch requested - closing existing browser...');
      await this.closeBrowser();
    }
    
    // Prevent multiple launches unless force relaunch
    if (this.browser || this.isLaunching) {
      console.log('Browser already launched or launching...');
      return;
    }
    
    this.isLaunching = true;
    console.log('Launching browser...');
    
    try {
      // Browser configuration
      this.browser = await chromium.launch({ 
        headless: false,        // Set to true for headless mode
        slowMo: 500,           // Reduced slow motion for faster execution
        timeout: 60000         // Browser launch timeout
      });
      
      // Context configuration
      this.context = await this.browser.newContext({
        viewport: { width: 1280, height: 720 },
        ignoreHTTPSErrors: true,
        permissions: ['geolocation'],
      });
      
      // Page configuration
      this.page = await this.context.newPage();
      this.page.setDefaultTimeout(30000);      // 30 second timeout for actions
      this.page.setDefaultNavigationTimeout(60000);  // 60 second timeout for navigation
      console.log('Browser launched successfully');
    } finally {
      this.isLaunching = false; // Reset flag even if launch fails
    }
  }

  /**
   * Close browser and clean up resources
   * 
   * ENHANCEMENT MADE: Added robust error handling and proper resource cleanup
   * This ensures browser is always closed properly even if errors occur
   */
  async closeBrowser(): Promise<void> {
    try {
      if (this.context) {
        await this.context.close();
        this.context = null;
      }
      if (this.browser) {
        await this.browser.close();
        this.browser = null;
      }
      this.page = null;
      console.log('Browser closed successfully');
    } catch (error) {
      console.log('Error closing browser:', error);
    }
  }

  getPage(): Page {
    if (!this.page) {
      throw new Error('Browser not launched. Call launchBrowser() first.');
    }
    return this.page;
  }

  isLaunched(): boolean {
    return this.browser !== null && this.page !== null;
  }
}

export const browserManager = new BrowserManager();
