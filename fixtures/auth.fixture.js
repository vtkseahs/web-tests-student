import { test as base, expect } from '@playwright/test';
import { loadCredentials } from '../configs/environment.js';
import { login, applyAuthToLocalStorage } from '../helpers/auth.js';

export const test = base.extend({
  seller: async ({ request }, use) => {
    await use(await login(request, loadCredentials()));
  },

  authedPage: async ({ seller, page }, use) => {
    await applyAuthToLocalStorage(page, seller);
    await use(page);
  },
});

export { expect };
