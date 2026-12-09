# Financial Tracking business scenarios

These scenarios cover Rolnopol at commit `224c68d`. Each story shares its `FIN-xx` ID with its
Playwright scenario. FIN-01, FIN-03, and FIN-04 link to implemented specs. FIN-02 and FIN-05 link to
planned spec paths. Acceptance criterion IDs identify the business conditions checked by the test
steps.

## FIN-01 Record income

**User story**

As a farm account holder, I want to record income so that my balance and transaction history
reflect the operation.

**Starting state**

A signed-in user has a balance of 10 ROL. Their history contains no entry with the description
chosen for the new income.

### Acceptance criteria

- **FIN-01-AC1** After the user submits a valid income of 25 ROL, the history contains exactly
  one matching entry with the correct description, income type, and amount.
- **FIN-01-AC2** The current balance increases from 10 ROL to 35 ROL.
- **FIN-01-AC3** The saved entry and updated balance are also visible when the user opens Financial
  Tracking in a second tab in the same session.

**Test evidence**

Verify `data-raw-value` after the amount field loses focus. Check that the creation request sends a
numeric amount of `25`, the income type, and the chosen category and description. Expect HTTP `201`.
Verify the amount in the matching row's `td.amount` cell and check the balance in both tabs.

**Playwright spec**

[fin-01-add-income.spec.ts](../tests/ui/fin-01-add-income.spec.ts)

## FIN-02 Filter expense history

**User story**

As a farm account holder reviewing costs, I want to filter my history by transaction type so that
I can see just my expenses.

**Starting state**

The history contains one income of 30 ROL and one expense of 5 ROL. Each transaction has a distinct
description.

### Acceptance criteria

- **FIN-02-AC1** With `All Types` selected, the history contains exactly the two prepared transactions.
- **FIN-02-AC2** After selecting `Expense`, the history contains exactly one row, which matches the
  prepared expense.
- **FIN-02-AC3** After returning to `All Types`, the history again contains exactly the same two
  transactions.

**Test evidence**

Count transaction rows in `tbody` and match the expected descriptions. Check that the filter value
is `expense`, the history request includes `type=expense`, and the response is HTTP `200`. When the
filter is cleared, verify the empty control value and the absence of `type` in the next request.

**Playwright spec**

[fin-02-filter-expenses.spec.ts](../tests/ui/fin-02-filter-expenses.spec.ts)

## FIN-03 Transfer the full available balance

**User story**

As a sender, I want to transfer my full available balance so that I can send all available funds to
the intended recipient.

**Starting state**

The sender has 50 ROL and the recipient has 10 ROL. Both accounts have an opening income entry in
their histories.

### Acceptance criteria

- **FIN-03-AC1** A transfer of 50 ROL to the recipient succeeds and the API confirms the transferred
  amount.
- **FIN-03-AC2** The sender's balance becomes 0 ROL and the recipient's balance becomes 60 ROL. The
  combined balance remains 60 ROL.
- **FIN-03-AC3** Each history gains exactly one transfer entry and keeps its existing entries. The
  sender records an expense of 50 ROL and the recipient records income of 50 ROL. Each entry
  identifies the counterparty and records the applicable balance change, 50 to 0 ROL for the sender
  and 10 to 60 ROL for the recipient.

**Test evidence**

Check HTTP `200`, `success: true`, and `data.amount: 50`. Read each account with its own API session.
Match the new entries by their type, category, amount, description, and counterparty `referenceId`.
Verify `balanceBefore` and `balanceAfter` on both entries with ledger integrity calculation enabled.

**Playwright spec**

[fin-03-transfer-full-balance.spec.ts](../tests/api/fin-03-transfer-full-balance.spec.ts)

## FIN-04 Reject a transfer above the available balance

**User story**

As a sender, I want to know when a transfer exceeds my available balance so that I understand the
rejection and can trust the state of both accounts.

**Starting state**

A fresh sender account has 50 ROL and a fresh recipient account has 10 ROL. Both balances and
transaction histories are captured before the transfer attempt.

### Acceptance criteria

- **FIN-04-AC1** An attempted transfer of 50.01 ROL is rejected for insufficient funds.
- **FIN-04-AC2** Both balances and complete transaction histories match their state before the attempt,
  including the details of existing entries.

**Test evidence**

Check HTTP `400`, `success: false`, and the API error `Insufficient funds for transfer`. Compare both
account snapshots before and after the rejection, including `referenceId`, `balanceBefore`, and
`balanceAfter` for each history entry.

**Playwright spec**

[fin-04-transfer-over-balance.spec.ts](../tests/api/fin-04-transfer-over-balance.spec.ts)

## FIN-05 Show an error when history is unavailable

**User story**

As a farm account holder, I want to see when my transaction history cannot be loaded so that I can
distinguish a service failure from an empty history and still see my account summary.

**Starting state**

A newly registered account has one positive income. The fixture selects one whole amount from 5 to
20 ROL per test attempt and funds the account through the API. The history request fails when the
user opens Financial Tracking. The balance and summary requests succeed.

### Acceptance criteria

- **FIN-05-AC1** The history section shows a visible error when loading fails. The loading indicator
  disappears and the empty-history message is absent.
- **FIN-05-AC2** The current balance and total income remain visible and both reflect the income added
  during setup.

**Test evidence**

Intercept only `GET /api/v1/financial/transactions` and verify HTTP `503` and the response header
`x-rolnopol-mock: FIN-05`. Check the visible history error and both summary values. Derive expected
values from the amount used to fund the account.

**Playwright spec**

[fin-05-history-unavailable.spec.ts](../tests/mock/fin-05-history-unavailable.spec.ts)
