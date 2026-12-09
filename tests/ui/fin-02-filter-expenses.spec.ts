import { FinancialAssertions } from '../../assertions/ui/financialAssertions';
import { test } from '../../fixture/ui/fin02.fixture';
import { FinancialPage } from '../../pages/financialPage/financialPage';
import { waitForResponseDuring } from '../../utils/wait-for-response-during';

const historyRequest = { method: 'GET', pathname: '/api/v1/financial/transactions' };

test('FIN-02 Should show only expenses when filtered and restore all transactions when cleared', async ({
  authenticatedPage,
  fin02Data,
}) => {
  const { incomeDescription, expenseDescription } = fin02Data;
  const financialPage = new FinancialPage(authenticatedPage);
  const assertions = new FinancialAssertions(financialPage);

  await test.step('FIN-02-AC1 Verify both transactions are present with All Types selected', async () => {
    await financialPage.open();
    await assertions.expectAllTransactions(incomeDescription, expenseDescription);
  });

  await test.step('FIN-02-AC2 Select Expense and verify only the expected expense remains', async () => {
    const response = await waitForResponseDuring(authenticatedPage, historyRequest, () =>
      financialPage.filterByType('expense'),
    );

    assertions.expectHistoryResponse(response, 'expense');
    await assertions.expectOnlyExpense(expenseDescription);
  });

  await test.step('FIN-02-AC3 Clear the filter and verify both transactions return', async () => {
    const response = await waitForResponseDuring(authenticatedPage, historyRequest, () =>
      financialPage.clearTypeFilter(),
    );

    assertions.expectHistoryResponse(response, null);
    await assertions.expectAllTransactions(incomeDescription, expenseDescription);
  });
});
