import type { Locator, Page } from '@playwright/test';

import type { IncomeInput } from '../../data/financial/income-input';
import { BasePage } from '../basePage';

export class FinancialPage extends BasePage {
  private readonly formHeader: Locator;
  private readonly collapsedForm: Locator;
  private readonly initializedForm: Locator;
  private readonly incomeOption: Locator;
  private readonly amountInput: Locator;
  private readonly categorySelect: Locator;
  private readonly cardNumberInput: Locator;
  private readonly cvvInput: Locator;
  private readonly descriptionInput: Locator;
  private readonly submitButton: Locator;
  private readonly balance: Locator;
  private readonly incomeTotal: Locator;
  private readonly typeFilterSelect: Locator;
  private readonly historyRows: Locator;
  private readonly historyErrorMessage: Locator;
  private readonly historyLoadingMessage: Locator;
  private readonly emptyHistoryMessage: Locator;
  private readonly locateTransactionRow: (description: string) => Locator;
  private readonly locateTransactionAmount: (description: string) => Locator;
  private readonly locateTransactionType: (description: string) => Locator;

  constructor(page: Page) {
    super(page, '/financial.html');

    const form = page.locator('#transaction-form');
    const history = page.locator('#transactions-container');

    this.formHeader = page.locator('#transaction-form-header');
    this.collapsedForm = page.locator('#transaction-form-content.collapsed');
    this.initializedForm = this.collapsedForm.or(
      page.locator('#transaction-form-content.expanded'),
    );
    this.incomeOption = form.locator('.type-option[data-type="income"]');
    this.amountInput = form.locator('#transaction-amount');
    this.categorySelect = form.locator('#transaction-category');
    this.cardNumberInput = form.locator('#transaction-card-number');
    this.cvvInput = form.locator('#transaction-cvv');
    this.descriptionInput = form.locator('#transaction-description');
    this.submitButton = form.locator('#submit-transaction');
    this.balance = page.locator('#current-balance');
    this.incomeTotal = page.locator('#total-income');
    this.typeFilterSelect = page.locator('#filter-type');
    this.historyRows = history.locator('tbody').getByRole('row');
    this.historyErrorMessage = history.locator('.error');
    this.historyLoadingMessage = history.getByText('Loading transactions...', { exact: true });
    this.emptyHistoryMessage = history.getByText('No transactions found', { exact: true });

    this.locateTransactionRow = (description) =>
      this.historyRows.filter({ has: page.getByRole('cell', { name: description, exact: true }) });
    this.locateTransactionAmount = (description) =>
      this.locateTransactionRow(description).locator('td.amount');
    this.locateTransactionType = (description) =>
      this.locateTransactionRow(description).locator('.transaction-type');
  }

  get incomeAmountInput(): Locator {
    return this.amountInput;
  }

  get currentBalance(): Locator {
    return this.balance;
  }

  get totalIncome(): Locator {
    return this.incomeTotal;
  }

  get typeFilter(): Locator {
    return this.typeFilterSelect;
  }

  get transactionRows(): Locator {
    return this.historyRows;
  }

  get historyError(): Locator {
    return this.historyErrorMessage;
  }

  get historyLoading(): Locator {
    return this.historyLoadingMessage;
  }

  get emptyHistory(): Locator {
    return this.emptyHistoryMessage;
  }

  async fillIncome(input: IncomeInput): Promise<void> {
    await this.initializedForm.waitFor({ state: 'attached' });
    if ((await this.collapsedForm.count()) > 0) {
      await this.formHeader.click();
    }

    await this.incomeOption.click();
    await this.amountInput.fill(String(input.amount));
    await this.amountInput.blur();
    await this.categorySelect.selectOption({ value: input.category });
    await this.cardNumberInput.fill(input.cardNumber);
    await this.cvvInput.fill(input.cvv);
    await this.descriptionInput.fill(input.description);
    await this.descriptionInput.blur();
  }

  async submitIncome(): Promise<void> {
    await this.submitButton.click();
  }

  async filterByType(type: 'income' | 'expense' | 'transfer'): Promise<void> {
    await this.typeFilterSelect.selectOption({ value: type });
  }

  async clearTypeFilter(): Promise<void> {
    await this.typeFilterSelect.selectOption({ value: '' });
  }

  transactionRowByDescription(description: string): Locator {
    return this.locateTransactionRow(description);
  }

  transactionAmountByDescription(description: string): Locator {
    return this.locateTransactionAmount(description);
  }

  transactionTypeByDescription(description: string): Locator {
    return this.locateTransactionType(description);
  }
}
