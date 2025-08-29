import { Page, expect } from '@playwright/test';
import { productContext } from './HarrodsProductsPage';

export class HarrodsProductDetailPage {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // Locators
  private productNameSelector = '.product-name, .product-title, h1, [data-testid*="product-name"]';
  private productPriceSelector = '.price, .product-price, [data-testid*="price"], .cost';
  private sizeSelector = 'select[name*="size"], .size-option, .size-selector, [data-testid*="size"]';
  private addToBagButton = 'button:has-text("Add to Bag"), button:has-text("Add to Cart"), [data-testid*="add-to-bag"]';
  private basketIcon = '.basket, .cart, .bag, [data-testid*="basket"], [data-testid*="cart"]';

  async verifyProductDetailPage(): Promise<void> {
    try {
      console.log('Verifying product detail page...');
      
      // Wait for page to load
      await this.page.waitForTimeout(3000);
      
      const url = this.page.url();
      console.log(`Product detail URL: ${url}`);
      
      // Capture product details
      await this.captureProductDetails();
      
      // Check for product detail page indicators
      const detailPageIndicators = [
        '.product-detail',
        '.product-info',
        '.product-description',
        'button:has-text("Add to Bag")',
        'button:has-text("Add to Cart")',
        '.size-selector',
        '.product-images',
        '.product-gallery'
      ];

      let foundDetailPage = false;
      for (const indicator of detailPageIndicators) {
        if (await this.page.locator(indicator).isVisible({ timeout: 3000 }).catch(() => false)) {
          console.log(`Found product detail indicator: ${indicator}`);
          foundDetailPage = true;
          break;
        }
      }

      if (!foundDetailPage) {
        // Check URL for product detail indicators
        if (url.includes('/product/') || url.includes('/item/') || url.includes('/p/')) {
          console.log('Product detail page verified based on URL');
          foundDetailPage = true;
        }
      }

      if (!foundDetailPage) {
        await this.page.screenshot({ path: 'product-detail-verification-error.png' });
        throw new Error('Could not verify product detail page');
      }

      console.log('Successfully verified product detail page');
      console.log(`Product context: Name="${productContext.name}", Price="${productContext.price}"`);
      
    } catch (error) {
      console.log('Product detail verification failed:', error);
      throw error;
    }
  }

  async captureProductDetails(): Promise<void> {
    try {
      console.log('Capturing product details...');
      
      // Capture product name
      const nameSelectors = [
        'h1',
        '.product-name',
        '.product-title',
        '[data-testid*="product-name"]',
        '.pdp-title',
        '.item-name'
      ];

      for (const selector of nameSelectors) {
        const nameElement = this.page.locator(selector).first();
        if (await nameElement.isVisible({ timeout: 2000 }).catch(() => false)) {
          const name = await nameElement.textContent();
          if (name && name.trim()) {
            productContext.name = name.trim();
            console.log(`Captured product name: ${productContext.name}`);
            break;
          }
        }
      }

      // Capture product price
      const priceSelectors = [
        '.price',
        '.product-price',
        '[data-testid*="price"]',
        '.cost',
        '.amount',
        '.pdp-price',
        '.price-current'
      ];

      for (const selector of priceSelectors) {
        const priceElement = this.page.locator(selector).first();
        if (await priceElement.isVisible({ timeout: 2000 }).catch(() => false)) {
          const price = await priceElement.textContent();
          if (price && price.trim()) {
            productContext.price = price.trim();
            console.log(`Captured product price: ${productContext.price}`);
            break;
          }
        }
      }

    } catch (error) {
      console.log('Could not capture all product details:', error);
    }
  }

  async selectRandomSize(): Promise<void> {
    try {
      console.log('Looking for size options...');
      
      // Wait for size options to load
      await this.page.waitForTimeout(2000);
      
      // Try different types of size selectors
      const sizeSelectors = [
        'select[name*="size"]',
        'select[id*="size"]',
        '.size-option',
        '.size-selector button',
        '.size-selector span',
        '[data-testid*="size"]',
        '.size-variant',
        '.size-choice'
      ];

      for (const selector of sizeSelectors) {
        const sizeElements = await this.page.locator(selector).all();
        if (sizeElements.length > 0) {
          console.log(`Found ${sizeElements.length} size options with selector: ${selector}`);
          
          // If it's a select dropdown
          if (selector.includes('select')) {
            const selectElement = this.page.locator(selector).first();
            const options = await selectElement.locator('option').all();
            if (options.length > 1) { // Skip first option which is usually "Select Size"
              const randomIndex = Math.floor(Math.random() * (options.length - 1)) + 1;
              const selectedOption = await options[randomIndex].textContent();
              await selectElement.selectOption({ index: randomIndex });
              productContext.size = selectedOption?.trim() || '';
              console.log(`Selected size from dropdown: ${productContext.size}`);
              return;
            }
          } else {
            // For clickable size options
            const availableSizes = [];
            for (let i = 0; i < Math.min(sizeElements.length, 10); i++) {
              const isEnabled = await sizeElements[i].isEnabled().catch(() => false);
              const isVisible = await sizeElements[i].isVisible().catch(() => false);
              if (isEnabled && isVisible) {
                availableSizes.push(sizeElements[i]);
              }
            }
            
            if (availableSizes.length > 0) {
              const randomIndex = Math.floor(Math.random() * availableSizes.length);
              const selectedSize = availableSizes[randomIndex];
              const sizeText = await selectedSize.textContent();
              await selectedSize.click();
              productContext.size = sizeText?.trim() || '';
              console.log(`Selected size: ${productContext.size}`);
              return;
            }
          }
        }
      }
      
      console.log('No size options found - product may be one size or sizes not required');
      productContext.size = 'One Size';
      
    } catch (error) {
      console.log('Could not select size:', error);
      productContext.size = 'Size not selected';
    }
  }

  async ensureAddToBagAvailable(): Promise<void> {
    try {
      console.log('Checking if Add to Bag button is available...');
      
      let attempts = 0;
      const maxAttempts = 5;
      
      while (attempts < maxAttempts) {
        attempts++;
        console.log(`Attempt ${attempts} to find Add to Bag button`);
        
        // Check if Add to Bag button is visible and enabled
        const addToBagSelectors = [
          'button:has-text("Add to Bag")',
          'button:has-text("Add to Cart")',
          'button:has-text("Add to Basket")',
          '[data-testid*="add-to-bag"]',
          '[data-testid*="add-to-cart"]',
          '.add-to-bag',
          '.add-to-cart'
        ];

        for (const selector of addToBagSelectors) {
          const button = this.page.locator(selector).first();
          const isVisible = await button.isVisible({ timeout: 2000 }).catch(() => false);
          const isEnabled = await button.isEnabled().catch(() => false);
          
          if (isVisible && isEnabled) {
            console.log(`Add to Bag button is available with selector: ${selector}`);
            return;
          }
        }
        
        // If button not available, try changing size
        if (attempts < maxAttempts) {
          console.log('Add to Bag not available, trying different size...');
          await this.selectRandomSize();
          await this.page.waitForTimeout(2000);
        }
      }
      
      // Final check - button might be there but with different text
      await this.page.screenshot({ path: 'add-to-bag-not-available.png' });
      console.log('Add to Bag button may not be available, but continuing test...');
      
    } catch (error) {
      console.log('Error ensuring Add to Bag availability:', error);
    }
  }

  async clickAddToBag(): Promise<void> {
    try {
      console.log('Clicking Add to Bag button...');
      
      const addToBagSelectors = [
        'button:has-text("Add to Bag")',
        'button:has-text("Add to Cart")',
        'button:has-text("Add to Basket")',
        '[data-testid*="add-to-bag"]',
        '[data-testid*="add-to-cart"]',
        '.add-to-bag',
        '.add-to-cart'
      ];

      for (const selector of addToBagSelectors) {
        const button = this.page.locator(selector).first();
        if (await button.isVisible({ timeout: 3000 }).catch(() => false)) {
          console.log(`Clicking Add to Bag with selector: ${selector}`);
          await button.click();
          await this.page.waitForTimeout(2000);
          console.log('Successfully clicked Add to Bag');
          return;
        }
      }

      throw new Error('Add to Bag button not found');
      
    } catch (error) {
      console.log('Could not click Add to Bag:', error);
      await this.page.screenshot({ path: 'add-to-bag-click-error.png' });
      throw error;
    }
  }

  async navigateToCheckout(): Promise<void> {
    try {
      console.log('Navigating to checkout/basket...');
      
      // Wait for any success messages or overlays
      await this.page.waitForTimeout(3000);
      
      const basketSelectors = [
        '.basket',
        '.cart',
        '.bag',
        '[data-testid*="basket"]',
        '[data-testid*="cart"]',
        '[data-testid*="bag"]',
        '.header-basket',
        '.header-cart',
        'a[href*="basket"]',
        'a[href*="cart"]',
        'button:has-text("View Bag")',
        'button:has-text("View Cart")'
      ];

      for (const selector of basketSelectors) {
        const basketElement = this.page.locator(selector).first();
        if (await basketElement.isVisible({ timeout: 3000 }).catch(() => false)) {
          console.log(`Found basket with selector: ${selector}`);
          await basketElement.click();
          await this.page.waitForLoadState('domcontentloaded', { timeout: 15000 });
          await this.page.waitForTimeout(3000);
          console.log('Successfully navigated to checkout');
          return;
        }
      }

      // Alternative: try to navigate via URL
      const currentUrl = this.page.url();
      const baseUrl = currentUrl.split('/').slice(0, 3).join('/');
      const basketUrls = [
        `${baseUrl}/basket`,
        `${baseUrl}/cart`,
        `${baseUrl}/checkout`,
        `${baseUrl}/bag`
      ];

      for (const url of basketUrls) {
        try {
          console.log(`Trying to navigate to: ${url}`);
          await this.page.goto(url, { timeout: 10000 });
          await this.page.waitForTimeout(2000);
          console.log('Successfully navigated to checkout via URL');
          return;
        } catch (e) {
          console.log(`Failed to navigate to: ${url}`);
        }
      }

      throw new Error('Could not navigate to checkout/basket');
      
    } catch (error) {
      console.log('Could not navigate to checkout:', error);
      await this.page.screenshot({ path: 'navigate-checkout-error.png' });
      throw error;
    }
  }
}
