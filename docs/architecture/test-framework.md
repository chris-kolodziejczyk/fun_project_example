# Test framework architecture

## Current baseline

The repository contains the Playwright configuration, environment loader, dependency lockfile,
quality scripts, and all five FIN scenarios. `npm run check` runs ESLint, Prettier, and strict
TypeScript checking. Playwright produces list and HTML reports and collects traces in `test-results/`.
The GitHub Actions workflow runs the quality checks and all five scenarios in one Ubuntu job.
[Workflow configuration](../../.github/workflows/tests.yml)

The test target is Rolnopol at commit `224c68d`. Each project receives a `baseURL` from
`config/environment.ts`. Local runs use one worker and share the instance at `ROLNOPOL_BASE_URL`.
The CI configuration allows three workers across the run with at most one worker per project. It
reads `ROLNOPOL_UI_BASE_URL`, `ROLNOPOL_API_BASE_URL`, and `ROLNOPOL_MOCK_BASE_URL`. See
[Local and CI execution](../execution/local-and-ci.md).

## Scenario ownership

| Directory     | Projects                | Scenarios                                                                       |
| ------------- | ----------------------- | ------------------------------------------------------------------------------- |
| `tests/ui/`   | `local-ui`, `ci-ui`     | FIN-01 records income. FIN-02 filters the transaction history.                  |
| `tests/api/`  | `local-api`, `ci-api`   | FIN-03 transfers the full available balance. FIN-04 rejects an amount above it. |
| `tests/mock/` | `local-mock`, `ci-mock` | FIN-05 displays an error when the history request returns `503`.                |

Specs own the scenario steps, expected business outcomes, and FIN identifiers. UI and mock projects
use Chromium. The API specs use `APIRequestContext` for setup, actions, and verification.
Acceptance criteria are listed in [Business scenarios](../business-scenarios.md).

## Framework layers

- `fixture/ui/` creates the scenario account, prepares its data over HTTP, and authenticates a fresh
  browser context through the login page. `fixture/api/` prepares the two accounts and request
  contexts for a transfer. `fixture/mock/` prepares a signed-in user and valid data for the real
  summary requests in FIN-05. Fixtures dispose of the request contexts they create.
- `pages/basePage.ts` provides the shared `Page` reference and navigation behavior for
  `pages/loginPage/loginPage.ts` and `pages/financialPage/financialPage.ts`. `LoginPage` represents the
  login interaction. `FinancialPage` exposes locators and actions for income entry, the account
  summary, and transaction history.
- `api/` contains the typed `RolnopolApi` client, which accepts an `APIRequestContext`. It handles
  registration, funding, transaction history, and transfers. Transfer callers provide a recipient
  user ID and the sender's token. The transfer response remains available to assert its status and
  payload, including the expected `400` in FIN-04.
- `assertions/` groups shared checks in `BaseAssertions` and feature checks for UI, API, and mock
  scenarios. These assertions compare displayed values, HTTP contracts, or snapshots of both
  accounts. Specs provide the expected amounts and results.
- `utils/` holds reusable mechanics, including waiting for the matching response during a browser
  action and reading a complete balance and history snapshot for a transfer account.
- `data/` owns shared input types and generators. Faker supplies bounded variation for synthetic
  data. Account identities and descriptions used to locate records include a fresh identifier. The
  specified amounts remain fixed in business scenarios that exercise an exact value or boundary.

Specs depend on fixtures and assertions. Fixtures compose the API client and Page Objects. The API
client, Page Objects, and fixtures can share data types from `data/`. The API client receives HTTP
context from its caller, while Page Objects use their injected browser page.

## Account and instance isolation

Each test attempt provisions fresh accounts. The UI login uses the same account that the fixture
funded, so assertions observe the data prepared for that attempt. Transfer scenarios get a fresh
sender and recipient with separate API request contexts and tokens. Checks read each account's
balance and complete history using that account's session.

Browser contexts isolate browser state. The CI job fetches the pinned Rolnopol source once and
creates three local clones under `RUNNER_TEMP`. Each Playwright project receives a separate
Rolnopol process, application data directory, and base URL. The workflow waits for all three
instances to report healthy before running the suite, then stops the processes during cleanup.

## FIN-05 network scope

The FIN-05 spec requests the test-scoped `historyUnavailable` fixture from
`fixture/mock/fin05.fixture.ts`. The fixture registers a page route before the spec opens the
financial view. It matches `GET` requests to `/api/v1/financial/transactions` on the configured
origin and responds with `503` and a marker header. Login, fixture funding, balance, and income
summary use the running Rolnopol instance.

The test checks the marker on the actual response and the visible error in the transaction history.
It also verifies that loading clears, the empty-state message stays absent, and the balance and
income summary reflect the positive amount prepared for that attempt.
