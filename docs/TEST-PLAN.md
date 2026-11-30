# E-Commerce UI & API Automation Framework: Test Plan

## 1. Project Overview

This project is a scalable automation framework for validating e-commerce workflows with Playwright, TypeScript and REST API testing. It demonstrates functional and regression testing, cross-browser coverage, API contract validation, containerised execution, sharded CI runs, reporting and CI/CD.

## 2. Application Under Test

| Component | Application | Purpose |
|---|---|---|
| UI Application | SauceDemo | E-commerce UI automation |
| API Application | DummyJSON | REST API automation |

These are independent demonstration applications, so the UI and API suites are maintained separately.

**API migration note:** The API suite originally targeted FakeStoreAPI. It was migrated to DummyJSON because FakeStoreAPI returned 403 responses to GitHub Actions runners (confirmed with curl from CI: FakeStoreAPI 403, DummyJSON 200). DummyJSON also returns a proper 404 for missing resources, which makes negative testing more realistic. Write operations on DummyJSON are simulated and do not persist.

## 3. Technology Stack

- Playwright Test, TypeScript, Node.js
- Page Object Model (UI) and service layer (API)
- Custom fixtures and external test data
- Zod schema validation for API responses
- Docker and Docker Compose (official Playwright image)
- Git, GitHub, GitHub Actions
- Playwright HTML and blob reporters

## 4. Scope of Testing

### UI Testing

- Login and authentication, including a locked-out user
- Product catalogue validation and sorting
- Add to cart and cart validation
- Checkout form validation and price calculation
- Order completion
- Cross-browser execution on Chromium, Firefox and WebKit
- Mobile viewport execution (Pixel 7 and iPhone 14 emulation)

### API Testing

- GET all products and GET by ID
- POST, PUT, PATCH and DELETE
- Status code and response body validation
- Schema validation of every product against a Zod contract
- Negative scenario: non-existing product ID returns 404

## 5. Test Scenarios

| ID | Module | Scenario | Priority | Tags |
|---|---|---|---|---|
| TC_UI_001 | Login | Login with valid credentials | High | smoke, regression |
| TC_UI_002 | Login | Login with invalid credentials | High | regression |
| TC_UI_009 | Login | Login with locked-out user | High | regression |
| TC_UI_003 | Products | Verify product catalogue | High | regression |
| TC_UI_004 | Products | Verify product sorting by price (low to high) | Medium | regression |
| TC_UI_005 | Cart | Add product to shopping cart | High | smoke, regression |
| TC_UI_006 | Checkout | Validate mandatory checkout information | High | regression |
| TC_UI_007 | Checkout | Verify order summary and price calculation | High | regression |
| TC_UI_008 | Checkout | Complete order successfully | High | smoke, regression |
| TC_API_001 | Products | Get all products | High | smoke, regression |
| TC_API_002 | Products | Get a product by ID | High | smoke, regression |
| TC_API_003 | Products | Create a product (POST) | Medium | regression |
| TC_API_004 | Products | Update a product (PUT) | Medium | regression |
| TC_API_005 | Products | Partially update a product (PATCH) | Medium | regression |
| TC_API_006 | Products | Delete a product (DELETE) | Medium | regression |
| TC_API_007 | Negative | Non-existing product ID returns 404 | High | regression |
| TC_API_008 | Products | Every product matches the schema | High | regression |

There are 17 test cases (9 UI, 8 API), of which 5 are smoke.

## 6. Execution Matrix

| Project | Runs | Device |
|---|---|---|
| `api` | 8 API tests | None (no browser) |
| `chromium` | 9 UI tests | Desktop Chrome |
| `firefox` | 9 UI tests | Desktop Firefox |
| `webkit` | 9 UI tests | Desktop Safari engine |
| `mobile-chrome` | 9 UI tests | Pixel 7 (emulated) |
| `mobile-safari` | 9 UI tests | iPhone 14 (emulated) |

A full run executes 53 tests (45 UI runs and 8 API runs). API tests have their own project because they need no browser, so they run once instead of five times.

## 7. Test Suites and Execution Strategy

| Suite | Tag | Purpose |
|---|---|---|
| Smoke | `@smoke` | Fast check of critical paths (5 tests, Chromium plus API) |
| Regression | `@regression` | Full suite (17 test cases, 53 runs) |
| UI / API | `@ui` / `@api` | Run one layer on its own |

| Trigger | What runs |
|---|---|
| Pull request to `main` | Smoke on Chromium |
| Push to `main` | Full 53-test suite in 3 shards with one merged report, plus the full suite inside Docker |
| Nightly (02:30 UTC) | Same as push to `main` |
| Manual dispatch | Same as push to `main` |

**Rationale:** Pull requests get fast feedback from one browser. Merges and the nightly run cover the full browser matrix, so a browser-specific defect is caught shortly after it lands. Sharding splits the full run across three parallel jobs, and the blob reports are merged into one HTML report.

## 8. Framework Architecture

- `tests/ui`, `tests/api`: test specifications and assertions
- `pages`: Page Object Model classes
- `services`: API service layer
- `fixtures`: reusable Playwright fixtures
- `test-data`: external test data
- `schemas`: Zod API response schemas
- `config`: environment configuration
- `utils`: shared helpers

## 9. Reporting and CI/CD

- Playwright HTML report, merged from shard blob reports on CI
- Traces, screenshots and videos retained on failure
- GitHub Actions with least-privilege permissions and run cancellation
- Separate Docker job running the full suite in the pinned Playwright image
- `main` is protected: changes go through pull requests with a passing check

## 10. Planned Work

- AI-assisted testing with Playwright test agents (planner, generator, healer), with reviewed and documented output
- Basic accessibility checks
- Performance testing as a separate project

## 11. Out of Scope

- Real payment processing and financial transactions
- Production customer data
- Integration between the two demo applications
- Production load and stress testing

## 12. Known Limitations

- DummyJSON write operations are simulated, so tests verify the response and not persisted state.
- SauceDemo and DummyJSON are third-party services. A change or outage on their side can fail tests without any code change here. The nightly run is designed to catch that early.
- Mobile projects use device emulation (viewport, user agent, touch). They do not run on real devices or in the native browsers.
- WebKit on Linux approximates Safari but is not identical to it.
- The suite finishes in about a minute, so sharding here demonstrates the pattern and does not reduce run time. It becomes worthwhile as the suite grows.