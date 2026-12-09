import { expect, type Response } from '@playwright/test';

import type { FinancialPage } from '../../pages/financialPage/financialPage';
import { formatRolAmount } from '../../utils/format-rol-amount';
import { BaseAssertions } from '../baseAssertions';

type AccountSummary = {
  balance: number;
  totalIncome: number;
};

export class HistoryErrorAssertions extends BaseAssertions {
  constructor(private readonly financialPage: FinancialPage) {
    super();
  }

  async expectMockedHistoryResponse(response: Response, mockId: string): Promise<void> {
    this.expectHttpStatus(response, 503);
    expect(await response.headerValue('x-rolnopol-mock')).toBe(mockId);
  }

  async expectHistoryUnavailable(): Promise<void> {
    await expect(this.financialPage.historyError).toBeVisible();
    await expect(this.financialPage.historyError).toContainText('Failed to load transactions');
    await expect(this.financialPage.historyLoading).toBeHidden();
    await expect(this.financialPage.emptyHistory).toBeHidden();
  }

  async expectAccountSummary({ balance, totalIncome }: AccountSummary): Promise<void> {
    await expect(this.financialPage.currentBalance).toBeVisible();
    await expect(this.financialPage.currentBalance).toHaveText(`${formatRolAmount(balance)} ROL`);
    await expect(this.financialPage.totalIncome).toBeVisible();
    await expect(this.financialPage.totalIncome).toHaveText(formatRolAmount(totalIncome));
  }
}
