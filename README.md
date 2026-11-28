# Playwright + TypeScript – E-commerce Test Automation

[![Playwright Tests](../../actions/workflows/playwright.yml/badge.svg)](../../actions/workflows/playwright.yml)

End-to-end, API, visual and accessibility test automation for the demo e-commerce site
[automationexercise.com](https://automationexercise.com), built with **Playwright** and **TypeScript**.

> Portfolio project by **Amine Admane** – QA / Test Automation.
> Live test report (Allure): [amineadmane.fr/playwright-ts-ecommerce](http://amineadmane.fr/playwright-ts-ecommerce/)

---

## What this project demonstrates

| Skill | Where to look |
|---|---|
| **Page Object Model** | [`src/pages/`](src/pages) – one class per page, shared header in `BasePage` |
| **Custom fixtures** | [`src/fixtures/index.ts`](src/fixtures/index.ts) – page objects, API client, `registeredUser`, `loggedInUser` |
| **Test data setup through the API** | `registeredUser` creates a unique account via REST before the test and deletes it after |
| **Stable selectors** | `data-qa` attributes as test ids, roles and visible text – no fragile CSS paths |
| **API testing** | [`tests/api/`](tests/api) – contract checks, CRUD lifecycle, negative cases, response time |
| **Cross-layer checks** | UI result verified in the back-end (TC-001, TC-007) |
| **Data-driven tests** | Parameterised negative logins (TC-005, TC-108) |
| **Visual regression** | [`tests/visual/`](tests/visual) – `toHaveScreenshot` with masking |
| **Accessibility** | [`tests/a11y/`](tests/a11y) – axe-core WCAG 2.1 AA with a regression baseline |
| **Cross-browser** | Chromium, Firefox, WebKit |
| **Flakiness control** | Ads blocked at network level, web-first assertions, no fixed waits, CI retries reported as flaky |
| **CI/CD** | [GitHub Actions](.github/workflows/playwright.yml) – API → 3 browsers in parallel → visual & a11y → Allure report on GitHub Pages |
| **Test documentation** | [`docs/TEST_PLAN.md`](docs/TEST_PLAN.md) – scope, strategy, 35 test cases with IDs, risks · [`docs/TEST_CASES_EXPLAINED.md`](docs/TEST_CASES_EXPLAINED.md) – every test explained, problems met and solutions |

## Test coverage

**35 test cases – 71 executions** (UI tests × 3 browsers).

| Suite | Cases | Examples |
|---|---|---|
| UI end-to-end | 18 | Registration, login, search, cart totals, full checkout with invoice download |
| API | 10 | Products contract, account CRUD lifecycle, 400/404/405 error cases |
| Visual | 3 | Login forms, header, product card |
| Accessibility | 4 | Home, login, products, contact |

Full list with IDs and priorities: [docs/TEST_PLAN.md](docs/TEST_PLAN.md).

## Project structure

```
├── src/
│   ├── api/            # Typed REST API client
│   ├── data/           # Test data factory (unique users, test card)
│   ├── fixtures/       # Custom Playwright fixtures
│   ├── pages/          # Page Object Model
│   └── utils/          # Helpers (price parsing)
├── tests/
│   ├── api/            # API tests
│   ├── e2e/            # UI tests by feature: auth, products, cart, checkout, contact
│   ├── visual/         # Visual regression
│   ├── a11y/           # Accessibility
│   └── assets/         # Files used by tests (upload)
├── docs/TEST_PLAN.md
├── playwright.config.ts
└── .github/workflows/  # CI pipelines
```

## Run it locally

Requirements: Node.js 20+.

```bash
npm ci
npx playwright install --with-deps

npm test                 # everything
npm run test:smoke       # critical paths only
npm run test:api         # API only
npm run test:e2e         # UI on the 3 browsers
npm run test:headed      # watch the browser (Chromium)
npm run test:ui          # Playwright UI mode
npm run report           # open the HTML report
```

Allure report:

```bash
npm run allure:generate && npm run allure:open
```

## CI pipeline

```
push / PR / weekday schedule
        │
        ▼
   API tests (+ typecheck)
        │
   ┌────┼──────────┬──────────────────┐
   ▼    ▼          ▼                  ▼
Chromium Firefox  WebKit       Visual & a11y
   └────┴──────────┴──────────────────┘
        │
        ▼
 Allure report → GitHub Pages
```

- UI jobs only start if the API is healthy (fail fast, clear root cause).
- Traces, screenshots and videos are kept for failed tests only.
- A test that passes only after a retry is reported as **flaky** to be investigated, not hidden.

### Visual and accessibility baselines

Baselines are generated on Linux by the **Update baselines** workflow
(Actions tab → *Update baselines* → *Run workflow*), so they always match the CI environment.
Run it once after the first push, then each time the UI changes on purpose.

## Design decisions

- **Why block ads?** They are not part of the product under test and randomly cover buttons – the main cause of flaky tests on this site.
- **Why an accessibility baseline instead of "zero violations"?** The site is a third-party demo with existing issues. A gate that is always red is ignored; a baseline catches every *new* violation while known issues stay documented in the report.
- **Why create users through the API?** It is ~10× faster than the UI signup, and makes every test independent and parallel-safe.
