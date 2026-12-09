import { expect, type APIRequestContext, type APIResponse } from '@playwright/test';

import type { IncomeInput } from '../data/financial/income-input';
import type { LoginCredentials } from '../data/users/test-user';

type RegistrationInput = LoginCredentials & {
  readonly displayedName: string;
};

type DataResponse<T> = {
  data: T;
};

type Registration = {
  token: string;
  user: { id: number };
};

type RegisteredUser = {
  readonly token: string;
  readonly userId: number;
};

export type TransferInput = {
  readonly toUserId: number;
  readonly amount: number;
  readonly description: string;
};

export type FinancialTransaction = {
  readonly id: number;
  readonly type: string;
  readonly amount: number;
  readonly category: string;
  readonly description: string;
  readonly referenceId: number | string | null;
  readonly balanceBefore: number;
  readonly balanceAfter: number;
};

export type TransactionHistory = {
  readonly transactions: FinancialTransaction[];
  readonly total: number;
  readonly hasMore: boolean;
};

type HistoryOptions = {
  readonly limit?: number;
  readonly offset?: number;
};

type ExpenseInput = Pick<IncomeInput, 'amount' | 'category' | 'description'>;

type TransactionInput =
  | (IncomeInput & { readonly type: 'income' })
  | (ExpenseInput & { readonly type: 'expense' });

export class RolnopolApi {
  constructor(private readonly request: APIRequestContext) {}

  async register(input: RegistrationInput): Promise<RegisteredUser> {
    const response = await this.request.post('/api/v1/register', { data: input });
    expect(response.status(), 'Register test account').toBe(201);

    const { data }: DataResponse<Registration> = await response.json();
    return { token: data.token, userId: data.user.id };
  }

  addIncome(token: string, input: IncomeInput): Promise<void> {
    return this.addTransaction(token, { ...input, type: 'income' });
  }

  addExpense(token: string, input: ExpenseInput): Promise<void> {
    return this.addTransaction(token, { ...input, type: 'expense' });
  }

  async getBalance(token: string): Promise<number> {
    const response = await this.request.get('/api/v1/financial/account', {
      headers: this.bearerHeaders(token),
    });
    expect(response.status(), 'Read account balance').toBe(200);

    const { data }: DataResponse<{ account: { balance: number } }> = await response.json();
    return data.account.balance;
  }

  async getTransactionHistory(
    token: string,
    { limit = 20, offset = 0 }: HistoryOptions = {},
  ): Promise<TransactionHistory> {
    const response = await this.request.get('/api/v1/financial/transactions', {
      headers: this.bearerHeaders(token),
      params: { limit, offset },
    });
    expect(response.status(), 'Read transaction history').toBe(200);

    const { data }: DataResponse<TransactionHistory> = await response.json();
    return { transactions: data.transactions, total: data.total, hasMore: data.hasMore };
  }

  transfer(token: string, input: TransferInput): Promise<APIResponse> {
    return this.request.post('/api/v1/financial/transfer', {
      headers: this.bearerHeaders(token),
      data: input,
      failOnStatusCode: false,
    });
  }

  private async addTransaction(token: string, input: TransactionInput): Promise<void> {
    const response = await this.request.post('/api/v1/financial/transactions', {
      headers: this.bearerHeaders(token),
      data: input,
    });

    expect(response.status(), `Seed ${input.type} transaction`).toBe(201);
  }

  private bearerHeaders(token: string): { Authorization: string } {
    return { Authorization: `Bearer ${token}` };
  }
}
