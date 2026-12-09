import { TransferHistoryAssertions } from '../../assertions/api/transferHistoryAssertions';
import { test } from '../../fixture/api/transfer.fixture';

test('FIN-03 Should transfer the full available balance and update both account histories', async ({
  transferPair,
}) => {
  const assertions = await TransferHistoryAssertions.capture(transferPair);
  assertions.expectOpeningFunding({ sender: 50, recipient: 10 });

  const transfer = {
    toUserId: transferPair.recipient.userId,
    amount: 50,
    description: `FIN-03 full balance transfer ${transferPair.recipient.userId}`,
  };

  await test.step('FIN-03-AC1 Transfer the full available balance', async () => {
    const { api, token } = transferPair.sender;
    const response = await api.transfer(token, transfer);
    await assertions.expectAcceptedResponse(response, transfer.amount);
  });

  await test.step('FIN-03-AC2 and FIN-03-AC3 Verify the balances and both transfer entries', () =>
    assertions.expectBooked(transfer, { sender: 0, recipient: 60 }));
});
