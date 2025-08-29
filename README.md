# Enterprise Playwright UI Automation Framework

A comprehensive TypeScript-based automation testing framework using Playwright with Cucumber BDD approach for enterprise-level applications.

## 🏗️ Framework Architecture

### Enterprise Folder Structure
```
tests/
├── features/                    # Gherkin feature files with BDD scenarios
│   ├── harrods-checkout.feature # Checkout flow validation
│   └── harrods-registration.feature # User registration flow
├── step-definitions/           # Isolated step definition files
│   ├── harrods-checkout.steps.ts    # Checkout-specific steps
│   ├── harrods-registration.steps.ts # Registration-specific steps
│   └── shared.steps.ts         # Deprecated (see documentation)
├── pages/                      # Page Object Model classes
│   ├── HarrodsHomePage.ts      # Homepage interactions
│   ├── HarrodsRegistrationPage.ts # Registration form handling
│   ├── HarrodsProductsPage.ts  # Product listing and search
│   ├── HarrodsProductDetailPage.ts # Product details and cart
│   └── HarrodsCheckoutPage.ts  # Checkout flow management
├── utils/                      # Framework utilities
│   └── BrowserManager.ts       # Singleton browser lifecycle management
└── documentation/              # Framework documentation
    ├── BrowserManager_Comments.md
    ├── StepDefinitions_Comments.md
    ├── CucumberJS_Problem_Explanation.md
    └── PackageJSON_Changes_Explanation.md
```

## 🚀 Tech Stack

- **Playwright v1.44.0**: Cross-browser automation with Chromium
- **TypeScript v5.4.0**: Type-safe development with ES2020 target
- **Cucumber.js v9.2.0**: BDD framework with Gherkin support
- **Node.js**: Runtime environment for test execution

## ⚙️ Key Features

### 🔥 Enterprise-Grade Test Isolation
- **Independent Test Execution**: Each test runs with fresh browser instance
- **Self-Contained Step Definitions**: No shared hooks to prevent conflicts
- **Robust Browser Management**: Singleton pattern with force-relaunch capability

### 🎯 Specialized Test Scenarios
- **Product-Specific Testing**: Gianvito Rossi product selection with $920.00 validation
- **Registration Flow**: Complete user registration with identity provider support
- **Checkout Process**: End-to-end purchase flow validation

### 📋 BDD Implementation
- **Gherkin Scenarios**: Business-readable test specifications
- **Tagged Execution**: @registration and @checkout tags for selective testing
- **Page Object Model**: Maintainable page interaction classes

## 🛠️ Installation & Setup

### Prerequisites
- Node.js 18+ 
- npm or yarn package manager

### Installation
```bash
# Clone the repository
git clone <your-repo-url>
cd VSC-Playwright-MCPFull

# Install dependencies
npm install

# Install Playwright browsers
npx playwright install chromium
```

## 🎯 Running Tests

### Execute All Tests
```bash
npm test
```

### Execute Specific Test Suites
```bash
# Registration tests only
npm run test:registration

# Checkout tests only  
npm run test:checkout
```

### Manual Cucumber Execution
```bash
# Run all features
npx cucumber-js

# Run specific tags
npx cucumber-js --tags @registration
npx cucumber-js --tags @checkout
```

## 📚 Test Scenarios

### Registration Flow (`@registration`)
- Navigate to Harrods homepage
- Complete user registration form
- Handle identity provider dialogs
- Validate successful registration

### Checkout Flow (`@checkout`)
- Search for specific products (Gianvito Rossi)
- Validate product details and pricing ($920.00)
- Add items to cart
- Proceed through checkout process

## 🔧 Framework Configuration

### Browser Settings
- **Default Browser**: Chromium
- **Headless Mode**: Configurable via BrowserManager
- **Viewport**: Standard desktop resolution
- **Timeout**: 30 seconds for page loads

### Test Isolation
- Each test file has independent Before/After hooks
- Browser instances are force-relaunched between tests
- No shared state between test executions

## 📖 Architecture Documentation

### Problem-Solution Documentation
1. **`/tests/documentation/CucumberJS_Problem_Explanation.md`**: Global configuration conflicts
2. **`/tests/documentation/StepDefinitions_Comments.md`**: Step definition isolation strategy
3. **`/tests/documentation/BrowserManager_Comments.md`**: Browser lifecycle management
4. **`/tests/documentation/PackageJSON_Changes_Explanation.md`**: NPM script configuration

### Key Design Decisions
- **Test Isolation Over Code Reuse**: Prioritized independent test execution
- **Self-Contained Step Files**: Eliminated shared dependencies
- **Singleton Browser Manager**: Centralized browser lifecycle with force-relaunch
- **Explicit Dependencies**: No global Cucumber configuration files

## 🐛 Troubleshooting

### Common Issues
1. **Multiple Step Definitions**: Check for duplicated step patterns
2. **Browser Launch Failures**: Ensure Playwright browsers are installed
3. **Hook Conflicts**: Verify each test file has independent hooks
4. **Global Config Override**: Ensure cucumber.js is disabled/renamed

### Debug Mode
Enable verbose logging by modifying BrowserManager debug flags:
```typescript
// In BrowserManager.ts
private debug = true; // Enable detailed logging
```

## 🤝 Contributing

### Code Standards
- Follow TypeScript strict mode guidelines
- Maintain Page Object Model pattern
- Write self-documenting Gherkin scenarios
- Include comprehensive error handling

### Testing Guidelines
- Each feature should have isolated step definitions
- Use descriptive step names and comments
- Validate both positive and negative scenarios
- Ensure proper cleanup in After hooks

## 📄 License

This project is intended for enterprise automation testing purposes.

---

**Framework Version**: 1.0.0  
**Last Updated**: January 2025  
**Maintainer**: Enterprise Test Automation Team
