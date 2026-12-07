# 00 · QA process

[← Index](README.md) · Next: [Feature spec](01-feature-spec.md)

How a feature is tested in this project, from the user story to the go / no-go decision. It follows the Software Testing Life Cycle (STLC) in six stages. The other documents in this folder are the outputs of these stages for the **Checkout with coupon** feature.

## Stages

```mermaid
flowchart LR
    RA[1. Requirement analysis] --> TP[2. Test planning]
    TP --> TD[3. Test case development]
    TP --> ENV[4. Test environment setup]
    TD --> EX[5. Test execution]
    ENV --> EX
    EX -->|defect found| BUG[Bug report]
    BUG --> FIX[Developer fix]
    FIX --> RT[Retest and regression]
    RT -->|still failing| BUG
    RT -->|passed| EX
    EX -->|exit criteria met| CL[6. Test closure]
```

Stages 3 and 4 run in parallel. Execution loops through report → fix → retest until no blocking defect is left.

## Stage → artifacts → participants

| Stage                     | Artifacts                                                                                                                                                                     | QA            | PO                 | Dev                  | DevOps         |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- | ------------------ | -------------------- | -------------- |
| 1. Requirement analysis   | [Feature spec](01-feature-spec.md), [acceptance criteria](02-acceptance-criteria.feature)                                                                                     | Leads         | Answers, approves  | Reviews              | –              |
| 2. Test planning          | [Risk analysis](03-risk-analysis.md), [test plan](04-test-plan.md)                                                                                                            | Leads         | Agrees scope       | Estimates            | Environments   |
| 3. Test case development  | [Test design](05-test-design.md), [checklist](06-checklist.md), [Playwright tests](../../playwright/tests), [traceability matrix](07-traceability-matrix.md) v1               | Leads         | –                  | Reviews, unit tests  | –              |
| 4. Test environment setup | [Environments in the test plan](04-test-plan.md#4-environments), [reset endpoint](../../server/api/test/reset.post.ts), [CI workflow](../../.github/workflows/playwright.yml) | Defines needs | –                  | Test data, reset API | Leads          |
| 5. Test execution         | [Bug reports](08-bug-reports.md), test reports, updated [traceability matrix](07-traceability-matrix.md)                                                                      | Leads         | Prioritises bugs   | Fixes                | Keeps CI green |
| 6. Test closure           | [Test summary report](09-test-summary-report.md)                                                                                                                              | Leads         | Decides go / no-go | Gives input          | –              |

## Definition of Ready

A story is ready for testing work (stage 1 can finish and planning can start) when every item below is true. QA checks it in refinement; an item that is not met goes back to the PO as a question.

| #      | Item                                                                                      | Owner   | Checked for "Checkout with coupon"                                                   |
| ------ | ----------------------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------ |
| DoR-1  | User story in "As a … I want … so that …" form with a clear business value                | PO      | ✅ [Feature spec](01-feature-spec.md#user-story)                                     |
| DoR-2  | Business rules numbered (BR-xx) and agreed by PO, developer and QA                        | PO, QA  | ✅ BR-01…BR-18                                                                       |
| DoR-3  | Acceptance criteria written in Gherkin and approved                                       | PO, QA  | ✅ [AC-01…AC-14](02-acceptance-criteria.feature)                                     |
| DoR-4  | Error, empty and session-expiry behaviour described, not only the happy path              | PO, QA  | ✅ BR-05, BR-11, BR-13, BR-15, BR-18 (added after TS-101 and TS-102)                 |
| DoR-5  | Entities with a life cycle have a state diagram with allowed transitions and side effects | PO, Dev | ✅ [Order status](05-test-design.md#4-state-transitions-order-status) (after TS-103) |
| DoR-6  | Designs or wireframes available for every step and state                                  | PO      | ✅ Existing Vuetify pages                                                            |
| DoR-7  | API contract known (endpoints, status codes, error messages)                              | Dev     | ✅ [Feature spec](01-feature-spec.md) header, Zod schemas in the tests               |
| DoR-8  | Scope and out-of-scope agreed                                                             | PO, QA  | ✅ [In scope](01-feature-spec.md#in-scope)                                           |
| DoR-9  | Test data and environment needs known                                                     | QA, Dev | ✅ Seed users, coupons, test cards, reset endpoint                                   |
| DoR-10 | Non-functional needs stated (accessibility level, supported devices)                      | PO      | ✅ WCAG 2.1 AA, desktop Chrome and iPhone                                            |

## 1. Requirement analysis

**Goal:** understand what to test and find gaps in the requirements early, when they are cheap to fix.

**Activities**

- Read the user story and the designs.
- Clarify unclear rules with the product owner, for example: is there a minimum order for coupons? Is shipping discounted?
- Write acceptance criteria together in a refinement session with the PO, developer and QA.
- Number the business rules (BR-01…) so every later artifact can trace back to them.

| Entry criteria                                              | Exit criteria                                                                                       |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Story meets the [Definition of Ready](#definition-of-ready) | Business rules numbered and agreed; acceptance criteria approved by the PO; open questions answered |

**Deliverables:** [01-feature-spec.md](01-feature-spec.md), [02-acceptance-criteria.feature](02-acceptance-criteria.feature)

## 2. Test planning

**Goal:** decide scope, approach, risks and resources before writing tests.

**Activities**

- Set what is in and out of scope.
- Rate risks by likelihood × impact and decide where testing goes deepest.
- Split manual and automated work: fixed expected results are automated; judgement calls stay manual.
- Set the test levels (unit, API, end-to-end, accessibility), environments and test data.
- Define entry and exit criteria.

| Entry criteria                                | Exit criteria                                                      |
| --------------------------------------------- | ------------------------------------------------------------------ |
| Agreed business rules and acceptance criteria | Risk analysis and test plan reviewed; environments and data agreed |

**Deliverables:** [03-risk-analysis.md](03-risk-analysis.md), [04-test-plan.md](04-test-plan.md)

## 3. Test case development

**Goal:** turn the rules and criteria into concrete checks, with enough coverage and no waste.

**Activities**

- Apply test design techniques: equivalence partitions, boundary values, decision tables, state transitions.
- Write the smoke and full checklist and the exploratory charters.
- Write the automated tests: unit tests next to the code, Playwright API and end-to-end tests in [`playwright/tests`](../../playwright/tests).
- Build the first version of the traceability matrix to show every rule is covered.

| Entry criteria     | Exit criteria                                                                                  |
| ------------------ | ---------------------------------------------------------------------------------------------- |
| Test plan approved | Every business rule maps to at least one check; automated tests reviewed and in the repository |

**Deliverables:** [05-test-design.md](05-test-design.md), [06-checklist.md](06-checklist.md), [Playwright tests](../../playwright/tests), [07-traceability-matrix.md](07-traceability-matrix.md) (version 1)

## 4. Test environment setup

**Goal:** a stable, repeatable environment where every run starts from known data.

**Activities**

- Run the app locally (dev server) and in CI (production build).
- Seed data: fixed products, coupons and accounts (customer, admin, locked user).
- Reset all data before each run through `POST /api/test/reset` ([reset.post.ts](../../server/api/test/reset.post.ts)); the Playwright `reset` and `setup` projects call it and save logged-in sessions.
- Configure CI: lint, types, unit tests, API and browser tests in shards ([playwright.yml](../../.github/workflows/playwright.yml)), a nightly flaky check ([nightly.yml](../../.github/workflows/nightly.yml)).

| Entry criteria                                | Exit criteria                                                    |
| --------------------------------------------- | ---------------------------------------------------------------- |
| Environments and data agreed in the test plan | App reachable; reset works; a smoke run passes in CI and locally |

**Deliverables:** [environment section of the test plan](04-test-plan.md#4-environments), [reset endpoint](../../server/api/test/reset.post.ts), [CI workflow](../../.github/workflows/playwright.yml)

## 5. Test execution

**Goal:** find defects and prove the feature works.

**Activities**

- Order: smoke checks first (`npm run test:smoke`), then the full checklist, then exploratory charters, then the full automated run (`npm test`, `npm run test:unit`).
- Log every defect with steps, expected and actual result, severity and priority.
- Retest each fix and run regression so nothing else broke; add an automated test for each fixed defect.
- Keep the traceability matrix and checklist results up to date.

| Entry criteria                    | Exit criteria                                                                                      |
| --------------------------------- | -------------------------------------------------------------------------------------------------- |
| Environment ready; tests reviewed | All planned checks run or consciously skipped; no open blocking defects; all automated suites pass |

**Deliverables:** [08-bug-reports.md](08-bug-reports.md), test reports (`npm run test:report`, `npm run test:report:allure`, `npm run test:report:monocart`; in CI the `playwright-report`, `allure-report` and `monocart-report` artifacts), updated [07-traceability-matrix.md](07-traceability-matrix.md)

## 6. Test closure

**Goal:** decide if the feature can ship, and learn for the next one.

**Activities**

- Check the exit criteria from the test plan.
- Finalise the traceability matrix and the numbers (planned, passed, failed, not run).
- List open risks and what was not tested.
- Give a go / no-go recommendation with any conditions.
- Note lessons learned, for example: all three defects were found by exploratory charters, so charters stay in every test plan.

| Entry criteria     | Exit criteria                                              |
| ------------------ | ---------------------------------------------------------- |
| Execution finished | Summary report shared; PO has made the go / no-go decision |

**Deliverables:** [09-test-summary-report.md](09-test-summary-report.md)

## Definition of Done

A feature is done from the QA point of view when every item below is true. The [test summary report](09-test-summary-report.md#5-exit-criteria) checks the exit criteria against it.

| #      | Item                                                                                   | Evidence for "Checkout with coupon"                                                                            | Status |
| ------ | -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ------ |
| DoD-1  | Every acceptance criterion passes                                                      | [Traceability matrix](07-traceability-matrix.md): 15 scenarios mapped and passing                              | ✅     |
| DoD-2  | Every business rule traces to at least one test                                        | [Traceability matrix](07-traceability-matrix.md#coverage-summary): 18 of 18                                    | ✅     |
| DoD-3  | Automated tests for the feature are merged and run in CI (unit, API, e2e, a11y)        | [CI workflow](../../.github/workflows/playwright.yml)                                                          | ✅     |
| DoD-4  | All automated suites green on desktop, mobile and API                                  | [Summary report](09-test-summary-report.md#2-results)                                                          | ✅     |
| DoD-5  | No open Critical or Major defects; Minor ones have a decision                          | [Bug reports](08-bug-reports.md): 3 Major, all verified                                                        | ✅     |
| DoD-6  | Every fixed defect has a regression test and a root cause analysis                     | [RCA](08-bug-reports.md#root-cause-analysis)                                                                   | ✅     |
| DoD-7  | Accessibility: axe finds no WCAG 2.1 AA violations on every step, light and dark theme | a11y tests "checkout", "checkout steps"                                                                        | ✅     |
| DoD-8  | Manual checklist and exploratory charters run, or the open ones accepted by the PO     | [Checklist](06-checklist.md): 5 manual items and 2 charters not run, accepted as conditions                    | ⏳     |
| DoD-9  | Regression suite runs in CI on every push and nightly with repeats to find flaky tests | [CI workflow](../../.github/workflows/playwright.yml), [nightly workflow](../../.github/workflows/nightly.yml) | ✅     |
| DoD-10 | Test summary report written and the go / no-go decision made                           | [Summary report](09-test-summary-report.md)                                                                    | ✅     |
