import { expect, type APIResponse } from '@playwright/test';

import type { FinancialTransaction, TransferInput } from '../../api/rolnopol.api';
import {
  readTransferSnapshot,
  type TransferAccounts,
  type TransferSnapshot,
} from '../../utils/read-transfer-snapshot';
import { BaseAssertions } from '../baseAssertions';

type TransferBalances = {
  sender: number;
  recipient: number;
};

type ExpectedTransferEntry = Omit<FinancialTransaction, 'id' | 'referenceId'> & {
  referenceId: number;
};

export class TransferHistoryAssertions extends BaseAssertions {
  private constructor(
    private readonly accounts: TransferAccounts,
    private readonly before: TransferSnapshot,
  ) {
    super();
  }

  static async capture(accounts: TransferAccounts): Promise<TransferHistoryAssertions> {
    return new TransferHistoryAssertions(accounts, await readTransferSnapshot(accounts));
  }

  expectOpeningFunding(expected: TransferBalances): void {
    expect(this.accounts.sender.userId).not.toBe(this.accounts.recipient.userId);
    expect(this.before.sender.balance, 'Sender opening balance').toBe(expected.sender);
    expect(this.before.recipient.balance, 'Recipient opening balance').toBe(expected.recipient);
    expect(this.before.sender.transactions).toMatchObject([
      { type: 'income', amount: expected.sender },
    ]);
    expect(this.before.recipient.transactions).toMatchObject([
      { type: 'income', amount: expected.recipient },
    ]);
  }

  async expectAcceptedResponse(response: APIResponse, amount: number): Promise<void> {
    this.expectHttpStatus(response, 200);
    const body: unknown = await response.json();
    expect(body).toMatchObject({ success: true, data: { amount } });
  }

  async expectInsufficientFundsResponse(response: APIResponse): Promise<void> {
    this.expectHttpStatus(response, 400);
    const body: unknown = await response.json();
    expect(body).toMatchObject({ success: false, error: 'Insufficient funds for transfer' });
  }

  async expectBooked(
    { amount, description }: Pick<TransferInput, 'amount' | 'description'>,
    balances: TransferBalances,
  ): Promise<void> {
    const after = await readTransferSnapshot(this.accounts);

    expect(after.sender.balance, 'Sender balance after the transfer').toBe(balances.sender);
    expect(after.recipient.balance, 'Recipient balance after the transfer').toBe(
      balances.recipient,
    );
    expect(after.sender.balance + after.recipient.balance, 'Combined account balance').toBe(
      this.before.sender.balance + this.before.recipient.balance,
    );

    this.expectOneNewEntry(this.before.sender.transactions, after.sender.transactions, {
      type: 'expense',
      amount,
      category: 'transfer',
      description: `Transfer to user: ${description}`,
      referenceId: this.accounts.recipient.userId,
      balanceBefore: this.before.sender.balance,
      balanceAfter: balances.sender,
    });

    this.expectOneNewEntry(this.before.recipient.transactions, after.recipient.transactions, {
      type: 'income',
      amount,
      category: 'transfer',
      description: `Transfer from user: ${description}`,
      referenceId: this.accounts.sender.userId,
      balanceBefore: this.before.recipient.balance,
      balanceAfter: balances.recipient,
    });
  }

  async expectUnchanged(): Promise<void> {
    const after = await readTransferSnapshot(this.accounts);
    expect(after).toEqual(this.before);
  }

  private expectOneNewEntry(
    before: FinancialTransaction[],
    after: FinancialTransaction[],
    { referenceId, ...expectedFields }: ExpectedTransferEntry,
  ): void {
    expect(after).toHaveLength(before.length + 1);
    expect(after).toEqual(expect.arrayContaining(before));

    const existingIds = new Set(before.map(({ id }) => id));
    const newEntries = after.filter(({ id }) => !existingIds.has(id));
    expect(newEntries).toHaveLength(1);

    const [entry] = newEntries;
    expect(entry).toMatchObject(expectedFields);
    expect(String(entry.referenceId)).toBe(String(referenceId));
  }
}
