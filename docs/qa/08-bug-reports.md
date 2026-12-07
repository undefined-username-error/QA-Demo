# 08 · Bug reports: Checkout with coupon

[← Index](README.md) · Previous: [Traceability matrix](07-traceability-matrix.md) · Next: [Test summary report](09-test-summary-report.md)

Defects found while testing checkout and the flows around it, written as tracker tickets. All three are fixed, verified and covered by automated regression tests.

## Overview

| ID                | Summary                                                  | Severity | Priority | Component        | Status   | Found      | Fix commit |
| ----------------- | -------------------------------------------------------- | -------- | -------- | ---------------- | -------- | ---------- | ---------- |
| [TS-101](#ts-101) | Checkout cannot continue after the session ends          | Major    | High     | Checkout UI      | Verified | 2026-12-01 | `4c7a10c`  |
| [TS-102](#ts-102) | Cart says "Your cart is empty" when the cart API fails   | Major    | Medium   | Cart UI          | Verified | 2026-12-03 | `de84fcf`  |
| [TS-103](#ts-103) | Admin cancel keeps stock low; any status change accepted | Major    | High     | Orders API/admin | Verified | 2026-12-01 | `aa7af1a`  |

Root cause analysis for each bug is in [Root cause analysis](#root-cause-analysis); defect metrics are in the [test summary report](09-test-summary-report.md#4-defect-metrics).

**Severity:** Critical (data loss, no workaround) · Major (core flow broken or wrong data) · Minor (workaround exists) · Trivial (cosmetic).
**Priority:** High (fix before release) · Medium (fix in this release if possible) · Low (backlog).

**About commit hashes.** Hashes such as `4c7a10c` or `7686e53` refer to the original development history of this project. This repository was published as a single snapshot commit, so those commits are not part of its history; the hashes are kept as plain text for reference.

**About the attachments.** They are real captures, not mock-ups. On 3 December 2026 each bug was reproduced again on the commit just before its fix: the old version was checked out in a temporary git worktree, its dev server ran on a spare port (`http://localhost:3100`), and a short Playwright script followed the steps and saved a viewport screenshot, the browser console (errors and warnings) and the API requests and responses. Server stack traces were removed from the response bodies. No Playwright trace was recorded.

---

## TS-101

**Checkout says "You must be logged in." and cannot continue after the session ends**

| Field       | Value                                                                                                                                                                 |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID          | TS-101                                                                                                                                                                |
| Summary     | Checkout shows "You must be logged in." on the Review step and offers no way to log in again                                                                          |
| Status      | Verified (Closed)                                                                                                                                                     |
| Severity    | Major: the customer cannot place the order; only a manual reload or a new login from the menu helps                                                                   |
| Priority    | High                                                                                                                                                                  |
| Component   | Checkout UI (`/checkout`, `app/pages/checkout.vue`)                                                                                                                   |
| Environment | Chromium 159 (Playwright 1.65.1), 1280 × 720, macOS; Nuxt 4.7, Vuetify 4.3                                                                                            |
| Build       | Found on `main` at `6504755`; reproduced on `6504755` (commit before the fix)                                                                                         |
| URL         | `http://localhost:3000/checkout` (found), `http://localhost:3100/checkout` (reproduction)                                                                             |
| Reporter    | John Doe                                                                                                                                                              |
| Date        | 2026-12-01                                                                                                                                                            |
| Found by    | Exploratory charter [EX-01](06-checklist.md#exploratory-charters)                                                                                                     |
| Related     | [BR-15](01-feature-spec.md#business-rules), [AC-10](02-acceptance-criteria.feature), risk [R-05](03-risk-analysis.md#risk-register)                                   |
| Fix commit  | `4c7a10c`: on a 401 the checkout logs the customer out and opens `/login?redirect=/checkout` (placing the order and applying a coupon)                                |
| Verified in | `7686e53`, e2e "asks to log in again when the session has ended" and "asks to log in again when a coupon is applied after the session has ended" (desktop and mobile) |
| Root cause  | See [RCA for TS-101](#rca-ts-101)                                                                                                                                     |

**Preconditions and test data**

- Seed customer `customer@techstore.dev`; data reset with `POST /api/test/reset`.
- Cart: 1 × ProBook 14 Ultra ($1,169.10).
- Address: Taylor Tester, 1 Automation Avenue, Testville, 10001, United States, +1 555 0142. Card `4242 4242 4242 4242`, `12/99`, CVC `123`. Standard delivery.

**Steps to reproduce**

1. Log in as the customer and add a product to the cart.
2. Open `/checkout` and complete the Shipping, Delivery and Payment steps.
3. End the session from another tab: `POST /api/auth/logout` with the same session cookie (answers 200).
4. On the Review step, accept the terms and press **Place order**.
5. Press **Place order** again.

**Expected result**

The customer is taken to `/login?redirect=/checkout` and, after logging in, returns to the checkout with the cart.

**Actual result**

| Check                    | Observed                                      |
| ------------------------ | --------------------------------------------- |
| Alert on the Review step | "You must be logged in."                      |
| `POST /api/orders`       | 401 Unauthorized, both attempts               |
| URL after the retry      | `/checkout` (no redirect to the login page)   |
| **Place order** button   | Still enabled; every retry fails the same way |
| Header                   | Still shows the customer avatar as logged in  |

**Attachments**

| File                                                              | Content                                                       |
| ----------------------------------------------------------------- | ------------------------------------------------------------- |
| [review-step-error.png](attachments/TS-101/review-step-error.png) | Review step with the alert after the second attempt           |
| [network.json](attachments/TS-101/network.json)                   | Logout from the other tab (200), two `POST /api/orders` (401) |
| [console.txt](attachments/TS-101/console.txt)                     | Browser console: two 401 errors for `/api/orders`             |
| [page.txt](attachments/TS-101/page.txt)                           | URL, alert text and button state after the retry              |

![TS-101: Review step showing "You must be logged in."](attachments/TS-101/review-step-error.png)

---

## TS-102

**Cart shows "Your cart is empty" when the cart API fails**

| Field       | Value                                                                                                                                        |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| ID          | TS-102                                                                                                                                       |
| Summary     | When `GET /api/cart` fails, the cart page shows the empty state instead of an error                                                          |
| Status      | Verified (Closed)                                                                                                                            |
| Severity    | Major: the customer is told the cart is empty although it is not, and the way to checkout is hidden                                          |
| Priority    | Medium: needs a server error to happen                                                                                                       |
| Component   | Cart UI (`/cart`, `app/pages/cart.vue`, `useCart`)                                                                                           |
| Environment | Chromium 159 (Playwright 1.65.1), 1280 × 720, macOS; also seen on iPhone 17 (WebKit) profile                                                 |
| Build       | Found and reproduced on `c5c3268` (commit before the fix)                                                                                    |
| URL         | `http://localhost:3000/cart` (found), `http://localhost:3100/cart` (reproduction)                                                            |
| Reporter    | John Doe                                                                                                                                     |
| Date        | 2026-12-03                                                                                                                                   |
| Found by    | Exploratory charter [EX-02](06-checklist.md#exploratory-charters), API failure simulated with a Playwright network mock                      |
| Related     | [BR-18](01-feature-spec.md#business-rules), [AC-13](02-acceptance-criteria.feature), risk [R-09](03-risk-analysis.md#risk-register)          |
| Fix commit  | `de84fcf`: "Could not load your cart." with **Retry**, placeholders while loading                                                            |
| Verified in | `7686e53`, e2e "cart shows an error instead of an empty cart", "cart shows placeholders while it loads"; unit tests for the cart error state |
| Root cause  | See [RCA for TS-102](#rca-ts-102)                                                                                                            |

**Preconditions and test data**

- Seed customer `customer@techstore.dev` with 2 × ProBook 14 Ultra in the cart (server answers `GET /api/cart` with 200 and the item).
- Network mock: `GET /api/cart` answers **500** `{"message": "Simulated failure"}`; other requests go to the server.

**Steps to reproduce**

1. Log in as the customer with a product in the cart.
2. Make `GET /api/cart` answer 500 (Playwright `page.route`).
3. Open `/cart`.

**Expected result**

An error such as "Could not load your cart." with a way to retry. The cart is not presented as empty.

**Actual result**

| Check                     | Observed                                                                                   |
| ------------------------- | ------------------------------------------------------------------------------------------ |
| Page content              | "Your cart is empty · Browse the shop and add something you like." + **Continue shopping** |
| Real cart on the server   | 2 × ProBook 14 Ultra, subtotal $2,338.20                                                   |
| **Checkout** button       | Not shown                                                                                  |
| Error message to the user | None                                                                                       |
| Console                   | Four 500 errors for `/api/cart` (the page asks several times)                              |

**Attachments**

| File                                                            | Content                                                      |
| --------------------------------------------------------------- | ------------------------------------------------------------ |
| [cart-shows-empty.png](attachments/TS-102/cart-shows-empty.png) | Cart page with the empty state                               |
| [network.json](attachments/TS-102/network.json)                 | Real cart from the server (200) and the mocked failure (500) |
| [console.txt](attachments/TS-102/console.txt)                   | Browser console: 500 errors for `/api/cart`                  |
| [page.txt](attachments/TS-102/page.txt)                         | Empty state text and checkout button state                   |

![TS-102: cart page showing "Your cart is empty"](attachments/TS-102/cart-shows-empty.png)

---

## TS-103

**Admin cancelling an order does not restore stock, and any status change is accepted**

| Field       | Value                                                                                                                                                                                                                                      |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| ID          | TS-103                                                                                                                                                                                                                                     |
| Summary     | `PATCH /api/orders/:id/status` keeps the stock when an admin cancels and accepts changes outside the order life cycle                                                                                                                      |
| Status      | Verified (Closed)                                                                                                                                                                                                                          |
| Severity    | Major: stock is lost for good, and order history can show impossible changes (delivered → pending)                                                                                                                                         |
| Priority    | High                                                                                                                                                                                                                                       |
| Component   | Orders API (`server/api/orders/[id]/status.patch.ts`), admin dashboard (`/admin`, Orders tab)                                                                                                                                              |
| Environment | API on Node.js 22.22.3; dashboard in Chromium 159 (Playwright 1.65.1), 1280 × 720, macOS                                                                                                                                                   |
| Build       | Found and reproduced on `44890f4` (commit before the fix)                                                                                                                                                                                  |
| URL         | `http://localhost:3000/admin` (found), `http://localhost:3100/admin` and `/api/orders/ORD-1001/status` (reproduction)                                                                                                                      |
| Reporter    | John Doe                                                                                                                                                                                                                                   |
| Date        | 2026-12-01                                                                                                                                                                                                                                 |
| Found by    | Exploratory charter [EX-03](06-checklist.md#exploratory-charters)                                                                                                                                                                          |
| Related     | [BR-17](01-feature-spec.md#business-rules), [AC-12](02-acceptance-criteria.feature), risk [R-04](03-risk-analysis.md#risk-register)                                                                                                        |
| Fix commit  | `aa7af1a`: admin cancel restores stock; only pending → paid/cancelled, paid → shipped/cancelled, shipped → delivered; others answer **409** "An order that is delivered cannot become pending."; the dashboard lists only allowed statuses |
| Verified in | `7686e53`, unit "puts the items back in stock when an admin cancels an order", "allows … to …" (5), "rejects … to … with 409" (8); API "lets an admin move an order to delivered"                                                          |
| Root cause  | See [RCA for TS-103](#rca-ts-103)                                                                                                                                                                                                          |

**Preconditions and test data**

- Seed customer `customer@techstore.dev` and admin `admin@techstore.dev`; data reset.
- Product 1, ProBook 14 Ultra, stock 12.

**Steps to reproduce**

1. As the customer, order 3 × ProBook 14 Ultra (stock 12 → 9; the order is paid).
2. As the admin, open `/admin` → **Orders** and set the order's status to **cancelled**.
3. Check the product's stock (`GET /api/products/1`).
4. Set the same order to **delivered**, then open the status menu again and choose **pending**.

**Expected result**

Cancelling returns the 3 items (stock 12), as a customer cancel does. Changes outside the life cycle (cancelled → delivered, delivered → pending) are refused with 409, and the dashboard does not offer them.

**Actual result**

| Check                                | Observed                                         |
| ------------------------------------ | ------------------------------------------------ |
| Stock before the order / after order | 12 / 9                                           |
| Stock after the admin cancelled      | **9** (expected 12)                              |
| cancelled → delivered                | 200 OK, accepted                                 |
| delivered → pending                  | 200 OK, accepted; the menu offers every status   |
| Final status history                 | pending → paid → cancelled → delivered → pending |

**Attachments**

| File                                                              | Content                                                                            |
| ----------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| [admin-status-menu.png](attachments/TS-103/admin-status-menu.png) | Dashboard: a delivered order whose status menu still offers pending, paid, shipped |
| [api-log.json](attachments/TS-103/api-log.json)                   | Every request and response in order: order, stock checks, three status changes     |
| [summary.txt](attachments/TS-103/summary.txt)                     | Stock before and after, status history                                             |
| [console.txt](attachments/TS-103/console.txt)                     | Browser console: no errors (the bug is silent)                                     |

The stock defect has no visible UI symptom at the moment it happens, so the API log is the main evidence; the screenshot shows the status part.

![TS-103: admin status menu for a delivered order offers every status](attachments/TS-103/admin-status-menu.png)

---

## Root cause analysis

Method: **5 whys** from the symptom to the cause in the process, then the gap in testing that let the bug through, then actions. **Corrective** actions fix this bug; **preventive** actions stop the same kind of bug from coming back.

| ID     | Root cause (short)                                                            | Introduced in       | Escaped from                                              | Caught by                                      |
| ------ | ----------------------------------------------------------------------------- | ------------------- | --------------------------------------------------------- | ---------------------------------------------- |
| TS-101 | The checkout treated a 401 like any other error; no rule for session expiry   | Code / requirements | Unit, e2e (no test ended a session mid-flow)              | Exploratory testing (EX-01)                    |
| TS-102 | The cart had no error state: a failed load left the empty initial cart        | Code / design       | Unit, e2e (only successful API answers tested)            | Exploratory testing with network mocks (EX-02) |
| TS-103 | Stock restore lived only in the customer cancel handler; no status life cycle | Code / requirements | Unit (handler tests checked only that the status changed) | Exploratory testing (EX-03)                    |

### RCA TS-101

| Step                   | Answer                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Problem                | After the session ended, **Place order** showed "You must be logged in." and every retry failed; no way to log in was offered.                                                                                                                                                                                                                                                                                               |
| Why 1                  | The Review step showed the API message from the 401 and stayed on the page.                                                                                                                                                                                                                                                                                                                                                  |
| Why 2                  | `placeOrder` and `applyCoupon` in `checkout.vue` sent every error to the same `apiErrorMessage` alert.                                                                                                                                                                                                                                                                                                                       |
| Why 3                  | The page had no handling for 401: the session was checked only when the page opened (route middleware), not on later calls.                                                                                                                                                                                                                                                                                                  |
| Why 4                  | The story did not say what happens when the session ends during checkout, so nobody designed it.                                                                                                                                                                                                                                                                                                                             |
| Why 5 (root cause)     | Session expiry was not part of the requirements or the test design for multi-step flows.                                                                                                                                                                                                                                                                                                                                     |
| Why not caught earlier | Unit tests covered `useAuth` with a valid session only. The e2e suite was being built and had no test that ends the session mid-flow. Error guessing was not part of the design.                                                                                                                                                                                                                                             |
| Corrective action      | `4c7a10c`: on 401 the checkout calls `logout('/checkout')`, which opens `/login?redirect=/checkout`; [`isUnauthorized`](../../app/utils/format.ts) helper with unit tests.                                                                                                                                                                                                                                                   |
| Preventive action      | Rule [BR-15](01-feature-spec.md#business-rules) and [AC-10](02-acceptance-criteria.feature) added; e2e regression tests in [checkout.spec.ts](https://github.com/undefined-username-error/QA-Demo/blob/main/playwright/tests/e2e/checkout/checkout.spec.ts) ("asks to log in again when the session has ended", "… when a coupon is applied …"); session expiry added to the test design ([EP-08, DT-6](05-test-design.md)). |

### RCA TS-102

| Step                   | Answer                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Problem                | With `GET /api/cart` failing, the cart page said "Your cart is empty" and hid the checkout.                                                                                                                                                                                                                                                                                                                                        |
| Why 1                  | The page showed the empty state because `cart.items` was empty.                                                                                                                                                                                                                                                                                                                                                                    |
| Why 2                  | The failed request did not change `cart`, so it kept its initial value: an empty cart.                                                                                                                                                                                                                                                                                                                                             |
| Why 3                  | `useCart` had `cart` and `loading`, but no `error` state, so the page could not tell "empty" from "not loaded".                                                                                                                                                                                                                                                                                                                    |
| Why 4                  | The page was designed for two states (has items, empty); loading and error states were not designed.                                                                                                                                                                                                                                                                                                                               |
| Why 5 (root cause)     | UI states for failing or slow APIs were not part of the design checklist for data pages.                                                                                                                                                                                                                                                                                                                                           |
| Why not caught earlier | All tests ran against a working API: unit tests of `useCart` mocked only successful answers, and e2e tests had no network mocks yet.                                                                                                                                                                                                                                                                                               |
| Corrective action      | `de84fcf`: `useCart` gets an `error` state; the cart shows "Could not load your cart." with **Retry** and placeholders while loading.                                                                                                                                                                                                                                                                                              |
| Preventive action      | Rule [BR-18](01-feature-spec.md#business-rules) and [AC-13](02-acceptance-criteria.feature); unit tests in [useCart.test.ts](../../app/composables/useCart.test.ts); network mock helpers in [network.ts](../../playwright/utils/network.ts) and regression tests in [network.spec.ts](https://github.com/undefined-username-error/QA-Demo/blob/main/playwright/tests/e2e/network/network.spec.ts) for cart, catalog and checkout. |

### RCA TS-103

| Step                   | Answer                                                                                                                                                                                                                                                                                                                           |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Problem                | An admin cancel kept the stock low, and any status change (even delivered → pending) was accepted.                                                                                                                                                                                                                               |
| Why 1                  | `PATCH /api/orders/:id/status` only set the new status and added it to the history.                                                                                                                                                                                                                                              |
| Why 2                  | Putting items back in stock was written inside the customer cancel handler (`cancel.post.ts`) and was not shared.                                                                                                                                                                                                                |
| Why 3                  | There was no single definition of allowed status changes for the API and the dashboard to use.                                                                                                                                                                                                                                   |
| Why 4                  | The order life cycle was described only as a list of statuses, not as a state diagram with transitions and side effects.                                                                                                                                                                                                         |
| Why 5 (root cause)     | The order status was treated as a plain field instead of a state machine, in the requirements and in the code.                                                                                                                                                                                                                   |
| Why not caught earlier | Handler unit tests checked that the status changed, not stock or invalid transitions. No state transition test design existed for orders.                                                                                                                                                                                        |
| Corrective action      | `aa7af1a`: one `orderTransitions` table in [shared/utils/orders.ts](../../shared/utils/orders.ts) and one `setOrderStatus` that restores stock; invalid changes answer 409; the dashboard offers only allowed statuses.                                                                                                          |
| Preventive action      | Rule [BR-17](01-feature-spec.md#business-rules) and [AC-12](02-acceptance-criteria.feature); state transition design [ST-01…ST-09](05-test-design.md#4-state-transitions-order-status); unit tests in [orders.test.ts](../../server/api/orders/orders.test.ts) for every allowed (5) and refused (8) change and for the restock. |

### Lessons learned

| #   | Lesson                                                                    | Action in the process                                                                                                |
| --- | ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| 1   | All three bugs were in "unhappy" paths the requirements did not describe. | Definition of Ready asks for error, empty and session-expiry behaviour ([00](00-qa-process.md#definition-of-ready)). |
| 2   | Tests at every level used only working APIs and valid sessions.           | Network mocks and session expiry are standard e2e cases; error guessing in test design.                              |
| 3   | Status fields with side effects need a state diagram.                     | State transition testing is required for any entity with a life cycle.                                               |
| 4   | Exploratory charters found all three bugs.                                | Keep time-boxed charters in every feature's plan, not only scripted checks.                                          |
