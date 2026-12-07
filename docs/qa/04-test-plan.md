# 04 · Test plan: Checkout with coupon

[← Index](README.md) · Previous: [Risk analysis](03-risk-analysis.md) · Next: [Test design](05-test-design.md)

## Document control

| Field       | Value                                     |
| ----------- | ----------------------------------------- |
| Document ID | QA-CHK-04                                 |
| Version     | 1.2                                       |
| Status      | Approved                                  |
| Date        | 2026-12-03                                |
| Author      | John Doe (QA)                             |
| Approved by | Product owner                             |
| Based on    | IEEE 829 / ISO/IEC/IEEE 29119-3 test plan |

### Revision history

| Version | Date       | Author   | Change                                                                                   |
| ------- | ---------- | -------- | ---------------------------------------------------------------------------------------- |
| 1.0     | 2026-12-01 | John Doe | First version: scope, approach, environments, criteria                                   |
| 1.1     | 2026-12-01 | John Doe | Added session expiry (BR-15) and admin status life cycle (BR-17) after TS-101 and TS-103 |
| 1.2     | 2026-12-03 | John Doe | Added API error states (BR-18) after TS-102; network mocking added to the approach       |

## 1. Purpose

Confirm that a customer can apply a coupon and place an order with the right totals, that invalid input is refused with clear messages, and that stock, cart and order status stay consistent. Testing depth follows the [risk analysis](03-risk-analysis.md#risk-register): High risks are covered at several levels.

## 2. Scope

### Test items

| Item              | Version / location                                                                                              |
| ----------------- | --------------------------------------------------------------------------------------------------------------- |
| TechStore web app | `main`, Nuxt 4.7, Vuetify 4.3                                                                                   |
| Pages             | `/cart`, `/checkout`, `/orders/:id`, `/admin` (Orders tab)                                                      |
| API               | `POST /api/coupons/validate`, `POST /api/orders`, `POST /api/orders/:id/cancel`, `PATCH /api/orders/:id/status` |

### Features to be tested

| Feature                           | Rules        | Risk level |
| --------------------------------- | ------------ | ---------- |
| Coupon apply, remove, validation  | BR-03…BR-05  | Medium     |
| Totals, discount, shipping        | BR-06…BR-08  | **High**   |
| Address and payment validation    | BR-09…BR-12  | Medium     |
| Order creation, stock, cart       | BR-13, BR-14 | **High**   |
| Cancellation and admin life cycle | BR-16, BR-17 | **High**   |
| Session expiry, API errors        | BR-15, BR-18 | **High**   |
| Access and accessibility          | BR-01, BR-02 | Medium     |

### Features not to be tested

| Feature                                   | Reason                                                      |
| ----------------------------------------- | ----------------------------------------------------------- |
| Real payment providers                    | Payment is simulated                                        |
| Taxes, currencies, gift cards             | Not in the product                                          |
| Coupon administration                     | Coupons are seed data                                       |
| Email confirmations                       | Not sent by the app                                         |
| Load, stress and penetration testing      | Separate activity; only access checks here                  |
| Visual regression (screenshot comparison) | Not used in this project; layout is checked by hand (CL-27) |

## 3. Approach

| Test type             | Level          | Tool                           | Manual / automated | Focus                                                                               |
| --------------------- | -------------- | ------------------------------ | ------------------ | ----------------------------------------------------------------------------------- |
| Unit                  | Component      | Vitest                         | Automated          | Pricing and card rules, coupon and order handlers, checkout helpers                 |
| API / contract        | Integration    | Playwright (no browser), Zod   | Automated          | Status codes, response contracts, totals, stock and cart side effects               |
| End-to-end            | System         | Playwright, desktop and mobile | Automated          | The checkout journey in a real browser                                              |
| Negative / resilience | System         | Playwright network mocks       | Automated          | API errors, slow answers, ended session                                             |
| State transition      | Component, API | Vitest, Playwright             | Automated          | Order status changes and their stock effects                                        |
| Accessibility         | System         | axe-core                       | Automated + manual | WCAG 2.1 AA on every step, light and dark theme; keyboard and screen reader by hand |
| Exploratory           | System         | Charters                       | Manual             | Unhappy paths, wording, flow comfort                                                |
| Regression            | All            | CI on every push, nightly run  | Automated          | Whole suite; nightly repeat runs to find flaky tests                                |

Test design techniques: equivalence partitioning, boundary values, decision table, state transitions, error guessing ([05-test-design.md](05-test-design.md)).

Rule of thumb: everything with a fixed expected result is automated; judgement calls (layout, wording, comfort) stay manual.

## 4. Environments

| Environment | Details                                                                 |
| ----------- | ----------------------------------------------------------------------- |
| Desktop     | Chrome (Playwright project `desktop`), 1280 × 720                       |
| Phone       | iPhone 17 profile on WebKit (Playwright project `mobile`)               |
| API         | Node.js 22.22.3, requests without a browser (project `api`)             |
| App         | Local dev server `http://localhost:3000`; CI tests the production build |
| CI          | GitHub Actions, Playwright container `v1.65.1-noble`, 2 shards          |
| Data        | In-memory store, reset before each run with `POST /api/test/reset`      |

## 5. Test data

| Data     | Values                                                                                                                                   |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Accounts | `customer@techstore.dev`, `admin@techstore.dev`, `locked@techstore.dev` (seed users); tests that change data register their own customer |
| Coupons  | `WELCOME10` (10%), `GAMER20` (20%), `QA50` (50%); unknown: `NOPE`                                                                        |
| Cards    | Valid `4242 4242 4242 4242`; declined `4000 0000 0000 0002`; wrong checksum `4242 4242 4242 4241`                                        |
| Expiry   | Valid `12/99`; expired `01/20`; malformed `13/30`, `6/30`                                                                                |
| Products | Created per test through the API (e.g. price $40, stock 20) so totals are known; deleted after the test                                  |

## 6. Roles and responsibilities

| Role          | Person / team | Responsibilities                                                               |
| ------------- | ------------- | ------------------------------------------------------------------------------ |
| QA engineer   | John Doe      | Plan, design, automation, manual and exploratory testing, bug reports, summary |
| Product owner | PO            | Business rules, acceptance criteria, defect priority, go / no-go decision      |
| Developer     | Dev team      | Unit tests, fixes, code review of test code, test data and reset endpoint      |
| DevOps        | Dev team      | CI pipeline, test reports, environments                                        |

## 7. Entry and exit criteria

| Type  | Criterion                                                                       | Check                                            |
| ----- | ------------------------------------------------------------------------------- | ------------------------------------------------ |
| Entry | The story meets the [Definition of Ready](00-qa-process.md#definition-of-ready) | Refinement                                       |
| Entry | The build is deployed and passes lint, type check and unit tests                | CI `quality` job                                 |
| Entry | Seed data and the reset endpoint work                                           | `reset` Playwright project                       |
| Exit  | All acceptance criteria covered and passing                                     | [Traceability matrix](07-traceability-matrix.md) |
| Exit  | All automated checkout, order and cart tests pass on desktop, mobile and API    | CI report                                        |
| Exit  | No open Critical or Major defects; Minor ones have a decision                   | [Bug reports](08-bug-reports.md)                 |
| Exit  | Open manual items are listed and accepted by the PO                             | [Summary report](09-test-summary-report.md)      |

## 8. Suspension and resumption criteria

| Suspend testing when                                                         | Resume when                                  |
| ---------------------------------------------------------------------------- | -------------------------------------------- |
| The smoke checklist (CL-01…CL-07) fails                                      | A fixed build passes the smoke checklist     |
| The test environment or the reset endpoint is down                           | The environment is back and a reset succeeds |
| A Critical defect blocks more than one checkout step                         | The fix is deployed                          |
| More than 20% of automated tests fail for one cause (e.g. a selector change) | The cause is fixed and a full run is green   |

## 9. Schedule and milestones

| Milestone                                    | Planned    | Actual     | Owner   |
| -------------------------------------------- | ---------- | ---------- | ------- |
| M1 Spec reviewed, acceptance criteria agreed | 2026-12-01 | 2026-12-01 | QA, PO  |
| M2 Test design and risk analysis done        | 2026-12-01 | 2026-12-01 | QA      |
| M3 Unit, API and e2e tests automated         | 2026-12-02 | 2026-12-03 | QA, Dev |
| M4 Checklist and charters executed           | 2026-12-02 | 2026-12-03 | QA      |
| M5 Fixes retested, regression run            | 2026-12-03 | 2026-12-03 | QA      |
| M6 Summary report, go / no-go                | 2026-12-03 | 2026-12-03 | QA, PO  |

## 10. Risks and contingencies

Product risks, their scores and mitigations are in the [risk register](03-risk-analysis.md#risk-register). Project risks:

| Risk                                         | Contingency                                            |
| -------------------------------------------- | ------------------------------------------------------ |
| Flaky end-to-end tests slow down the release | Retries in CI, nightly repeat runs, fix or quarantine  |
| Not enough time for manual items             | Open items listed as release conditions in the summary |

## 11. Deliverables

| #   | Document                                                                                         | When                              |
| --- | ------------------------------------------------------------------------------------------------ | --------------------------------- |
| 02  | [Acceptance criteria (Gherkin)](02-acceptance-criteria.feature)                                  | Requirement analysis              |
| 03  | [Risk analysis](03-risk-analysis.md)                                                             | Test planning                     |
| 05  | [Test design](05-test-design.md)                                                                 | Test case development             |
| 06  | [Checklist and exploratory charters](06-checklist.md)                                            | Test execution                    |
| 07  | [Traceability matrix](07-traceability-matrix.md)                                                 | Development, updated in execution |
| 08  | [Bug reports](08-bug-reports.md)                                                                 | Test execution                    |
| 09  | [Test summary report](09-test-summary-report.md)                                                 | Test closure                      |
| —   | Automated tests in this repository ([Playwright](../../playwright), unit tests next to the code) | Development                       |
| —   | Test reports: Playwright HTML, Allure, Monocart (CI artifacts)                                   | Every run                         |
