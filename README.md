# Playwright TypeScript QA Automation Framework

[![Playwright Tests](https://github.com/rajatautomationlab/playwright-typescript-qa-portfolio/actions/workflows/playwright.yml/badge.svg)](https://github.com/rajatautomationlab/playwright-typescript-qa-portfolio/actions/workflows/playwright.yml)

End-to-end UI and API test automation framework built with Playwright and TypeScript. It uses the Page Object Model, custom fixtures, external test data, a service layer for API testing, and Zod schema validation for API contracts. UI tests run across Chromium, Firefox, WebKit and two mobile viewports. CI runs smoke tests on pull requests, and the full cross-browser suite on merges, nightly and on demand, sharded across parallel jobs with a single merged HTML report. Everything can also run in Docker.

## Applications Under Test

| Layer | Application | Notes |
|---|---|---|
| UI | [SauceDemo](https://www.saucedemo.com) | E-commerce demo app |
| API | [DummyJSON](https://dummyjson.com) | REST API with simulated writes |

The API suite was migrated from FakeStoreAPI to DummyJSON after FakeStoreAPI began returning 403 responses to GitHub Actions runners. Details are in `docs/TEST-PLAN.md`.

## Tech Stack

- Playwright Test, TypeScript, Node.js
- Page Object Model (UI) and service layer (API)
- Custom Playwright fixtures and external test data
- Zod schema validation for API responses
- Test tagging (`@smoke`, `@regression`, `@ui`, `@api`)
- Cross-browser and mobile-viewport projects (Chromium, Firefox, WebKit, Pixel 7, iPhone 14)
- Environment-based configuration with dotenv
- Docker and Docker Compose (official Playwright image)
- GitHub Actions CI with sharding, merged reports and scheduled runs

## Project Structure

```
├── .github/workflows/   CI pipeline
├── config/              Environment configuration
├── docs/                Test plan
├── fixtures/            Custom Playwright fixtures
├── pages/               Page Object Model classes
├── schemas/             Zod API response schemas
├── services/            API service layer
├── test-data/           External test data
├── tests/
│   ├── api/             API tests
│   └── ui/              UI tests
├── utils/               Shared helpers
├── .dockerignore
├── Dockerfile
├── docker-compose.yml
├── playwright.config.ts
└── package.json
```

## Test Coverage

**UI (9 tests):** login (valid, invalid, locked user), product catalogue, sorting, add to cart, checkout validation, price calculation, order completion.

**API (8 tests):** GET all and by ID, POST, PUT, PATCH, DELETE, non-existing ID (404), and schema validation of every product.

That is 17 test cases. The UI tests run on five browser projects (45 runs) and the API tests run once in their own browser-free project (8 runs), so a full run executes **53 tests**. Five smoke tests cover the critical paths.

| Project | Runs | Device |
|---|---|---|
| `api` | API tests | None (no browser) |
| `chromium` | UI tests | Desktop Chrome |
| `firefox` | UI tests | Desktop Firefox |
| `webkit` | UI tests | Desktop Safari engine |
| `mobile-chrome` | UI tests | Pixel 7 (emulated) |
| `mobile-safari` | UI tests | iPhone 14 (emulated) |

## Getting Started

```bash
git clone https://github.com/rajatautomationlab/playwright-typescript-qa-portfolio.git
cd playwright-typescript-qa-portfolio
npm ci
npx playwright install
cp .env.example .env
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`.

## Running Tests

```bash
npm test                 # all projects (53 tests)
npm run test:smoke       # smoke tests on Chromium plus API (5 tests)
npm run test:regression  # everything tagged @regression
npm run test:ui          # UI tests on all browser projects
npm run test:api         # API tests only
npm run test:firefox     # Firefox only
npm run test:webkit      # WebKit only
npm run test:mobile      # both mobile viewports
npm run test:cross-browser  # Chromium, Firefox and WebKit
npm run test:headed      # visible browser
npm run test:debug       # Playwright inspector
npm run report           # open the HTML report
```

## Running in Docker

The suite runs in the official Playwright image, pinned to the same version as `@playwright/test`, so results match CI and other machines.

```bash
npm run docker:build   # build the image
npm run docker:test    # full suite in a container
npm run docker:smoke   # smoke tests only
```

The HTML report and failure traces are written back to `playwright-report/` and `test-results/` on the host. The image copies the project at build time, so rebuild it after changing tests or config. When upgrading Playwright, update the image tag in `Dockerfile` to the same version.

## Configuration

Base URLs come from environment variables, with defaults in `config/env.ts`:

| Variable | Default |
|---|---|
| `UI_BASE_URL` | https://www.saucedemo.com |
| `API_BASE_URL` | https://dummyjson.com |

Setting `PW_BLOB=1` switches the reporter to Playwright's blob format, which CI uses for sharded runs.

## CI/CD

| Trigger | What runs |
|---|---|
| Pull request to `main` | Smoke tests on Chromium (5 tests) |
| Push to `main` | Full suite in 3 shards, merged into one HTML report, plus the full suite inside Docker |
| Nightly schedule (02:30 UTC) | Same as push to `main` |
| Manual (`workflow_dispatch`) | Same as push to `main` |

Each shard uploads a blob report, and a `merge-reports` job combines them into a single HTML report artifact (retained for 30 days). On CI, failed tests retry twice, and traces, screenshots and videos are kept on failure. The workflow uses least-privilege permissions and cancels superseded runs. `main` is protected: changes go through pull requests with a passing check.

## Author

Rajat Patil, QA Automation Engineer
GitHub: [rajatautomationlab](https://github.com/rajatautomationlab)