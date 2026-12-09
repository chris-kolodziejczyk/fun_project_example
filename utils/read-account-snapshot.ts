import { expect } from '@playwright/test';

import type { FinancialTransaction, RolnopolApi } from '../api/rolnopol.api';

export type AccountSession = {
  readonly api: RolnopolApi;
  readonly token: string;
  readonly userId: number;
};

export type AccountSnapshot = {
  balance: number;
  transactions: FinancialTransaction[];
};

export async function readAccountSnapshot({
  api,
  token,
}: AccountSession): Promise<AccountSnapshot> {
  const balance = await api.getBalance(token);
  const { transactions, total, hasMore } = await api.getTransactionHistory(token);

  expect(hasMore, 'The fixture account history fits in one page').toBe(false);
  expect(transactions, 'The snapshot contains the full transaction history').toHaveLength(total);

  return {
    balance,
    transactions: transactions.map(
      ({ id, type, amount, description, category, referenceId, balanceBefore, balanceAfter }) => ({
        id,
        type,
        amount,
        description,
        category,
        referenceId,
        balanceBefore,
        balanceAfter,
      }),
    ),
  };
}
