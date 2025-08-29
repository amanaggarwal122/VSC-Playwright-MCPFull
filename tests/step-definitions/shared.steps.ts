/**
 * SHARED STEP DEFINITIONS - DEPRECATED AND PROBLEMATIC
 * 
 * CRITICAL PROBLEM IDENTIFIED:
 * This file was the ROOT CAUSE of multiple major issues in our test framework:
 * 
 * 1. MULTIPLE HOOK EXECUTION:
 *    Problem: Before/After hooks in this file were executing for ALL test scenarios
 *             regardless of which specific test was being run
 *    Impact: Single test would trigger 3 browser launches (shared + checkout + registration)
 * 
 * 2. STEP DEFINITION CONFLICTS:
 *    Problem: Navigation steps defined here conflicted with identical steps in other files
 *    Impact: "Multiple step definitions match" errors preventing test execution
 * 
 * 3. GLOBAL CONFIGURATION OVERRIDE:
 *    Problem: cucumber.js was loading this file regardless of command-line --require parameters
 *    Impact: Impossible to achieve test isolation, all tests would always run together
 * 
 * SOLUTION IMPLEMENTED:
 * - This file is NO LONGER USED in the test execution
 * - Each test file (checkout, registration) has its own complete step definitions
 * - Command-line --require parameters now control exactly which steps are loaded
 * - Removed from package.json scripts to prevent accidental loading
 * 
 * STATUS: KEPT FOR REFERENCE ONLY - NOT LOADED DURING TEST EXECUTION
 */

import { Given, When, Then, Before, After, setDefaultTimeout } from '@cucumber/cucumber';
import { browserManager } from '../utils/BrowserManager';
import { HarrodsHomePage } from '../pages/HarrodsHomePage';

// Set default timeout to 60 seconds
setDefaultTimeout(60000);

let homePage: HarrodsHomePage;

Before(async function () {
  console.log('🚀 Starting new test scenario - launching fresh browser...');
  // Always launch a fresh browser for each test (force relaunch if needed)
  await browserManager.launchBrowser(true);
  const page = browserManager.getPage();
  homePage = new HarrodsHomePage(page);
  console.log('✅ Fresh browser launched and shared page objects initialized');
});

After(async function (scenario) {
  console.log(`🏁 Test scenario "${scenario.pickle.name}" completed - Status: ${scenario.result?.status}`);
  // Always close browser after each test (pass or fail)
  try {
    await browserManager.closeBrowser();
    console.log('✅ Browser closed successfully');
  } catch (error) {
    console.log('❌ Error closing browser:', error);
  }
});

// Shared step definitions
Given('I navigate to the Harrods website {string}', async function (url: string) {
  await homePage.navigateToHarrods(url);
});

When('I capture and verify the page title', async function () {
  await homePage.verifyPageTitle();
});
