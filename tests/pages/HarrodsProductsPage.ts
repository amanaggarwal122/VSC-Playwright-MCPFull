import { Page, expect } from '@playwright/test';

// Global storage for product details
interface ProductDetails {
  name: string;
  price: string;
  size: string;
}

let productContext: ProductDetails = {
  name: '',
  price: '',
  size: ''
};

export { productContext };

export class HarrodsProductsPage {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // Locators
  private womenCategoryLink = 'a:has-text("Women"), nav a:has-text("Women"), [href*="women"]';
  private newArrivalLink = 'a:has-text("New Arrival"), a:has-text("New Arrivals"), [href*="new-arrival"], [href*="new-arrivals"]';
  private productItems = '.product-item, .product-card, [data-testid*="product"], .product-tile';
  private productLinks = 'a[href*="/product/"], .product-link, .product-item a';

  async clickWomenCategory(): Promise<void> {
    try {
      console.log('Looking for Women category link...');
      
      const womenSelectors = [
        'a:has-text("Women")',
        'nav a:has-text("Women")',
        '[href*="women"]',
        'button:has-text("Women")',
        '.nav-item:has-text("Women")',
        '.menu-item:has-text("Women")',
        '[data-testid*="women"]',
        '[aria-label*="Women"]'
      ];

      for (const selector of womenSelectors) {
        const element = this.page.locator(selector).first();
        if (await element.isVisible({ timeout: 3000 }).catch(() => false)) {
          console.log(`Found Women category: ${selector}`);
          await element.click();
          await this.page.waitForLoadState('domcontentloaded', { timeout: 15000 });
          await this.page.waitForTimeout(3000);
          console.log('Successfully clicked Women category');
          return;
        }
      }

      throw new Error('Women category link not found');
    } catch (error) {
      console.log('Could not find Women category:', error);
      await this.page.screenshot({ path: 'women-category-error.png' });
      throw error;
    }
  }

  async clickNewArrival(): Promise<void> {
    try {
      console.log('Looking for New Arrival link...');
      
      const newArrivalSelectors = [
        'a:has-text("New Arrival")',
        'a:has-text("New Arrivals")',
        'nav a:has-text("New Arrival")',
        'nav a:has-text("New Arrivals")',
        '[href*="new-arrival"]',
        '[href*="new-arrivals"]',
        'button:has-text("New Arrival")',
        'button:has-text("New Arrivals")',
        '.nav-item:has-text("New Arrival")',
        '.menu-item:has-text("New Arrival")',
        '[data-testid*="new-arrival"]',
        '[aria-label*="New Arrival"]'
      ];

      for (const selector of newArrivalSelectors) {
        const element = this.page.locator(selector).first();
        if (await element.isVisible({ timeout: 5000 }).catch(() => false)) {
          console.log(`Found New Arrival link: ${selector}`);
          await element.click();
          await this.page.waitForLoadState('domcontentloaded', { timeout: 15000 });
          await this.page.waitForTimeout(3000);
          console.log('Successfully clicked New Arrival');
          return;
        }
      }

      throw new Error('New Arrival link not found');
    } catch (error) {
      console.log('Could not find New Arrival:', error);
      await this.page.screenshot({ path: 'new-arrival-error.png' });
      throw error;
    }
  }

  async verifyOnProductsPage(): Promise<void> {
    try {
      console.log('Verifying we are on products page...');
      
      // Wait for page to load
      await this.page.waitForTimeout(3000);
      
      const url = this.page.url();
      const title = await this.page.title();
      
      console.log(`Current URL: ${url}`);
      console.log(`Page title: ${title}`);
      
      // Check for product page indicators
      const productPageIndicators = [
        '.product-item',
        '.product-card',
        '.product-tile',
        '.product-grid',
        '[data-testid*="product"]',
        '.product-list',
        '.category-products'
      ];

      let foundProducts = false;
      for (const indicator of productPageIndicators) {
        const count = await this.page.locator(indicator).count();
        if (count > 0) {
          console.log(`Found ${count} products with selector: ${indicator}`);
          foundProducts = true;
          break;
        }
      }

      if (!foundProducts) {
        // Check URL and title for product page indicators
        if (url.toLowerCase().includes('women') || 
            url.toLowerCase().includes('product') || 
            url.toLowerCase().includes('category') ||
            title.toLowerCase().includes('women') ||
            title.toLowerCase().includes('products')) {
          console.log('Products page verified based on URL/title');
          return;
        }
        
        await this.page.screenshot({ path: 'products-page-verification-error.png' });
        throw new Error('Could not verify products page');
      }

      console.log('Successfully verified we are on products page');
    } catch (error) {
      console.log('Products page verification failed:', error);
      throw error;
    }
  }

  async clickRandomProduct(): Promise<void> {
    try {
      console.log('Looking for products to click...');
      
      // Wait for products to load
      await this.page.waitForTimeout(3000);
      
      const productSelectors = [
        'a[href*="/product/"]',
        '.product-item a',
        '.product-card a',
        '.product-tile a',
        '.product-link',
        '[data-testid*="product"] a',
        '.product-name a',
        '.product-title a'
      ];

      let productLinks: any[] = [];
      
      for (const selector of productSelectors) {
        const elements = await this.page.locator(selector).all();
        if (elements.length > 0) {
          console.log(`Found ${elements.length} products with selector: ${selector}`);
          productLinks = elements;
          break;
        }
      }

      if (productLinks.length === 0) {
        await this.page.screenshot({ path: 'no-products-found.png' });
        throw new Error('No product links found');
      }

      // Select a random product (but not the first one to avoid issues)
      const randomIndex = Math.floor(Math.random() * Math.min(productLinks.length, 10)) + 1;
      const selectedProduct = productLinks[Math.min(randomIndex, productLinks.length - 1)];
      
      console.log(`Selecting product ${randomIndex + 1} out of ${productLinks.length}`);
      
      // Try to get product name before clicking
      try {
        const productName = await selectedProduct.textContent() || 
                          await selectedProduct.getAttribute('title') ||
                          await selectedProduct.getAttribute('aria-label') ||
                          'Unknown Product';
        productContext.name = productName.trim();
        console.log(`Selected product: ${productContext.name}`);
      } catch (e) {
        console.log('Could not get product name before clicking');
      }
      
      await selectedProduct.click();
      await this.page.waitForLoadState('domcontentloaded', { timeout: 15000 });
      await this.page.waitForTimeout(3000);
      
      console.log('Successfully clicked on random product');
    } catch (error) {
      console.log('Could not click random product:', error);
      await this.page.screenshot({ path: 'click-product-error.png' });
      throw error;
    }
  }

  async clickGianvitoRossiProduct(): Promise<void> {
    try {
      console.log('Looking for Gianvito Rossi product...');
      
      // Wait for products to load
      await this.page.waitForTimeout(3000);
      
      // Multiple selectors to find Gianvito Rossi product
      const gianvitoSelectors = [
        'a:has-text("Gianvito Rossi")',
        '[title*="Gianvito Rossi"]',
        '[aria-label*="Gianvito Rossi"]',
        '.product-item:has-text("Gianvito Rossi") a',
        '.product-card:has-text("Gianvito Rossi") a',
        '.product-tile:has-text("Gianvito Rossi") a',
        '[data-testid*="product"]:has-text("Gianvito Rossi") a',
        'h1:has-text("Gianvito Rossi"), h2:has-text("Gianvito Rossi"), h3:has-text("Gianvito Rossi")',
        '.product-name:has-text("Gianvito Rossi")',
        '.product-title:has-text("Gianvito Rossi")'
      ];

      let gianvitoProduct = null;
      
      for (const selector of gianvitoSelectors) {
        const elements = await this.page.locator(selector).all();
        if (elements.length > 0) {
          console.log(`Found ${elements.length} Gianvito Rossi products with selector: ${selector}`);
          // Try to find one that's actually clickable (is a link or has a link parent)
          for (const element of elements) {
            try {
              // Check if it's a link or find the closest link
              let linkElement = element;
              if (await element.getAttribute('href') === null) {
                // Not a link, try to find parent or child link
                const parentLink = element.locator('xpath=ancestor::a[1]');
                const childLink = element.locator('a').first();
                
                if (await parentLink.count() > 0) {
                  linkElement = parentLink;
                } else if (await childLink.count() > 0) {
                  linkElement = childLink;
                }
              }
              
              if (await linkElement.isVisible({ timeout: 2000 }).catch(() => false)) {
                gianvitoProduct = linkElement;
                console.log(`Found clickable Gianvito Rossi product with selector: ${selector}`);
                break;
              }
            } catch (e) {
              continue;
            }
          }
          if (gianvitoProduct) break;
        }
      }

      if (!gianvitoProduct) {
        console.log('Gianvito Rossi product not found, taking screenshot...');
        await this.page.screenshot({ path: 'gianvito-product-not-found.png' });
        throw new Error('Gianvito Rossi product not found');
      }

      // Set the expected product context
      productContext.name = 'Gianvito Rossi';
      productContext.price = '$920.00';
      console.log(`Selected specific product: ${productContext.name} - Expected price: ${productContext.price}`);
      
      await gianvitoProduct.click();
      await this.page.waitForLoadState('domcontentloaded', { timeout: 15000 });
      await this.page.waitForTimeout(3000);
      
      console.log('Successfully clicked on Gianvito Rossi product');
    } catch (error) {
      console.log('Could not click Gianvito Rossi product:', error);
      await this.page.screenshot({ path: 'click-gianvito-product-error.png' });
      throw error;
    }
  }
}
