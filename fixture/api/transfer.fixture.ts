import type { APIRequestContext } from '@playwright/test';

import { RolnopolApi } from '../../api/rolnopol.api';
import { testCard } from '../../data/payments/test-card';
import { createTestUser } from '../../data/users/test-user';
import { test as apiTest } from './api.fixture';

type TransferAccount = {
  readonly api: RolnopolApi;
  readonly token: string;
  readonly userId: number;
};

export type TransferPair = {
  readonly sender: TransferAccount;
  readonly recipient: TransferAccount;
};

export const test = apiTest.extend<{ transferPair: TransferPair }>({
  transferPair: async ({ playwright, baseURL }, use) => {
    if (!baseURL) {
      throw new Error('A project baseURL is required to prepare transfer accounts.');
    }

    const senderContext = await playwright.request.newContext({ baseURL });
    try {
      const recipientContext = await playwright.request.newContext({ baseURL });
      try {
        const sender = await createFundedAccount(senderContext, 'sender', 50);
        const recipient = await createFundedAccount(recipientContext, 'recipient', 10);
        await use({ sender, recipient });
      } finally {
        await recipientContext.dispose();
      }
    } finally {
      await senderContext.dispose();
    }
  },
});

async function createFundedAccount(
  request: APIRequestContext,
  role: 'sender' | 'recipient',
  amount: number,
): Promise<TransferAccount> {
  const api = new RolnopolApi(request);
  const { runId, credentials, displayedName } = createTestUser(`transfer-${role}`);
  const { token, userId } = await api.register({ ...credentials, displayedName });

  await api.addIncome(token, {
    ...testCard,
    amount,
    category: 'general',
    description: `Transfer ${role} opening income ${runId}`,
  });

  return { api, token, userId };
}
