import { expect, type APIRequestContext } from '@playwright/test';

import type { IncomeInput } from '../data/financial/income-input';
import type { LoginCredentials } from '../data/users/test-user';

type RegistrationInput = LoginCredentials & {
  readonly displayedName: string;
};

type RegistrationResponse = {
  data: {
    token: string;
    user: { id: number };
  };
};

type RegisteredUser = {
  readonly token: string;
  readonly userId: number;
};

export class RolnopolApi {
  constructor(private readonly request: APIRequestContext) {}

  async register(input: RegistrationInput): Promise<RegisteredUser> {
    const response = await this.request.post('/api/v1/register', { data: input });
    expect(response.status(), 'Register test account').toBe(201);

    const { data }: RegistrationResponse = await response.json();
    return { token: data.token, userId: data.user.id };
  }

  async addIncome(token: string, input: IncomeInput): Promise<void> {
    const response = await this.request.post('/api/v1/financial/transactions', {
      headers: { Authorization: `Bearer ${token}` },
      data: { ...input, type: 'income' },
    });

    expect(response.status(), 'Seed income transaction').toBe(201);
  }
}
