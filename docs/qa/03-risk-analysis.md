# 03 · Risk analysis: Checkout with coupon

[← Index](README.md) · Previous: [Acceptance criteria](02-acceptance-criteria.feature) · Next: [Test plan](04-test-plan.md)

| Field       | Value                                   |
| ----------- | --------------------------------------- |
| Document ID | QA-CHK-03                               |
| Version     | 1.1 (2026-12-03), statuses after retest |
| Author      | John Doe                                |
| Review      | Product owner, developer                |

## Scoring

| Rating | Likelihood (L)               | Impact (I)                                  |
| ------ | ---------------------------- | ------------------------------------------- |
| 1      | Unlikely in normal use       | Cosmetic or easy workaround                 |
| 2      | Happens in some flows        | Customer blocked or confused, no money lost |
| 3      | Happens often or easy to hit | Wrong money, lost stock or data, security   |

**Score = L × I.** Priority: 6–9 **High** (test deepest, automate at several levels) · 3–4 Medium (automate the main cases) · 1–2 Low (checklist or accept).

## Risk register

| ID   | Risk                                                                                   | L   | I   | Score | Priority | Mitigation                                                                                                                                            | Owner   | Status                                                        | Rules               |
| ---- | -------------------------------------------------------------------------------------- | --- | --- | ----- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ------------------------------------------------------------- | ------------------- |
| R-01 | Wrong total: discount, rounding or shipping computed differently in the UI and the API | 2   | 3   | 6     | **High** | One shared pricing module for UI and API; unit tests for rounding; API and e2e tests compare totals for each delivery method with and without coupons | Dev, QA | Mitigated                                                     | BR-06, BR-07, BR-08 |
| R-02 | Free-shipping threshold checked before instead of after the coupon                     | 2   | 2   | 4     | Medium   | Boundary cases around $100 after discount (e.g. 2 × $50 with 10% off → $90 + $9.99)                                                                   | QA      | Mitigated                                                     | BR-07               |
| R-03 | Order charged although stock ran out, or stock goes negative                           | 2   | 3   | 6     | **High** | Stock check at order time (409); API tests check stock before and after                                                                               | Dev     | Mitigated                                                     | BR-13, BR-14        |
| R-04 | Cancelled orders do not return items to stock; invalid status changes                  | 2   | 3   | 6     | **High** | State transition tests for customer cancel and admin changes ([05](05-test-design.md#4-state-transitions-order-status))                               | Dev, QA | Mitigated: [TS-103](08-bug-reports.md#ts-103) found and fixed | BR-16, BR-17        |
| R-05 | Session expires during checkout and the customer is stuck with an error                | 3   | 2   | 6     | **High** | 401 handling: log out and return to checkout after login; e2e tests for both coupon and order                                                         | Dev, QA | Mitigated: [TS-101](08-bug-reports.md#ts-101) found and fixed | BR-15               |
| R-06 | Invalid or reused coupon accepted, or valid one refused because of case or spaces      | 2   | 2   | 4     | Medium   | Equivalence classes for codes; API and unit tests for case and spaces                                                                                 | QA      | Mitigated                                                     | BR-03, BR-05        |
| R-07 | Declined payment empties the cart or creates an order                                  | 1   | 3   | 3     | Medium   | Tests check cart and orders after 402                                                                                                                 | QA      | Mitigated                                                     | BR-11               |
| R-08 | Card data stored or shown in full                                                      | 1   | 3   | 3     | Medium   | Unit test: the order holds only the last 4 digits, never the CVC                                                                                      | Dev     | Mitigated                                                     | BR-14               |
| R-09 | API errors shown as an empty cart or lost order, double submission                     | 2   | 2   | 4     | Medium   | Network mocking tests (500, slow answers); loading state on the button                                                                                | Dev, QA | Mitigated: [TS-102](08-bug-reports.md#ts-102) found and fixed | BR-18               |
| R-10 | Checkout hard to use on phones or with assistive technology                            | 2   | 2   | 4     | Medium   | Mobile project; axe checks of every step in light and dark theme; manual keyboard charter                                                             | QA      | Open: EX-04, CL-27, CL-28 not run                             | BR-02               |
| R-11 | Customer sees or cancels another customer's order                                      | 1   | 3   | 3     | Medium   | API and e2e tests: other customers get 404                                                                                                            | Dev, QA | Mitigated                                                     | BR-16               |

## Heat map

| Likelihood ↓ / Impact → | 1   | 2                      | 3                |
| ----------------------- | --- | ---------------------- | ---------------- |
| **3**                   | –   | R-05                   | –                |
| **2**                   | –   | R-02, R-06, R-09, R-10 | R-01, R-03, R-04 |
| **1**                   | –   | –                      | R-07, R-08, R-11 |

## Residual risks

| ID    | Risk                                                                                            | Decision                                |
| ----- | ----------------------------------------------------------------------------------------------- | --------------------------------------- |
| RR-01 | Payments are simulated; a real provider (3-D Secure, timeouts, partial failures) is not covered | Accepted: test when a provider is added |
| RR-02 | Coupons are fixed seed data: no expiry, usage limits or per-customer rules to test              | Accepted: not part of the product       |
| RR-03 | Many simultaneous orders on the last item in stock; data is kept in memory                      | Accepted: load testing out of scope     |
