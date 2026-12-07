import { mergeTests } from '@playwright/test';
import { authTest } from './auth.fixture';
import { coverageTest } from './coverage.fixture';
import { pagesTest } from './pages.fixture';
import { themeTest } from './theme.fixture';

export { expect } from '../utils/matchers';
export { asAdmin, asCustomer } from './auth.fixture';

/** The one `test` that every spec uses. */
export const test = mergeTests(pagesTest, authTest, coverageTest, themeTest);
