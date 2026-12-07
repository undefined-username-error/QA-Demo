# 09 · Test summary report: Checkout with coupon

[← Index](README.md) · Previous: [Bug reports](08-bug-reports.md)

## Document control

| Field          | Value                                                         |
| -------------- | ------------------------------------------------------------- |
| Document ID    | QA-CHK-09                                                     |
| Version        | 1.0                                                           |
| Status         | Final                                                         |
| Date           | 2026-12-03                                                    |
| Author         | John Doe (QA)                                                 |
| Distribution   | Product owner, development team                               |
| Feature        | Checkout with coupon ([spec](01-feature-spec.md))             |
| Test period    | 2026-12-01 … 2026-12-03                                       |
| Build          | `main`, commit `7686e53`                                      |
| Environments   | Desktop Chrome, iPhone 17 (WebKit), API without a browser     |
| Test plan      | [QA-CHK-04 v1.2](04-test-plan.md)                             |
| Recommendation | **GO**, with the conditions in [section 7](#7-recommendation) |

Commit hashes in this report (`7686e53`, fix commits) refer to the original development history of the project; this repository was published as a single snapshot commit.

## 1. What was tested

| Area                                | Rules        | Covered by                      |
| ----------------------------------- | ------------ | ------------------------------- |
| Coupons: apply, validate            | BR-03…BR-05  | Unit, API, e2e                  |
| Totals, discount, shipping          | BR-06…BR-08  | Unit, API, e2e                  |
| Address and payment validation      | BR-09…BR-12  | Unit, API                       |
| Stock check, order creation         | BR-13, BR-14 | Unit, API, e2e                  |
| Cancellation and admin life cycle   | BR-16, BR-17 | Unit, API, e2e                  |
| Session expiry, API errors, loading | BR-15, BR-18 | e2e with network mocks          |
| Access and accessibility            | BR-01, BR-02 | e2e, axe (light and dark theme) |

All 18 business rules through 15 acceptance scenarios ([02](02-acceptance-criteria.feature)); details in the [traceability matrix](07-traceability-matrix.md). Not tested: real payment providers, coupon expiry or usage limits (not part of the product), visual regression (screenshot comparison), load and penetration testing.

## 2. Results

### Manual checks ([06](06-checklist.md))

| Type                 | Planned | Executed | Passed | Failed | Blocked | Not run |
| -------------------- | ------- | -------- | ------ | ------ | ------- | ------- |
| Smoke checklist      | 7       | 7        | 7      | 0      | 0       | 0       |
| Full checklist       | 21      | 16       | 16     | 0      | 0       | 5 ⏳    |
| Exploratory charters | 5       | 3        | 3 done | —      | 0       | 2 ⏳    |

The 5 checklist items not run are manual-only: removing a coupon and the one-coupon rule in the UI, the terms checkbox, real phones, and keyboard-only use. Their logic is covered by automated tests at other levels.

### Automated tests (latest full run, 2026-12-03)

| Suite                                       | Planned | Executed | Passed  | Failed | Skipped |
| ------------------------------------------- | ------- | -------- | ------- | ------ | ------- |
| Unit (Vitest), whole app                    | 647     | 647      | 647     | 0      | 0       |
| Playwright API, whole app                   | 58      | 58       | 58      | 0      | 0       |
| Playwright desktop (e2e, a11y, performance) | 127     | 121      | 121     | 0      | 6       |
| Playwright mobile (e2e, a11y, performance)  | 127     | 123      | 123     | 0      | 4       |
| **Total**                                   | **959** | **949**  | **949** | **0**  | **10**  |

Skipped tests are by design: performance budgets run only against the production build in CI, and the side-menu checks only on phones.

### Checkout-specific automated tests

| Level         | Files                                                                                      | Tests                                               |
| ------------- | ------------------------------------------------------------------------------------------ | --------------------------------------------------- |
| Unit          | `orders.test.ts`, `coupons.test.ts`, `card.test.ts`, `pricing.test.ts`, `checkout.test.ts` | 44 test definitions (more cases through parameters) |
| API           | `orders.api.spec.ts`, coupon test in `cart.api.spec.ts`                                    | 13                                                  |
| End-to-end    | `checkout.spec.ts`, 2 checkout tests in `network.spec.ts`                                  | 7 per project                                       |
| Accessibility | "checkout", "checkout steps" in light and dark theme                                       | 4 per project                                       |

### Requirement coverage

| Measure                               | Value          |
| ------------------------------------- | -------------- |
| Business rules with at least one test | 18 / 18 (100%) |
| Business rules fully automated        | 16 / 18 (89%)  |
| Acceptance scenarios mapped to tests  | 15 / 15 (100%) |

## 3. Defects

| ID                                 | Summary                                                  | Severity | Priority | Status   | Found by |
| ---------------------------------- | -------------------------------------------------------- | -------- | -------- | -------- | -------- |
| [TS-101](08-bug-reports.md#ts-101) | Checkout cannot continue after the session ends          | Major    | High     | Verified | EX-01    |
| [TS-102](08-bug-reports.md#ts-102) | Cart says "Your cart is empty" when the cart API fails   | Major    | Medium   | Verified | EX-02    |
| [TS-103](08-bug-reports.md#ts-103) | Admin cancel keeps stock low; any status change accepted | Major    | High     | Verified | EX-03    |

### By severity and status

| Severity  | Open  | Fixed, not verified | Verified | Total |
| --------- | ----- | ------------------- | -------- | ----- |
| Critical  | 0     | 0                   | 0        | 0     |
| Major     | 0     | 0                   | 3        | 3     |
| Minor     | 0     | 0                   | 0        | 0     |
| Trivial   | 0     | 0                   | 0        | 0     |
| **Total** | **0** | **0**               | **3**    | **3** |

### By priority

| Priority | Count |
| -------- | ----- |
| High     | 2     |
| Medium   | 1     |
| Low      | 0     |

Each fix has an automated regression test and a [root cause analysis](08-bug-reports.md#root-cause-analysis).

## 4. Defect metrics

> **Illustrative calculation.** These numbers come from 3 real defects and show how the metrics are calculated. Three data points are not statistical data; do not read them as a trend.

### Defect leakage

```text
Defect leakage = defects found after release / (defects found in testing + defects found after release) × 100%
               = 0 / (3 + 0) × 100% = 0%
```

The feature has not been released to real users, so "after release" means 0 by definition. The number becomes meaningful once production defects are tracked. All 3 defects escaped the **automated** tests of their time and were found by exploratory testing, which is why each RCA adds tests at the level that missed them.

### Time to fix and verify

| ID       | Found (assumed)  | Fixed (fix commit)         | Verified (regression run)  | Found → fixed  | Fixed → verified | Found → verified |
| -------- | ---------------- | -------------------------- | -------------------------- | -------------- | ---------------- | ---------------- |
| TS-101   | 2026-12-01 09:00 | 2026-12-01 19:11 `4c7a10c` | 2026-12-03 12:01 `7686e53` | 10 h 11 min    | 40 h 50 min      | 51 h 01 min      |
| TS-102   | 2026-12-03 09:00 | 2026-12-03 10:42 `de84fcf` | 2026-12-03 12:01 `7686e53` | 1 h 42 min     | 1 h 19 min       | 3 h 01 min       |
| TS-103   | 2026-12-01 09:00 | 2026-12-01 14:18 `aa7af1a` | 2026-12-03 12:01 `7686e53` | 5 h 18 min     | 45 h 43 min      | 51 h 01 min      |
| **Mean** |                  |                            |                            | **5 h 43 min** | **29 h 17 min**  | **35 h 01 min**  |

```text
MTTR (mean time to repair)  = Σ (fixed − found) / number of defects
                            = (10 h 11 min + 1 h 42 min + 5 h 18 min) / 3 ≈ 5 h 43 min
Mean time to verify         = Σ (verified − fixed) / number of defects ≈ 29 h 17 min
Mean time to resolve        = Σ (verified − found) / number of defects ≈ 35 h 01 min
```

**Sources and assumptions**

| Value    | Source                                                                                                                                                                                                                                                                                                               |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fixed    | Real: commit time of the fix commit in the original development history (time zone +02:00).                                                                                                                                                                                                                          |
| Verified | Real: commit `7686e53`, the build of the full regression run in which the defects were marked verified. Each regression test was committed with or seconds after its fix (`aa7af1a`, `0c82d69`, `8d83d62`), so automated verification was in fact immediate; the "verified" time is when a person closed the ticket. |
| Found    | **Assumed.** Only the date was recorded (the day of the exploratory charter). The start of the working day, 09:00, is used. A later real time would make "found → fixed" shorter.                                                                                                                                    |

## 5. Exit criteria

| Exit criterion ([test plan](04-test-plan.md#7-entry-and-exit-criteria))      | Result                                             | Met |
| ---------------------------------------------------------------------------- | -------------------------------------------------- | --- |
| All acceptance criteria covered and passing                                  | 15 / 15 scenarios mapped; all automated tests pass | ✅  |
| All automated checkout, order and cart tests pass on desktop, mobile and API | 0 failed                                           | ✅  |
| No open Critical or Major defects; Minor ones have a decision                | 0 open                                             | ✅  |
| Open manual items listed and accepted by the PO                              | 5 checklist items, 2 charters; listed in section 7 | ✅  |
| [Definition of Done](00-qa-process.md#definition-of-done) met                | 9 of 10 items; DoD-8 open                          | ⏳  |

## 6. Open risks

| ID                                          | Risk                                                                               | Impact on release              |
| ------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------ |
| [RR-01](03-risk-analysis.md#residual-risks) | Payments are simulated; behaviour with a real provider is unknown                  | None now; test with a provider |
| [R-10](03-risk-analysis.md#risk-register)   | Screen reader, keyboard-only use and real phones not checked by hand               | Low: axe checks pass           |
| [RR-03](03-risk-analysis.md#residual-risks) | Concurrent orders on the last item in stock not tested under load (in-memory data) | Low for a demo shop            |

## 7. Recommendation

| Decision | Reason                                                                                                                                |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| **GO**   | All acceptance criteria met, every business rule has automated coverage (two only partly), all automated suites pass, no open defects |

| Condition                                                             | Owner | Due                 |
| --------------------------------------------------------------------- | ----- | ------------------- |
| Run the 5 open manual checks (CL-09, CL-10, CL-15, CL-27, CL-28)      | QA    | Before next release |
| Run charters EX-04 (screen reader, keyboard) and EX-05 (coupon input) | QA    | Before next release |
| Keep the checkout tests in the CI pipeline                            | Dev   | Ongoing             |
