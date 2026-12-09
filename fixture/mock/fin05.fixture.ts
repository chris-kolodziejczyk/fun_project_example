import { faker } from '@faker-js/faker';
import type { Route } from '@playwright/test';

import { testCard } from '../../data/payments/test-card';
import { createTestUser, type LoginCredentials } from '../../data/users/test-user';
import { test as authTest } from '../ui/auth.fixture';

const historyMock = {
  method: 'GET',
  pathname: '/api/v1/financial/transactions',
  mockId: 'FIN-05',
} as const;

type Fin05Data = {
  readonly credentials: LoginCredentials;
  readonly incomeAmount: number;
};

type Fin05Fixtures = {
  fin05Data: Fin05Data;
  historyUnavailable: typeof historyMock;
};

export const test = authTest.extend<Fin05Fixtures>({
  fin05Data: async ({ rolnopolApi }, use, testInfo) => {
    const { runId, credentials, displayedName } = createTestUser('fin05');
    const { token } = await rolnopolApi.register({ ...credentials, displayedName });
    const incomeAmount = faker.number.int({ min: 5, max: 20 });

    await rolnopolApi.addIncome(token, {
      ...testCard,
      amount: incomeAmount,
      category: 'general',
      description: `FIN-05 opening income ${runId}`,
    });

    await testInfo.attach('FIN-05 seeded income', {
      body: JSON.stringify({ incomeAmount }),
      contentType: 'application/json',
    });

    await use({ credentials, incomeAmount });
  },

  loginCredentials: async ({ fin05Data }, use) => {
    await use(fin05Data.credentials);
  },

  historyUnavailable: async ({ authenticatedPage }, use) => {
    const appOrigin = new URL(authenticatedPage.url()).origin;
    const matchesHistory = (url: URL): boolean =>
      url.origin === appOrigin && url.pathname === historyMock.pathname;
    const respondToHistory = async (route: Route): Promise<void> => {
      if (route.request().method() !== historyMock.method) {
        await route.fallback();
        return;
      }

      await route.fulfill({
        status: 503,
        headers: { 'x-rolnopol-mock': historyMock.mockId },
        json: { success: false, error: 'History temporarily unavailable' },
      });
    };

    await authenticatedPage.route(matchesHistory, respondToHistory);
    try {
      await use(historyMock);
    } finally {
      await authenticatedPage.unroute(matchesHistory, respondToHistory);
    }
  },
});
