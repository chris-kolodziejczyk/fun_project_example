import { HistoryErrorAssertions } from '../../assertions/mock/historyErrorAssertions';
import { test } from '../../fixture/mock/fin05.fixture';
import { FinancialPage } from '../../pages/financialPage/financialPage';
import { waitForResponseDuring } from '../../utils/wait-for-response-during';

test('FIN-05 Should show a history error and keep account balance visible', async ({
  authenticatedPage,
  fin05Data,
  historyUnavailable,
}) => {
  const financialPage = new FinancialPage(authenticatedPage);
  const assertions = new HistoryErrorAssertions(financialPage);

  await test.step('FIN-05-AC1 Show the controlled history error', async () => {
    const response = await waitForResponseDuring(authenticatedPage, historyUnavailable, () =>
      financialPage.open(),
    );

    await assertions.expectMockedHistoryResponse(response, historyUnavailable.mockId);
    await assertions.expectHistoryUnavailable();
  });

  await test.step('FIN-05-AC2 Verify the live account summary', () =>
    assertions.expectAccountSummary({
      balance: fin05Data.incomeAmount,
      totalIncome: fin05Data.incomeAmount,
    }));
});
