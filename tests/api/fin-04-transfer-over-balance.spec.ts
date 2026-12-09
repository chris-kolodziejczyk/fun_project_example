import { TransferHistoryAssertions } from '../../assertions/api/transferHistoryAssertions';
import { test } from '../../fixture/api/transfer.fixture';

test('FIN-04 Should reject a transfer above the available balance and preserve both account balances and histories', async ({
  transferPair,
}) => {
  const assertions = await TransferHistoryAssertions.capture(transferPair);
  assertions.expectOpeningFunding({ sender: 50, recipient: 10 });

  await test.step('FIN-04-AC1 Reject the transfer for insufficient funds', async () => {
    const { api, token } = transferPair.sender;
    const response = await api.transfer(token, {
      toUserId: transferPair.recipient.userId,
      amount: 50.01,
      description: `FIN-04 transfer above available balance ${transferPair.recipient.userId}`,
    });

    await assertions.expectInsufficientFundsResponse(response);
  });

  await test.step('FIN-04-AC2 Verify both balances and histories are unchanged', () =>
    assertions.expectUnchanged());
});
