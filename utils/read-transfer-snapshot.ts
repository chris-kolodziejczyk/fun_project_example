import {
  readAccountSnapshot,
  type AccountSession,
  type AccountSnapshot,
} from './read-account-snapshot';

export type TransferAccounts = {
  sender: AccountSession;
  recipient: AccountSession;
};

export type TransferSnapshot = {
  sender: AccountSnapshot;
  recipient: AccountSnapshot;
};

export async function readTransferSnapshot({
  sender,
  recipient,
}: TransferAccounts): Promise<TransferSnapshot> {
  return {
    sender: await readAccountSnapshot(sender),
    recipient: await readAccountSnapshot(recipient),
  };
}
