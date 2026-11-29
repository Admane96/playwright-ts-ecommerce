# Test Cases Explained

This document describes every automated test in this project: **what** it checks, **how** it works,
and **why** it matters. It complements the [Test Plan](TEST_PLAN.md), which lists the cases in tables.

**In numbers:** 35 test cases, 71 executions per run.
The 18 UI tests run on 3 browser engines (Chromium, Firefox, WebKit) = 54 executions,
plus 10 API tests, 3 visual tests and 4 accessibility tests.

---

## Contents

1. [How the tests are built](#1-how-the-tests-are-built)
2. [UI end-to-end tests (TC-001 to TC-017)](#2-ui-end-to-end-tests)
3. [API tests (TC-101 to TC-109)](#3-api-tests)
4. [Visual regression tests (TC-201 to TC-203)](#4-visual-regression-tests)
5. [Accessibility tests (TC-301 to TC-304)](#5-accessibility-tests)
6. [Problems met and how they were solved](#6-problems-met-and-how-they-were-solved)

---

## 1. How the tests are built

**Page Object Model.** Each page of the site is represented by a class in `src/pages/` that holds its
locators and actions (for example `LoginPage.login(email, password)`). Tests describe the user's
intention and never contain raw selectors, so when the UI changes, only one class is updated.

**Custom fixtures.** Playwright fixtures in `src/fixtures/index.ts` inject ready-to-use page objects,
an API client, and test data into every test. The `registeredUser` fixture creates a brand-new account
through the API before the test and deletes it afterwards, even if the test fails. The `loggedInUser`
fixture goes one step further and logs that user in through the UI.

**Independent, parallel-safe tests.** Because every test creates its own unique data
(timestamp-based email), tests never share state, can run in any order and in parallel, and leave
no garbage on the shared public environment.

**Stable selectors.** Selectors use, in order of preference, the site's `data-qa` attributes
(configured as Playwright's test id), accessible roles and visible text. Fragile CSS paths are avoided.

**Flakiness control.** Third-party ads and cookie pop-ups are blocked at network level, all
assertions are web-first (they wait automatically, no fixed `sleep`), and retries are enabled only in
CI, where a test that passes on retry is reported as *flaky* instead of being hidden.

---

## 2. UI end-to-end tests

### Authentication

**TC-001 – Register a new user, verify it in the back-end, delete the account**
*Tags: @smoke @regression · Type: positive, cross-layer*
This test covers the full life of an account through the UI. It fills the first signup step (name and
email), then the complete "Account Information" form (title, password, birth date, newsletter,
address, country selected from a dropdown), and checks the "Account Created!" confirmation and the
"Logged in as <name>" label in the header. It then calls the API to confirm that the back-end really
stored the user with the right first name, last name and city, before deleting the account from the UI.
The steps are grouped with `test.step()` so the report reads like a manual test script.
*Why it matters:* registration is the entry point of every customer; checking the database through the
API proves the UI is not just showing a success message without saving anything.

**TC-002 – Signup is refused with an email that already exists**
*Tags: @regression · Type: negative*
A user is created through the API, then the test tries to sign up again with the same email and expects
the message "Email Address already exist!". *Why it matters:* duplicate accounts break login, orders and
customer data; this is a classic business rule that must be protected.

**TC-003 – Signup form requires name and email**
*Tags: @regression · Type: negative, validation*
The test clicks "Signup" with empty fields and checks that the browser blocks the submission: the URL
does not change and the name field reports itself invalid through the HTML5 `checkValidity()` API.
*Why it matters:* it verifies client-side validation without relying on an error text, which is a
technique worth knowing for native browser validation.

**TC-004 – A registered user can log in and log out**
*Tags: @smoke @regression · Type: positive*
Using an account prepared by the API, the test logs in, checks the "Logged in as" label, logs out,
and verifies that the user is back on the login page and the label is gone.
*Why it matters:* the most used path of any application; if it breaks, nobody can buy anything.

**TC-005 – Login is refused with invalid credentials (data-driven, 2 cases)**
*Tags: @regression · Type: negative*
One scenario is run with two data sets: an unknown email, and a valid email with a wrong password.
In both cases the message "Your email or password is incorrect!" must appear and the user must not be
logged in. *Why it matters:* shows data-driven testing (one test, several inputs) and checks that the
application does not reveal which part of the credentials is wrong.

### Product catalogue

**TC-006 – The products page lists all products**
*Tags: @smoke · Type: positive*
Opens the products page and checks the browser tab title, the "All Products" heading, and that more
than 10 product cards are displayed. *Why it matters:* a fast smoke check that the catalogue loads.

**TC-007 – Search returns only matching products, consistent with the API**
*Tags: @regression · Type: positive, cross-layer*
Searches for "jeans", checks that the "Searched Products" heading is shown, that every product name
contains the search term, and then calls the search API with the same term to verify that the UI shows
exactly the same number of results as the back-end returns.
*Why it matters:* a cross-layer check catches bugs where the front-end filters, truncates or paginates
results differently from the API.

**TC-008 – Search with no match shows an empty list**
*Tags: @regression · Type: negative*
Searches for a term that cannot exist and expects zero product cards.
*Why it matters:* edge case; the page must handle "no result" without error.

**TC-009 – Category filter (Women > Dress)**
*Tags: @regression · Type: positive*
Opens the "Women" category in the sidebar accordion, clicks "Dress", and checks the "Women - Dress
Products" heading and that products are shown. *Why it matters:* navigation by category is a main
shopping path on e-commerce sites.

**TC-010 – The product detail page shows all product information**
*Tags: @regression · Type: positive*
Opens the first product from the list and checks the URL, the product name, a price in the expected
format ("Rs. 500"), and the presence of Category, Availability, Condition and Brand.
*Why it matters:* missing product information directly reduces sales; the price format check uses a
regular expression.

### Shopping cart

**TC-011 – Two products in the cart, line totals are correct**
*Tags: @smoke @regression · Type: positive, calculation*
Adds two products from the list (handling the confirmation modal), opens the cart, and reads the whole
cart table into plain data objects (id, name, unit price, quantity, total). It checks the products are
the right ones, each quantity is 1, and each line total equals unit price × quantity.
*Why it matters:* money calculations are high-risk; reading the table into data makes the assertions
clear and reusable.

**TC-012 – The quantity chosen on the product page is kept in the cart**
*Tags: @regression · Type: positive, calculation*
Sets the quantity to 4 on the product page, adds to cart, and checks in the cart that the quantity is 4
and the total is 4 × unit price. *Why it matters:* a common source of real bugs (quantity reset to 1).

**TC-013 – A product can be removed until the cart is empty**
*Tags: @regression · Type: positive*
Adds one product, removes it from the cart, waits for the row to disappear, and checks the
"Cart is empty!" message. *Why it matters:* customers must be able to correct their cart.

**TC-014 – A guest is asked to log in before checkout**
*Tags: @regression · Type: negative, business rule*
As a non-logged-in visitor, adds a product and clicks "Proceed To Checkout"; a modal must ask the user
to register or log in. *Why it matters:* protects the rule that orders need an identified customer.

### Checkout

**TC-015 – A logged-in user places an order and downloads the invoice**
*Tags: @smoke @regression · Type: complete end-to-end journey (critical)*
The most complete test of the suite, organised in four steps:
1. adds two products and computes the expected total from the cart lines;
2. on the checkout page, checks that **both** the delivery and billing addresses contain the user's
   full name, address, city and country, and that the displayed total equals the computed total;
3. adds an order comment, pays with a test card and checks "Order Placed!";
4. downloads the invoice, saves it, reads the file content, checks it contains the customer's name
   and the total amount, and attaches the invoice to the test report.
*Why it matters:* this is the money path of the business. It also shows how to handle file downloads
and how to verify the content of a generated document, not only that a download happened.

### Contact & newsletter

**TC-016 – The contact form is sent with an attachment**
*Tags: @regression · Type: positive, file upload*
Fills the contact form, uploads a text file, handles the native browser confirmation dialog
("Press OK to proceed!") and checks the success message.
*Why it matters:* shows two techniques often asked in interviews: file upload and native dialogs.

**TC-017 – Newsletter subscription from the footer**
*Tags: @regression · Type: positive*
Scrolls to the footer, subscribes with a unique email and checks the success message.
*Why it matters:* a small but visible feature used on every page.

---

## 3. API tests

The API tests use a typed client (`src/api/AutomationExerciseApi.ts`). This API has a particularity:
it always answers HTTP 200 and puts the real status in a `responseCode` field of the JSON body.
The client hides this so tests assert on clean objects. API tests run first in CI: if the API is down,
the UI jobs do not start, which gives a clear root cause instead of dozens of UI failures.

**TC-101 – GET /api/productsList returns a well-formed product list**
*Tags: @api @smoke · Type: contract*
Checks the status, that the list is not empty, and the **contract of every product**: id is a number,
name and brand are strings, price follows the "Rs. <number>" format, category has the expected
structure. It also checks that product ids are unique.
*Why it matters:* contract testing catches breaking changes before the front-end or partners break.

**TC-102 – POST /api/productsList is not allowed**
*Tags: @api · Type: negative*
Sends the wrong HTTP method and expects code 405 with the message "This request method is not supported."
*Why it matters:* checks that endpoints reject methods they should not accept.

**TC-103 – GET /api/brandsList returns brands**
*Tags: @api · Type: contract*
Checks the status, that brands exist, and the exact shape of a brand object `{ id, brand }`.

**TC-104 – POST /api/searchProduct returns only matching products**
*Tags: @api · Type: positive*
Searches "top" and checks every returned product contains the term in its name or category.

**TC-105 – POST /api/searchProduct without parameter returns 400**
*Tags: @api · Type: negative*
Sends the request without the `search_product` parameter and expects a 400 with an explicit
"parameter is missing" message. *Why it matters:* error handling and clear error messages.

**TC-106 – Full account lifecycle: create, read, update, verify login, delete**
*Tags: @api @smoke · Type: end-to-end API (CRUD)*
In five steps: creates an account (201 "User created!"), reads it back by email and compares the data,
updates the city and checks the change was saved, verifies the credentials are accepted, then deletes
the account and checks that login is now refused (404).
*Why it matters:* covers Create, Read, Update and Delete in one coherent scenario and proves each
operation really changed the data.

**TC-107 – Creating an account with an existing email is refused**
*Tags: @api · Type: negative*
Expects 400 "Email already exists!". The same business rule as TC-002, tested at API level: if the
UI and API rules ever differ, one of the two tests will catch it.

**TC-108 – verifyLogin error cases (data-driven, 2 cases)**
*Tags: @api · Type: negative*
Wrong password must return 404; missing password must return 400.
*Why it matters:* distinguishes "bad credentials" from "bad request", two different error families.

**TC-109 – The API answers within an acceptable time**
*Tags: @api · Type: non-functional*
Measures the response time of the product list, records it in the report, and fails above 3 seconds.
*Why it matters:* a lightweight performance guard; real load testing belongs to a dedicated tool (k6).

---

## 4. Visual regression tests

Visual tests take a screenshot of a component and compare it pixel by pixel with an approved
**baseline image** stored in the repository. A difference above 1 % fails the test and the report shows
the expected image, the actual image and a diff. Baselines are generated on Linux by a dedicated
GitHub Action ("Update baselines") so they always match the CI environment, which avoids false
failures caused by fonts rendering differently on Windows or macOS. Before each screenshot the test
waits until the component is visible and web fonts are loaded.

**TC-201 – Login and signup forms** – protects the layout of the two forms, buttons and the "OR" badge.

**TC-202 – Header navigation** – protects the logo and menu shown on every page.

**TC-203 – Product information card** – protects the name, price, quantity field, "Add to cart" button
and product details block.

*Why it matters:* functional tests confirm a button works, but not that it is still visible, aligned
or the right colour. Visual tests catch CSS regressions that functional tests miss.

---

## 5. Accessibility tests

The accessibility tests use **axe-core**, the industry-standard engine, with WCAG 2.1 level A and AA
rules, on four key pages: **TC-301 Home, TC-302 Login, TC-303 Products, TC-304 Contact**.

**Strategy – accessibility baseline.** The site is a third-party demo that already has accessibility
issues we cannot fix. A "zero violation" rule would keep the pipeline red forever, and a gate that is
always red gets ignored. Instead, the list of violated rules for each page is saved as an approved
baseline. The test fails as soon as a **new** rule is violated, which is a regression. The full axe
report is attached to each test for analysis.

**Real defects found** (examples from the baseline):
- **Critical – `button-name`:** icon-only buttons (search, newsletter subscribe) have no accessible
  name, so a screen reader announces just "button" with no purpose.
- **Serious – `color-contrast`:** some text does not have enough contrast with its background.
- **Serious – `link-name`:** some links have no text a screen reader can read.

*Why it matters:* accessibility is a legal requirement in many countries (for example the European
Accessibility Act) and affects real users. Finding and documenting these issues is exactly the job of QA.

---

## 6. Problems met and how they were solved

**Ads and pop-ups covering buttons.** This demo site is known for third-party ads and consent pop-ups
that randomly cover elements, a classic cause of flaky UI tests.
*Prevention:* ad and consent domains are blocked at network level in a shared fixture, for every test,
from the start of the project.

**Bot protection on the shared environment.** After several runs in a short time, the site started
answering API calls with an HTML challenge page instead of JSON, and all API tests failed.
*Analysis:* the same suite was green 30 minutes earlier and the response was HTML, so this was an
environment issue, not an API defect.
*Solution:* the API client now detects this case, retries with increasing delays (3 s, 6 s, 9 s), and if
the problem persists, raises a dedicated `EnvironmentUnavailableError` with an explicit `ENVIRONMENT:` message.
*Second occurrence:* later, the site blocked only some CI machines: Chromium and WebKit passed while every
Firefox, visual and accessibility test failed in the same run. Each CI job runs on a different machine
with its own IP address, and only some addresses were blocked.
*Final solution:* an environment health check runs once per worker before any test. If the site answers
with a bot-protection page, every test of that worker is **skipped** with the reason written in the report,
instead of being counted as a product defect. A real API error (valid response, wrong data) still fails
the tests normally. The report stays honest: a red test means a product problem, a skipped test with an
`ENVIRONMENT:` reason means the environment was not available.
*Trade-off:* if the site were down for every user, tests would be skipped rather than failed. To keep this
visible, skipped tests appear in yellow with their reason in the report, and the daily scheduled run would
show a whole day of skipped tests, which is itself an alert to investigate.

**Unstable first screenshots.** The first visual baseline generation timed out because the components
were not fully rendered. *Solution:* wait for the component to be visible and for web fonts to load
before taking the screenshot, with a longer timeout dedicated to visual checks.

**Pipeline cost and feedback time.** *Solution:* API tests run first (about 15 seconds) and gate the
UI jobs; the three browsers then run in parallel; traces, screenshots and videos are kept only for
failed tests.
