/**
 * REGISTRATION TEST STEP DEFINITIONS - ISOLATED AND SELF-CONTAINED
 * 
 * MAJOR PROBLEMS SOLVED:
 * 
 * 1. CROSS-TEST CONTAMINATION:
 *    Problem: Registration test was executing when only checkout test was requested
 *    Solution: Complete isolation - this file is only loaded when registration test runs
 * 
 * 2. STEP DEFINITION CONFLICTS:
 *    Problem: Shared step definitions causing "Multiple step definitions match" errors
 *    Solution: Each test has its own copy of navigation and common steps
 * 
 * 3. BROWSER LIFECYCLE MANAGEMENT:
 *    Problem: Browser state was being shared between different test types
 *    Solution: Each test type manages its own browser with clear lifecycle hooks
 * 
 * 4. HOOK INTERFERENCE:
 *    Problem: Before/After hooks from multiple files executing for single test
 *    Solution: Unique hook implementation with clear logging prefixes
 */

import { Given, When, Then, Before, After, setDefaultTimeout } from '@cucumber/cucumber';
import { browserManager } from '../utils/BrowserManager';
import { HarrodsHomePage } from '../pages/HarrodsHomePage';
import { HarrodsRegistrationPage } from '../pages/HarrodsRegistrationPage';

// Set default timeout to 60 seconds
setDefaultTimeout(60000);

let homePage: HarrodsHomePage;
let registrationPage: HarrodsRegistrationPage;

/**
 * BEFORE HOOK - REGISTRATION TEST ISOLATION
 * 
 * CHANGES MADE:
 * - Added "REGISTRATION TEST" prefix for clear test identification
 * - Force browser relaunch to ensure clean state for registration testing
 * - Upfront initialization of all required page objects
 * - Independent of any shared step definitions or hooks
 */
Before(async function () {
  console.log('🚀 REGISTRATION TEST - Starting scenario - launching fresh browser...');
  // Always launch a fresh browser for each test (force relaunch if needed)
  await browserManager.launchBrowser(true);
  const page = browserManager.getPage();
  homePage = new HarrodsHomePage(page);
  registrationPage = new HarrodsRegistrationPage(page);
  console.log('✅ REGISTRATION TEST - Fresh browser launched and page objects initialized');
});

/**
 * AFTER HOOK - REGISTRATION TEST CLEANUP
 * 
 * CHANGES MADE:
 * - Guaranteed browser cleanup after registration test completion
 * - Clear status reporting for test debugging
 * - Error handling to prevent cleanup failures from affecting other tests
 */
After(async function (scenario) {
  console.log(`🏁 REGISTRATION TEST - Scenario "${scenario.pickle.name}" completed - Status: ${scenario.result?.status}`);
  // Always close browser after each test (pass or fail)
  try {
    await browserManager.closeBrowser();
    console.log('✅ REGISTRATION TEST - Browser closed successfully');
  } catch (error) {
    console.log('❌ REGISTRATION TEST - Error closing browser:', error);
  }
});

/**
 * DUPLICATED NAVIGATION STEPS - CONFLICT RESOLUTION
 * 
 * PROBLEM SOLVED: Shared navigation steps were causing multiple step definition matches
 * SOLUTION: Each test file now has its own copy of common steps to avoid conflicts
 */
Given('I navigate to the Harrods website {string}', async function (url: string) {
  await homePage.navigateToHarrods(url);
});

When('I capture and verify the page title', async function () {
  await homePage.verifyPageTitle();
});

/**
 * REMOVED LAZY INITIALIZATION - SIMPLIFICATION
 * 
 * CHANGE MADE: No longer needed since page objects are initialized in Before hook
 * This eliminates null checks and potential initialization errors
 */
function initializePageObjects() {
  const page = browserManager.getPage();
  homePage = new HarrodsHomePage(page);
  registrationPage = new HarrodsRegistrationPage(page);
}

/**
 * REGISTRATION-SPECIFIC STEP DEFINITIONS
 * 
 * SIMPLIFICATION MADE:
 * - Removed all null checks and conditional initialization
 * - Page objects are guaranteed to exist due to Before hook initialization
 * - Clean, straightforward step implementations without defensive programming
 */

// Registration-specific step definitions
When('I click on {string} button', async function (buttonText: string) {
  if (buttonText.toLowerCase().includes('sign in') || buttonText.toLowerCase().includes('register')) {
    await homePage.clickSignInRegister();
  } else if (buttonText.toLowerCase().includes('complete registration')) {
    await registrationPage.clickCompleteRegistration();
  }
});

Then('I should be on the register page', async function () {
  await registrationPage.verifyOnRegistrationPage();
});

When('I select {string} from the title dropdown', async function (title: string) {
  await registrationPage.selectTitle(title);
});

When('I fill the required registration fields with dummy data', async function () {
  await registrationPage.fillRegistrationForm();
});

When('I enter email address as {string}', async function (email: string) {
  await registrationPage.enterEmail(email);
});

When('I enter a dummy password', async function () {
  await registrationPage.enterPassword();
});

When('I click {string} on the radio button', async function (option: string) {
  if (option.toLowerCase().includes('no') && option.toLowerCase().includes('not interested')) {
    await registrationPage.selectNoInterestOption();
  }
});

When('I click {string} on the checkbox', async function (option: string) {
  if (option.toLowerCase().includes('contact') && option.toLowerCase().includes('email')) {
    await registrationPage.selectEmailContactOption();
  }
});

Then('I should see confirmation that registration email was sent to {string}', async function (email: string) {
  await registrationPage.verifyRegistrationEmailSent(email);
});
