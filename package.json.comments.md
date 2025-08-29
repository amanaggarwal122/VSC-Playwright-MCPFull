# PACKAGE.JSON SCRIPT CHANGES - TEST ISOLATION SOLUTION

## CRITICAL PROBLEM SOLVED:

**ISSUE**: Global cucumber.js configuration was overriding command-line parameters
- Even when specifying `--require specific-file.ts`, ALL step definition files were being loaded
- This caused multiple step definition conflicts and cross-test contamination

## SOLUTION IMPLEMENTED:

### Before (Problematic):
```json
"test:checkout": "cucumber-js tests/features/harrods-checkout.feature"
```
- Would load ALL step definitions due to cucumber.js global config
- Caused multiple browser launches and step conflicts

### After (Fixed):
```json
"test:checkout": "cucumber-js tests/features/harrods-checkout.feature --require tests/step-definitions/harrods-checkout.steps.ts --require-module ts-node/register"
```

## KEY CHANGES MADE:

1. **EXPLICIT STEP DEFINITION LOADING**:
   - `--require tests/step-definitions/harrods-checkout.steps.ts` - Only loads checkout steps
   - `--require tests/step-definitions/harrods-registration.steps.ts` - Only loads registration steps

2. **REMOVED SHARED.STEPS.TS DEPENDENCY**:
   - No longer includes `--require tests/step-definitions/shared.steps.ts`
   - Eliminates hook conflicts and step definition duplication

3. **TYPESCRIPT COMPILATION**:
   - `--require-module ts-node/register` - Enables TypeScript execution

4. **TEST ISOLATION ACHIEVED**:
   - `npm run test:checkout` - Runs ONLY checkout scenario with ONLY checkout steps
   - `npm run test:harrods` - Runs ONLY registration scenario with ONLY registration steps
   - `npm run test:all` - Runs all tests (when full test suite is needed)

## COMBINED WITH CUCUMBER.JS REMOVAL:
- Renamed cucumber.js to cucumber.js.backup to disable global configuration
- Now command-line --require parameters have full control
- Perfect test isolation achieved
