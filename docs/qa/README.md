# QA documentation: Checkout with coupon

Manual QA artifacts for one feature of **TechStore**, the demo shop in this repository. They link to the automated tests of the [framework](../../README.md).

**Feature:** a logged-in customer applies a coupon (`WELCOME10`, `GAMER20`, `QA50`) at checkout, pays with a card and gets a confirmed order; stock, cart and order status stay consistent, including cancellation and admin status changes.

## Artifacts

Start with the [QA process](00-qa-process.md): it explains the stages these documents come from.

| #   | Document                                              | What it answers                                                                            |
| --- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| 00  | [QA process](00-qa-process.md)                        | How a feature is tested: the six stages, who takes part and what each stage produces       |
| 01  | [Feature specification](01-feature-spec.md)           | What is built: user story, business rules BR-01…BR-18, scope                               |
| 02  | [Acceptance criteria](02-acceptance-criteria.feature) | When the feature is done, in Gherkin (AC-01…AC-14)                                         |
| 03  | [Risk analysis](03-risk-analysis.md)                  | What could go wrong, how likely and how bad, and how tests reduce it                       |
| 04  | [Test plan](04-test-plan.md)                          | How it is tested: levels, manual vs automated, environments, data, entry and exit criteria |
| 05  | [Test design](05-test-design.md)                      | Equivalence partitions, boundary values, decision table, order state diagram               |
| 06  | [Checklist and charters](06-checklist.md)             | Smoke and full checklist with results, exploratory charters                                |
| 07  | [Traceability matrix](07-traceability-matrix.md)      | Rule → criterion → design → checklist → automated test, with coverage                      |
| 08  | [Bug reports](08-bug-reports.md)                      | Three defects found and fixed, in Jira style                                               |
| 09  | [Test summary report](09-test-summary-report.md)      | Results, defects, open risks, go / no-go                                                   |

## How they relate

```mermaid
flowchart LR
    Q[00 QA process] --> S
    S[01 Spec<br/>business rules] --> A[02 Acceptance criteria]
    A --> R[03 Risks]
    R --> P[04 Test plan]
    P --> D[05 Test design]
    A --> D
    D --> C[06 Checklist<br/>and charters]
    A --> T[07 Traceability]
    D --> T
    C --> T
    T --> F[(Automated tests<br/>in the framework)]
    C --> B[08 Bug reports]
    B --> F
    T --> X[09 Summary report]
    B --> X
```

Business rules are the anchor: every acceptance criterion, test design item, checklist item and automated test traces back to a rule ID.

## Notes

- Values, messages and status codes come from the implemented application; results come from the test runs of 1–3 December 2026.
- Links to tests point to files in this repository; key ones also have a GitHub link.
- Diagrams use Mermaid, which GitHub renders.
