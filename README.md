# Rolnopol Playwright tests

Playwright and TypeScript project for five Financial Tracking scenarios in Rolnopol. The planned
suite covers two UI scenarios, two API scenarios, and one frontend scenario with a mocked response.
The framework targets [Rolnopol at commit `224c68d`](https://github.com/jaktestowac/rolnopol/tree/224c68dd6c31d5f1f14308cca7e5352f7fa1a20e).

## Getting started

Use Node.js 22.13 or later in the 22.x line, or Node.js 24 or later, and npm 10 or later.

```powershell
npm run setup
npm run check
```

`setup` installs the locked dependencies and Chromium. `check` runs linting, formatting checks,
and TypeScript checks. The [execution guide](docs/execution/local-and-ci.md) explains how to start
the pinned application separately and configure its URL.

## Documentation

- [Business scenarios and acceptance criteria](docs/business-scenarios.md)
- [Framework architecture](docs/architecture/test-framework.md)
- [Local execution and CI design](docs/execution/local-and-ci.md)

FIN-01 is implemented for UI, and FIN-03 and FIN-04 are implemented for the API. Start the
application using the execution guide, then run `npm run test:fin-01` or `npm run test:api`.
The scenario document lists the planned spec paths for FIN-02 and FIN-05.
