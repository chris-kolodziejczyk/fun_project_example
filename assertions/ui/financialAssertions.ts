import { expect, type Response } from '@playwright/test';

import type { IncomeInput } from '../../data/financial/income-input';
import type { FinancialPage } from '../../pages/financialPage/financialPage';
import { BaseAssertions } from '../baseAssertions';

const amountFormatter = new Intl.NumberFormat('pl-PL', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

type IncomeStartingState = {
  openingBalance: number;
  openingDescription: string;
  incomeDescription: string;
};

export class FinancialAssertions extends BaseAssertions {
  constructor(private readonly financialPage: FinancialPage) {
    super();
  }

  async expectIncomeStartingState({
    openingBalance,
    openingDescription,
    incomeDescription,
  }: IncomeStartingState): Promise<void> {
    await this.expectCurrentBalance(openingBalance);
    await expect(this.financialPage.transactionRowByDescription(openingDescription)).toBeVisible();
    await expect(this.financialPage.transactionRowByDescription(incomeDescription)).toHaveCount(0);
  }

  async expectPreparedIncomeAmount(amount: number): Promise<void> {
    await expect(this.financialPage.incomeAmountInput).toHaveAttribute(
      'data-raw-value',
      String(amount),
    );
  }

  async expectIncomeSubmission(response: Response, income: IncomeInput): Promise<void> {
    this.expectHttpStatus(response, 201);

    const expectedTransaction = {
      type: 'income',
      amount: income.amount,
      category: income.category,
      description: income.description,
    };

    const requestBody: unknown = response.request().postDataJSON();
    expect(requestBody).toMatchObject(expectedTransaction);

    const responseBody: unknown = await response.json();
    expect(responseBody).toMatchObject({
      success: true,
      data: { transaction: expectedTransaction },
    });
  }

  async expectIncomeRecorded({
    amount,
    description,
  }: Pick<IncomeInput, 'amount' | 'description'>): Promise<void> {
    const row = this.financialPage.transactionRowByDescription(description);
    await expect(row).toHaveCount(1);
    await expect(row).toBeVisible();
    await expect(this.financialPage.transactionTypeByDescription(description)).toHaveText('income');
    await expect(this.financialPage.transactionAmountByDescription(description)).toHaveText(
      `+${amountFormatter.format(amount)} ROL`,
    );
  }

  async expectCurrentBalance(balance: number): Promise<void> {
    await expect(this.financialPage.currentBalance).toBeVisible();
    await expect(this.financialPage.currentBalance).toHaveText(
      `${amountFormatter.format(balance)} ROL`,
    );
  }
}
