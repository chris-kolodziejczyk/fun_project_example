# Rolnopol Playwright tests

Playwright and TypeScript project for five Financial Tracking scenarios in Rolnopol. The suite
covers two UI scenarios, two API scenarios, and one frontend scenario with a mocked response.
The framework targets [Rolnopol at commit `224c68d`](https://github.com/jaktestowac/rolnopol/tree/224c68dd6c31d5f1f14308cca7e5352f7fa1a20e).

## Technology and design

- **Playwright Test and strict TypeScript.** The UI and mock projects use Chromium. The API project
  uses Playwright request contexts and gives each transfer participant a separate session.
- **Page Objects and a typed API client.** Page Objects hold locators and user actions. `RolnopolApi`
  handles HTTP calls. Assertion classes check business outcomes, leaving each spec focused on the
  scenario and its acceptance criteria.
- **Playwright fixtures and Faker.** Each attempt prepares fresh synthetic accounts and unique
  transaction descriptions. The UI tests sign in to the accounts prepared for their scenarios.
- **Configuration and quality checks.** `dotenv` loads local settings, the npm lockfile pins
  dependencies, and `npm run check` runs ESLint, Prettier, and TypeScript checks.

## Run locally on Windows

Install Node.js 22.13 or later in the 22.x line, or Node.js 24 or later,
and npm 10 or later. Git is only needed if you clone the repositories.
Use a GitHub account with read access when the test repository is private. Open PowerShell in a
parent directory where you can create two sibling checkouts.

### Download without Git

You'll need both the test project and the Rolnopol application it tests.
You can download both as ZIP files without installing Git.

1. Download the [test project (ZIP)](https://github.com/chris-kolodziejczyk/fun_project_example/archive/refs/heads/main.zip)
   and the [Rolnopol application (ZIP)](https://github.com/jaktestowac/rolnopol/archive/224c68dd6c31d5f1f14308cca7e5352f7fa1a20e.zip).
   Extract both archives and place the two folders next to each other.

2. Rename the test folder to `fun_project_example` and the application
   folder to `rolnopol-local`. Each folder should contain a `package.json` file.

3. Open PowerShell in the `rolnopol-local` folder. In step 1 below,
   start with `npm ci` and run the remaining commands through `npm start`.
   Leave this window open to keep the application running.

4. Open a second PowerShell window in the folder containing both projects.
   Follow step 2 to run the tests, then step 3 to view the report.

### 1. Clone the repositories and start Rolnopol

```powershell
git clone --branch main https://github.com/chris-kolodziejczyk/fun_project_example.git
git clone https://github.com/jaktestowac/rolnopol.git rolnopol-local
Set-Location rolnopol-local
git switch --detach 224c68dd6c31d5f1f14308cca7e5352f7fa1a20e
npm ci
$env:PORT = '32128'
npm start
```

Keep this PowerShell window open while running the tests.

### 2. Install and run the test suite

Open another PowerShell window from the same parent directory. Check for `healthy` before running
the suite.

```powershell
(Invoke-RestMethod -Uri 'http://127.0.0.1:32128/api/v1/healthcheck').data.status
Set-Location fun_project_example
Copy-Item -LiteralPath '.env.example' -Destination '.env'
npm run setup
npm run check
npm test -- --list --reporter=list
npm test
```

`setup` installs the locked dependencies and Chromium. `check` runs linting, formatting, and
TypeScript checks. The list command should discover two UI tests, two API tests, and one mock test.
The full run should finish with `5 passed`. Use `npm run test:ui`, `npm run test:api`, or
`npm run test:mock` to run a single group.

If port `32128` is occupied, use another port in `PORT`, the health check URL, and
`ROLNOPOL_BASE_URL` in `.env`. A `ROLNOPOL_BASE_URL` already set in the test terminal takes
precedence over `.env`. The [execution guide](docs/execution/local-and-ci.md) shows the port override
and commands for running individual groups.

### 3. View the report

```powershell
npm exec -- playwright show-report
```

The HTML report is in `playwright-report/` and the trace ZIP files are in `test-results/`.
When finished, press `Ctrl+C` in the Rolnopol terminal to stop the server.

## Project structure

| Path                                     | Responsibility                            |
| ---------------------------------------- | ----------------------------------------- |
| `tests/ui/`, `tests/api/`, `tests/mock/` | Specs grouped by test type                |
| `fixture/`                               | Account setup, login, and history mocking |
| `pages/` and `api/`                      | Browser interactions and API requests     |
| `assertions/` and `utils/`               | Business checks and shared helpers        |
| `data/`                                  | Input types and synthetic test data       |
| `config/` and `playwright.config.ts`     | Environment URLs and Playwright projects  |
| `.github/workflows/tests.yml`            | GitHub Actions workflow                   |
| `docs/`                                  | Scenarios, architecture, and execution    |

## Assumptions and limitations

- Use a dedicated test checkout of the pinned Rolnopol revision. Accounts and transactions created
  during a run remain in that checkout's application data files.
- Browser coverage is Chromium. The local walkthrough was verified on Windows with PowerShell,
  and GitHub Actions runs on Ubuntu 24.04.
- FIN-05 simulates a failure of the transaction history GET. The balance and income summary come
  from the running application.

## Documentation

- [Business scenarios and acceptance criteria](docs/business-scenarios.md)
- [Framework architecture](docs/architecture/test-framework.md)
- [Local execution and GitHub Actions](docs/execution/local-and-ci.md)

## GitHub Actions

The workflow runs on pushes to `develop` or `main`, pull requests targeting `main`, and manual
dispatch. A single Ubuntu job checks the code and runs all five scenarios against three separate
Rolnopol instances. Each instance has its own checkout and data files so concurrent projects can
create accounts independently. The workflow uploads Playwright reports and traces as
`rolnopol-playwright-results` and application logs as `rolnopol-server-logs`.
[Workflow configuration](.github/workflows/tests.yml)
