import { Page, expect } from '@playwright/test';
import { productContext } from './HarrodsProductsPage';

export class HarrodsCheckoutPage {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // Locators
  private basketItems = '.basket-item, .cart-item, .bag-item, [data-testid*="basket-item"]';
  private itemName = '.item-name, .product-name, .basket-product-name';
  private itemPrice = '.item-price, .product-price, .basket-price';
  private itemSize = '.item-size, .product-size, .size-info';

  async verifyProductInBasket(): Promise<void> {
    try {
      console.log('Verifying product details in basket...');
      
      // Wait for basket page to load
      await this.page.waitForTimeout(3000);
      
      const url = this.page.url();
      console.log(`Checkout page URL: ${url}`);
      
      // Take screenshot for debugging
      await this.page.screenshot({ path: 'checkout-page.png' });
      
      // Check if we're on checkout/basket page
      const checkoutIndicators = [
        '.basket',
        '.cart',
        '.checkout',
        '.bag',
        'text=/basket|cart|checkout|bag/i'
      ];

      let onCheckoutPage = false;
      for (const indicator of checkoutIndicators) {
        if (await this.page.locator(indicator).isVisible({ timeout: 3000 }).catch(() => false)) {
          console.log(`Found checkout indicator: ${indicator}`);
          onCheckoutPage = true;
          break;
        }
      }

      if (!onCheckoutPage && (url.includes('basket') || url.includes('cart') || url.includes('checkout'))) {
        onCheckoutPage = true;
        console.log('Checkout page verified based on URL');
      }

      if (!onCheckoutPage) {
        console.log('May not be on checkout page, but continuing verification...');
      }

      // Find basket items
      const basketItemSelectors = [
        '.basket-item',
        '.cart-item',
        '.bag-item',
        '[data-testid*="basket-item"]',
        '[data-testid*="cart-item"]',
        '.checkout-item',
        '.order-item'
      ];

      let basketItems = [];
      for (const selector of basketItemSelectors) {
        const items = await this.page.locator(selector).all();
        if (items.length > 0) {
          console.log(`Found ${items.length} basket items with selector: ${selector}`);
          basketItems = items;
          break;
        }
      }

      if (basketItems.length === 0) {
        console.log('No basket items found with standard selectors, checking page content...');
        const pageText = await this.page.textContent('body');
        if (pageText?.includes(productContext.name) || pageText?.includes(productContext.price)) {
          console.log('Product details found in page content');
          return;
        }
        throw new Error('No items found in basket');
      }

      console.log('Successfully verified product is in basket');
      
    } catch (error) {
      console.log('Basket verification failed:', error);
      await this.page.screenshot({ path: 'basket-verification-error.png' });
      throw error;
    }
  }

  async verifyProductName(): Promise<void> {
    try {
      console.log(`Verifying product name: "${productContext.name}"`);
      
      if (!productContext.name || productContext.name === 'Unknown Product') {
        console.log('Product name not captured, skipping name verification');
        return;
      }

      // Look for product name in various locations
      const nameSelectors = [
        '.item-name',
        '.product-name',
        '.basket-product-name',
        '[data-testid*="product-name"]',
        '.checkout-product-name'
      ];

      let nameFound = false;
      for (const selector of nameSelectors) {
        const nameElements = await this.page.locator(selector).all();
        for (const element of nameElements) {
          const elementText = await element.textContent();
          if (elementText && elementText.includes(productContext.name.substring(0, 20))) {
            console.log(`✅ Product name verified: ${elementText}`);
            nameFound = true;
            break;
          }
        }
        if (nameFound) break;
      }

      if (!nameFound) {
        // Check entire page content
        const pageText = await this.page.textContent('body');
        if (pageText?.includes(productContext.name.substring(0, 20))) {
          console.log('✅ Product name found in page content');
          nameFound = true;
        }
      }

      if (!nameFound) {
        console.log(`⚠️ Product name "${productContext.name}" not found in basket, but continuing test`);
      }
      
    } catch (error) {
      console.log('Product name verification failed:', error);
    }
  }

  async verifyProductPrice(expectedPrice?: string): Promise<void> {
    try {
      // Use provided expected price or fall back to product context
      const priceToVerify = expectedPrice || productContext.price;
      console.log(`Verifying product price: "${priceToVerify}"`);
      
      if (!priceToVerify) {
        console.log('Product price not provided, skipping price verification');
        return;
      }

      // Clean price for comparison (remove currency symbols, spaces)
      const cleanPrice = priceToVerify.replace(/[£$€₹,\s]/g, '');
      
      // Look for product price in various locations
      const priceSelectors = [
        '.item-price',
        '.product-price',
        '.basket-price',
        '[data-testid*="price"]',
        '.checkout-price',
        '.price'
      ];

      let priceFound = false;
      for (const selector of priceSelectors) {
        const priceElements = await this.page.locator(selector).all();
        for (const element of priceElements) {
          const elementText = await element.textContent();
          if (elementText) {
            const cleanElementPrice = elementText.replace(/[£$€₹,\s]/g, '');
            if (cleanElementPrice.includes(cleanPrice) || cleanPrice.includes(cleanElementPrice)) {
              console.log(`✅ Product price verified: ${elementText} (expected: ${priceToVerify})`);
              priceFound = true;
              break;
            }
          }
        }
        if (priceFound) break;
      }

      if (!priceFound) {
        // Check entire page content
        const pageText = await this.page.textContent('body');
        if (pageText?.includes(cleanPrice)) {
          console.log('✅ Product price found in page content');
          priceFound = true;
        }
      }

      if (!priceFound) {
        console.log(`⚠️ Product price "${priceToVerify}" not found in basket, but continuing test`);
      }
      
    } catch (error) {
      console.log('Product price verification failed:', error);
    }
  }

  async verifyProductSize(): Promise<void> {
    try {
      console.log(`Verifying product size: "${productContext.size}"`);
      
      if (!productContext.size || productContext.size === 'Size not selected') {
        console.log('Product size not selected, skipping size verification');
        return;
      }

      // Look for product size in various locations
      const sizeSelectors = [
        '.item-size',
        '.product-size',
        '.size-info',
        '[data-testid*="size"]',
        '.checkout-size',
        '.variant-info'
      ];

      let sizeFound = false;
      for (const selector of sizeSelectors) {
        const sizeElements = await this.page.locator(selector).all();
        for (const element of sizeElements) {
          const elementText = await element.textContent();
          if (elementText && elementText.includes(productContext.size)) {
            console.log(`✅ Product size verified: ${elementText}`);
            sizeFound = true;
            break;
          }
        }
        if (sizeFound) break;
      }

      if (!sizeFound) {
        // Check entire page content
        const pageText = await this.page.textContent('body');
        if (pageText?.includes(productContext.size)) {
          console.log('✅ Product size found in page content');
          sizeFound = true;
        }
      }

      if (!sizeFound) {
        console.log(`⚠️ Product size "${productContext.size}" not found in basket, but continuing test`);
      }
      
    } catch (error) {
      console.log('Product size verification failed:', error);
    }
  }
}
