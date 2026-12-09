import type { IncomeInput } from '../../data/financial/income-input';
import { testCard } from '../../data/payments/test-card';
import { createTestUser, type LoginCredentials } from '../../data/users/test-user';
import { test as authTest } from './auth.fixture';

type Fin01Data = {
  credentials: LoginCredentials;
  openingBalance: number;
  openingDescription: string;
  income: IncomeInput;
};

export const test = authTest.extend<{ fin01Data: Fin01Data }>({
  fin01Data: async ({ rolnopolApi }, use) => {
    const { runId, credentials, displayedName } = createTestUser('fin01');
    const { token } = await rolnopolApi.register({ ...credentials, displayedName });
    const openingBalance = 10;
    const openingDescription = `FIN-01 opening income ${runId}`;

    await rolnopolApi.addIncome(token, {
      ...testCard,
      amount: openingBalance,
      category: 'general',
      description: openingDescription,
    });

    await use({
      credentials,
      openingBalance,
      openingDescription,
      income: {
        ...testCard,
        amount: 25,
        category: 'general',
        description: `FIN-01 recorded income ${runId}`,
      },
    });
  },

  loginCredentials: async ({ fin01Data }, use) => {
    await use(fin01Data.credentials);
  },
});
