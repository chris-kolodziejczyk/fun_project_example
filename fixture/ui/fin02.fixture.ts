import { testCard } from '../../data/payments/test-card';
import { createTestUser, type LoginCredentials } from '../../data/users/test-user';
import { test as authTest } from './auth.fixture';

type Fin02Data = {
  readonly credentials: LoginCredentials;
  readonly incomeDescription: string;
  readonly expenseDescription: string;
};

export const test = authTest.extend<{ fin02Data: Fin02Data }>({
  fin02Data: async ({ rolnopolApi }, use) => {
    const { runId, credentials, displayedName } = createTestUser('fin02');
    const { token } = await rolnopolApi.register({ ...credentials, displayedName });
    const incomeDescription = `FIN-02 prepared income ${runId}`;
    const expenseDescription = `FIN-02 prepared expense ${runId}`;

    await rolnopolApi.addIncome(token, {
      ...testCard,
      amount: 30,
      category: 'general',
      description: incomeDescription,
    });
    await rolnopolApi.addExpense(token, {
      amount: 5,
      category: 'general',
      description: expenseDescription,
    });

    await use({ credentials, incomeDescription, expenseDescription });
  },

  loginCredentials: async ({ fin02Data }, use) => {
    await use(fin02Data.credentials);
  },
});
