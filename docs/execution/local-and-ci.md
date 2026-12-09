# Local and CI execution

The test repository uses the separate [Rolnopol application checkout at `224c68d`](https://github.com/jaktestowac/rolnopol/tree/224c68dd6c31d5f1f14308cca7e5352f7fa1a20e). Install Git, Node.js `^22.13.0 || >=24.0.0`, and npm `10+` before following the steps below.

## Local setup on Windows

### Clone the test and application repositories

Open PowerShell in a working folder where both checkouts can sit side by side. Use the test
repository's `main` branch for the delivered version. A private test repository requires
GitHub access before cloning.

```powershell
git clone --branch main https://github.com/chris-kolodziejczyk/fun_project_example.git fun_project_example
git clone https://github.com/jaktestowac/rolnopol.git rolnopol-local
```

### Start Rolnopol

In the same PowerShell window, enter the application checkout and start the pinned revision.
The application keeps its runtime data in the separate checkout.

```powershell
Set-Location -LiteralPath '.\rolnopol-local'
git switch --detach 224c68dd6c31d5f1f14308cca7e5352f7fa1a20e
npm ci
$env:PORT = '32128'
npm start
```

If port `32128` is occupied, set `$env:PORT = '32138'` before `npm start` and use `32138`
in the health check and test configuration below.

Keep the server running. Open a second PowerShell window in the working folder that contains both
checkouts. Enter the test checkout and confirm that the health check prints `healthy`.

```powershell
Set-Location -LiteralPath '.\fun_project_example'
(Invoke-RestMethod -Uri 'http://127.0.0.1:32128/api/v1/healthcheck').data.status
```

The [Rolnopol UI](http://127.0.0.1:32128) and [Swagger UI](http://127.0.0.1:32128/swagger.html) use the same port. Use `Ctrl+C` in the server window to stop the application when you finish.

### Set up the test repository

From the test checkout, copy the example environment file on first setup. The example points all
local projects at `http://127.0.0.1:32128` through `ROLNOPOL_BASE_URL`.

```powershell
Copy-Item -LiteralPath '.env.example' -Destination '.env'
```

If you started Rolnopol on port `32138`, replace the line in `.env` with the following.

```dotenv
ROLNOPOL_BASE_URL=http://127.0.0.1:32138
```

A `ROLNOPOL_BASE_URL` value set in the test terminal takes precedence over `.env`. To use the value
from `.env`, clear any inherited setting in that PowerShell window first.

```powershell
Remove-Item -LiteralPath Env:ROLNOPOL_BASE_URL -ErrorAction SilentlyContinue
```

Install the test dependencies and run the quality checks.

```powershell
npm run setup
npm run check
```

`npm run setup` installs the locked development dependencies with `npm ci` and downloads Chromium. `npm run check` runs `lint`, `format:check`, and `typecheck` in order. Each check can also run individually with `npm run`.

### Discover and run tests

Use the list reporter to inspect test discovery.

```powershell
npm test -- --list --reporter=list
```

Playwright lists `Total: 5 tests in 5 files`. The two UI tests are FIN-01 and FIN-02 in `local-ui`,
the two API tests are FIN-03 and FIN-04 in `local-api`, and the mock test is FIN-05 in `local-mock`.
Run the full suite or an individual group against the local Rolnopol instance.

| Scope                          | Command                            |
| ------------------------------ | ---------------------------------- |
| All projects                   | `npm test`                         |
| UI                             | `npm run test:ui`                  |
| API                            | `npm run test:api`                 |
| Frontend with mocked responses | `npm run test:mock`                |
| FIN-01 UI scenario             | `npm run test:fin-01`              |
| FIN-02 UI scenario             | `npm run test:ui -- --grep FIN-02` |

The local projects are `local-ui`, `local-api`, and `local-mock`. Playwright uses one worker across all three projects and allows one retry.

## CI execution on GitHub Actions

The workflow runs on pushes to `develop` and `main`, pull requests targeting `main`, and manual
dispatch. It uses one Ubuntu 24.04 job and Node.js `24.24.0`.
[Workflow configuration](../../.github/workflows/tests.yml)

1. The job runs `npm run setup:ci` and `npm run check`. Setup installs the locked test dependencies,
   Chromium system dependencies, and Chromium.
2. The job fetches Rolnopol at `224c68dd6c31d5f1f14308cca7e5352f7fa1a20e` once under
   `RUNNER_TEMP` and creates local clones for UI, API, and mock. It runs `npm ci` in each clone
   and starts each process with its own port and application data files.
3. Before running Playwright, the job waits for a successful HTTP response with `success: true`
   and `data.status` set to `healthy` from `/api/v1/healthcheck` on all three ports.
4. The job runs `npm test` once with `CI=true` and the three base URLs below. Cleanup stops the
   Rolnopol processes after the run.

| CI project | Environment variable     | Value                    |
| ---------- | ------------------------ | ------------------------ |
| `ci-ui`    | `ROLNOPOL_UI_BASE_URL`   | `http://127.0.0.1:32128` |
| `ci-api`   | `ROLNOPOL_API_BASE_URL`  | `http://127.0.0.1:32129` |
| `ci-mock`  | `ROLNOPOL_MOCK_BASE_URL` | `http://127.0.0.1:32130` |

The environment loader reads all three URLs in CI mode, including when a command selects a single
project. The mock project loads the frontend from its own instance. FIN-05 intercepts the history
GET and uses the running application for the account balance and income summary.
[Environment configuration](../../config/environment.ts)

[The Playwright configuration](../../playwright.config.ts) allows up to three workers in CI, with at most one worker per project. This lets separate projects run concurrently while tests within each project run serially. CI allows two retries and rejects focused tests marked with `.only`.

## Reports and traces

Playwright uses a terminal list reporter and writes the HTML report to `playwright-report/`. Tracing
is enabled for every test, and raw test output goes to `test-results/`. After a local test run, open
the HTML report from the test checkout.

```powershell
npm exec -- playwright show-report
```

Download the available artifacts from the workflow run in GitHub Actions.

- `rolnopol-playwright-results` contains `playwright-report/` and `test-results/`.
- `rolnopol-server-logs` contains one log file per Rolnopol instance.

Both uploads run on successful and failed jobs unless the run is canceled. Git ignores the two
Playwright output directories.

To view a CI report, extract the `rolnopol-playwright-results` ZIP to an empty directory.
From the test checkout after running `npm run setup`, give Playwright the path to the extracted
`playwright-report` directory. This example assumes the ZIP is in your Downloads folder.

```powershell
$artifactZip = Join-Path $env:USERPROFILE 'Downloads\rolnopol-playwright-results.zip'
$extractedArtifact = Join-Path $env:TEMP 'rolnopol-ci-report'
Expand-Archive -LiteralPath $artifactZip -DestinationPath $extractedArtifact
npm exec -- playwright show-report (Join-Path $extractedArtifact 'playwright-report')
```
