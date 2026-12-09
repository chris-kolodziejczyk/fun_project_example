import { FinancialAssertions } from '../../assertions/ui/financialAssertions';
import { test } from '../../fixture/ui/fin01.fixture';
import { FinancialPage } from '../../pages/financialPage/financialPage';
import { waitForResponseDuring } from '../../utils/wait-for-response-during';

test('FIN-01 Should add income and show the saved transaction and updated balance in a second tab', async ({
  authenticatedPage,
  fin01Data,
}) => {
  const { income, openingBalance, openingDescription } = fin01Data;
  const financialPage = new FinancialPage(authenticatedPage);
  const assertions = new FinancialAssertions(financialPage);
  const updatedBalance = openingBalance + income.amount;

  await test.step('Verify the opening balance and transaction history', async () => {
    await financialPage.open();
    await assertions.expectIncomeStartingState({
      openingBalance,
      openingDescription,
      incomeDescription: income.description,
    });
  });

  await test.step('FIN-01-AC1 Record the income with the expected details', async () => {
    await financialPage.fillIncome(income);
    await assertions.expectPreparedIncomeAmount(income.amount);

    const response = await waitForResponseDuring(
      authenticatedPage,
      { method: 'POST', pathname: '/api/v1/financial/transactions' },
      () => financialPage.submitIncome(),
    );

    await assertions.expectIncomeSubmission(response, income);
    await assertions.expectIncomeRecorded(income);
  });

  await test.step('FIN-01-AC2 Verify the updated balance', () =>
    assertions.expectCurrentBalance(updatedBalance));

  await test.step('FIN-01-AC3 Verify the saved income and balance in a second tab', async () => {
    const secondTab = await authenticatedPage.context().newPage();
    const secondFinancialPage = new FinancialPage(secondTab);
    const secondTabAssertions = new FinancialAssertions(secondFinancialPage);

    await secondFinancialPage.open();
    await secondTabAssertions.expectIncomeRecorded(income);
    await secondTabAssertions.expectCurrentBalance(updatedBalance);
  });
});
