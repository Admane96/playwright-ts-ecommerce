# Test Plan – Automation Exercise e-commerce

## 1. Scope

| In scope | Out of scope |
|---|---|
| Account registration, login, logout, deletion | Real payment processing (demo card only) |
| Product catalogue: list, search, categories, details | Third-party ads and tracking scripts (blocked) |
| Cart: add, quantities, totals, removal | Performance under load (see a dedicated k6 project) |
| Checkout, order, invoice download | Email delivery |
| Contact form with attachment, newsletter | Mobile native apps |
| Public REST API (products, brands, search, accounts) | |
| Visual regression of key components | |
| Accessibility (WCAG 2.1 A/AA) of key pages | |

## 2. Approach

- **Test pyramid**: business rules are checked through the API first (fast, stable), the UI covers the user journeys, visual and accessibility checks protect the look and usability.
- **Independent tests**: every test creates its own data through the API (`registeredUser` fixture) and cleans it up, so tests run in parallel and in any order.
- **Cross-layer assertions**: some UI tests verify the result in the back-end (TC-001, TC-007).
- **Cross-browser**: UI tests run on Chromium, Firefox and WebKit.
- **Flakiness control**: ads and consent pop-ups are blocked at network level, web-first assertions (no fixed waits), retries only in CI and reported as *flaky*.

## 3. Test suites and tags

| Tag | Purpose | When it runs |
|---|---|---|
| `@smoke` | Critical paths, < 2 min | Every push / pull request |
| `@regression` | Full functional coverage | Every push + every weekday (schedule) |
| `@api` | REST API contract and rules | Every run, before UI tests |
| `@visual` | Screenshot comparison | Every run (after baselines exist) |
| `@a11y` | Accessibility regression | Every run (after baselines exist) |

## 4. Test cases

### UI – End-to-end

| ID | Title | Priority | Tags | Type |
|---|---|---|---|---|
| TC-001 | Register a new user, check it in the API, delete the account | High | smoke, regression | Positive |
| TC-002 | Signup refused with an existing email | High | regression | Negative |
| TC-003 | Signup form requires name and email | Medium | regression | Negative / validation |
| TC-004 | Login and logout with a registered user | High | smoke, regression | Positive |
| TC-005 | Login refused (unknown email / wrong password) – data-driven | High | regression | Negative |
| TC-006 | Products page lists all products | High | smoke | Positive |
| TC-007 | Search returns matching products, same count as the API | High | regression | Positive / cross-layer |
| TC-008 | Search with no match returns an empty list | Medium | regression | Negative |
| TC-009 | Category filter (Women > Dress) | Medium | regression | Positive |
| TC-010 | Product detail page shows name, price, category, availability, condition, brand | Medium | regression | Positive |
| TC-011 | Two products in the cart, line totals = unit price × quantity | High | smoke, regression | Positive / calculation |
| TC-012 | Quantity chosen on the product page is kept in the cart | High | regression | Positive / calculation |
| TC-013 | Remove a product until the cart is empty | Medium | regression | Positive |
| TC-014 | Guest is asked to log in before checkout | High | regression | Negative / business rule |
| TC-015 | Logged-in user orders, checks addresses and total, pays, downloads invoice | Critical | smoke, regression | End-to-end journey |
| TC-016 | Contact form sent with an attachment | Low | regression | Positive / file upload |
| TC-017 | Newsletter subscription from the footer | Low | regression | Positive |

### API

| ID | Endpoint | Check | Type |
|---|---|---|---|
| TC-101 | `GET /api/productsList` | 200, contract of every item, unique ids | Contract |
| TC-102 | `POST /api/productsList` | 405 method not supported | Negative |
| TC-103 | `GET /api/brandsList` | 200, brand schema | Contract |
| TC-104 | `POST /api/searchProduct` | Only matching products | Positive |
| TC-105 | `POST /api/searchProduct` (no param) | 400 parameter missing | Negative |
| TC-106 | create → get → update → verifyLogin → delete | Full account lifecycle (CRUD) | End-to-end API |
| TC-107 | `POST /api/createAccount` | 400 email already exists | Negative |
| TC-108 | `POST /api/verifyLogin` | 404 wrong password / 400 missing password – data-driven | Negative |
| TC-109 | `GET /api/productsList` | Response time < 3 s | Non-functional |

### Visual regression

| ID | Component |
|---|---|
| TC-201 | Login and signup forms |
| TC-202 | Header navigation |
| TC-203 | Product detail card (product image masked) |

### Accessibility (axe-core, WCAG 2.1 A/AA)

| ID | Page | Rule |
|---|---|---|
| TC-301 | Home | No new violated rule compared to the approved baseline |
| TC-302 | Login | idem |
| TC-303 | Products | idem |
| TC-304 | Contact | idem |

Existing violations found on the site are kept in the baseline and listed in each test's
"axe summary" annotation in the report. They are known defects of the third-party site.

## 5. Entry / exit criteria

- **Entry**: site reachable, API `GET /api/productsList` returns 200 (checked first by the API job).
- **Exit**: 100 % of `@smoke` tests pass; no failed `@regression` test without an analysed root cause; flaky tests are investigated and fixed or quarantined.

## 6. Risks

| Risk | Mitigation |
|---|---|
| Public shared environment, data changed by others | Unique data per test, created and deleted by the test |
| Ads and pop-ups covering elements | Blocked at network level in the fixture |
| Site rate limiting | Limited workers in CI |
| Site changes without notice | Daily scheduled run, visual baselines |
