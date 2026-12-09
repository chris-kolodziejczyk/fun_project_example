import type { Page } from '@playwright/test';

import type { LoginCredentials } from '../../data/users/test-user';
import { LoginPage } from '../../pages/loginPage/loginPage';
import { test as apiTest } from '../api/api.fixture';

type AuthFixtures = {
  loginCredentials: LoginCredentials | undefined;
  authenticatedPage: Page;
};

export const test = apiTest.extend<AuthFixtures>({
  loginCredentials: [undefined, { option: true }],

  authenticatedPage: async ({ page, loginCredentials }, use) => {
    if (!loginCredentials) {
      throw new Error('Provide loginCredentials before requesting authenticatedPage.');
    }

    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login(loginCredentials);
    await loginPage.checkLoginToApp(loginCredentials.email);

    await use(page);
  },
});
