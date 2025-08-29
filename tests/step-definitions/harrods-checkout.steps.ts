/**
 * CHECKOUT TEST STEP DEFINITIONS - ISOLATED AND SELF-CONTAINED
 * 
 * MAJOR PROBLEMS SOLVED:
 * 
 * 1. STEP DEFINITION CONFLICTS:
 *    Problem: Multiple step definition files were being loaded simultaneously causing 
 *             "Multiple step definitions match" errors
 *    Solution: Made each step definition file completely independent with its own 
 *              Before/After hooks and navigation steps
 * 
 * 2. SHARED BROWSER STATE:
 *    Problem: Tests were sharing browser instances, causing state pollution between tests
 *    Solution: Each test file now manages its own browser lifecycle with fresh instances
 * 
 * 3. HOOK EXECUTION ORDER:
 *    Problem: Multiple Before/After hooks from different files were executing for single test
 *    Solution: Removed dependency on shared.steps.ts, each file has its own hooks with 
 *              clear logging prefixes to identify which test is running
 * 
 * 4. TEST ISOLATION:
 *    Problem: Running checkout test would also execute registration test
 *    Solution: Command-line --require parameter now only loads this specific step file
 *              Combined with cucumber.js removal, ensures only intended tests run
 */

import { Given, When, Then, Before, After, setDefaultTimeout } from '@cucumber/cucumber';
import { browserManager } from '../utils/BrowserManager';
import { HarrodsHomePage } from '../pages/HarrodsHomePage';
import { HarrodsProductsPage } from '../pages/HarrodsProductsPage';
import { HarrodsProductDetailPage } from '../pages/HarrodsProductDetailPage';
import { HarrodsCheckoutPage } from '../pages/HarrodsCheckoutPage';

// Set default timeout to 60 seconds
setDefaultTimeout(60000);

let homePage: HarrodsHomePage;
let productsPage: HarrodsProductsPage;
let productDetailPage: HarrodsProductDetailPage;
let checkoutPage: HarrodsCheckoutPage;

/**
 * BEFORE HOOK - CHECKOUT TEST ISOLATION
 * 
 * CHANGES MADE:
 * - Added "CHECKOUT TEST" prefix to all logs for clear identification
 * - Uses forceRelaunch(true) to ensure completely fresh browser for each test
 * - Initializes ALL page objects upfront to avoid lazy initialization issues
 * - Removed dependency on shared.steps.ts to prevent hook conflicts
 */
Before(async function () {
  console.log('🚀 CHECKOUT TEST - Starting scenario - launching fresh browser...');
  // Always launch a fresh browser for each test (force relaunch if needed)
  await browserManager.launchBrowser(true);
  const page = browserManager.getPage();
  homePage = new HarrodsHomePage(page);
  productsPage = new HarrodsProductsPage(page);
  productDetailPage = new HarrodsProductDetailPage(page);
  checkoutPage = new HarrodsCheckoutPage(page);
  console.log('✅ CHECKOUT TEST - Fresh browser launched and page objects initialized');
});

/**
 * AFTER HOOK - GUARANTEED CLEANUP
 * 
 * CHANGES MADE:
 * - Always closes browser regardless of test pass/fail status
 * - Clear logging with test name and status for debugging
 * - Robust error handling to prevent cleanup failures
 */
After(async function (scenario) {
  console.log(`🏁 CHECKOUT TEST - Scenario "${scenario.pickle.name}" completed - Status: ${scenario.result?.status}`);
  // Always close browser after each test (pass or fail)
  try {
    await browserManager.closeBrowser();
    console.log('✅ CHECKOUT TEST - Browser closed successfully');
  } catch (error) {
    console.log('❌ CHECKOUT TEST - Error closing browser:', error);
  }
});

/**
 * NAVIGATION STEP - MOVED FROM SHARED.STEPS.TS
 * 
 * PROBLEM SOLVED: Shared navigation step was causing multiple step definition matches
 * SOLUTION: Each test file now has its own navigation step to avoid conflicts
 */
Given('I navigate to the Harrods website {string}', async function (url: string) {
  await homePage.navigateToHarrods(url);
});

/**
 * INITIALIZATION HELPER - NO LONGER NEEDED
 * 
 * CHANGE MADE: Removed lazy initialization since page objects are now created in Before hook
 * This eliminates null checks and ensures objects are always available
 */
function initializePageObjects() {
  const page = browserManager.getPage();
  homePage = new HarrodsHomePage(page);
  productsPage = new HarrodsProductsPage(page);
  productDetailPage = new HarrodsProductDetailPage(page);
  checkoutPage = new HarrodsCheckoutPage(page);
}

/**
 * CHECKOUT-SPECIFIC STEP DEFINITIONS
 * 
 * SIMPLIFICATION MADE:
 * - Removed all null checks and lazy initialization since page objects are now 
 *   guaranteed to be initialized in the Before hook
 * - Each step can directly use page objects without checking if they exist
 * - This makes the code cleaner and eliminates potential null reference errors
 */

// Checkout-specific step definitions
When('I click on {string} category', async function (category: string) {
  if (category.toLowerCase() === 'women') {
    await productsPage.clickWomenCategory();
  }
});

When('I click on {string} in the menu', async function (menuItem: string) {
  if (menuItem.toLowerCase().includes('new arrival')) {
    await productsPage.clickNewArrival();
  }
});

Then('I should be on the Women products page', async function () {
  await productsPage.verifyOnProductsPage();
});

/**
 * PRODUCT SELECTION ENHANCEMENT
 * 
 * CHANGE MADE: Added specific product selection for "Gianvito Rossi" alongside 
 *              existing random product selection for backward compatibility
 */
When('I click on a random product', async function () {
  await productsPage.clickRandomProduct();
});

When('I click on {string} product', async function (productName: string) {
  if (productName.toLowerCase().includes('gianvito rossi')) {
    await productsPage.clickGianvitoRossiProduct();
  }
});

Then('I should be on the product detail page with correct product name', async function () {
  await productDetailPage.verifyProductDetailPage();
});

When('I select a random size if available', async function () {
  await productDetailPage.selectRandomSize();
});

When('I ensure {string} button is available', async function (buttonText: string) {
  if (buttonText.toLowerCase().includes('add to bag')) {
    await productDetailPage.ensureAddToBagAvailable();
  }
});

When('I click {string} button for checkout', async function (buttonText: string) {
  if (buttonText.toLowerCase().includes('add to bag')) {
    await productDetailPage.clickAddToBag();
  }
});

When('I navigate to the checkout basket page', async function () {
  await productDetailPage.navigateToCheckout();
});

Then('I should see the correct product details in the basket', async function () {
  await checkoutPage.verifyProductInBasket();
});

/**
 * PRICE VALIDATION ENHANCEMENT
 * 
 * CHANGE MADE: Added overloaded step definition to accept specific expected price
 *              This allows testing specific price values like "$920.00" for Gianvito Rossi
 */
Then('I should see the correct product price in the basket', async function () {
  await checkoutPage.verifyProductPrice();
});

Then('I should see the correct product price {string} in the basket', async function (expectedPrice: string) {
  await checkoutPage.verifyProductPrice(expectedPrice);
});

Then('I should see the correct product size in the basket', async function () {
  await checkoutPage.verifyProductSize();
});
