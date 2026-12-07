# 01 · Feature specification: Checkout with coupon

[← Index](README.md) · Previous: [QA process](00-qa-process.md) · Next: [Acceptance criteria](02-acceptance-criteria.feature)

| Field       | Value                                                                                                           |
| ----------- | --------------------------------------------------------------------------------------------------------------- |
| Document ID | QA-CHK-01                                                                                                       |
| Version     | 1.1 (2026-12-03)                                                                                                |
| Author      | John Doe                                                                                                        |
| Product     | TechStore demo shop (Nuxt 4, Vuetify 4, REST API)                                                               |
| Feature     | Checkout with coupon                                                                                            |
| Pages       | `/cart`, `/checkout`, `/orders/:id`                                                                             |
| API         | `POST /api/coupons/validate`, `POST /api/orders`, `POST /api/orders/:id/cancel`, `PATCH /api/orders/:id/status` |
| Status      | Implemented, tested                                                                                             |

## User story

> **As a** logged-in customer
> **I want to** apply a coupon code at checkout and pay for my cart
> **so that** I get the discount and receive a confirmed order.

## Business rules

Priority levels: Must / Should / Could / Won't. Three rules were made explicit after defects showed that the story did not describe them.

| ID    | Rule                                                                                                                                                                                                                            | Priority | Source                                               | Acceptance criteria                            |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ---------------------------------------------------- | ---------------------------------------------- |
| BR-01 | Only a logged-in customer can open the checkout. A visitor is sent to `/login?redirect=/checkout`. An empty cart sends the customer back to `/cart`.                                                                            | Must     | User story, refinement (PO, Dev, QA)                 | [AC-14](02-acceptance-criteria.feature)        |
| BR-02 | Checkout has four steps: **Shipping** (address), **Delivery**, **Payment**, **Review**. The order is placed from the Review step.                                                                                               | Must     | User story, refinement (PO, Dev, QA)                 | [AC-05](02-acceptance-criteria.feature)        |
| BR-03 | Valid coupon codes are `WELCOME10` (10%), `GAMER20` (20%) and `QA50` (50%). Codes are not case-sensitive and spaces around them are ignored (`welcome10`, `WELCOME10`).                                                         | Must     | User story, refinement (PO, Dev, QA)                 | [AC-01](02-acceptance-criteria.feature)        |
| BR-04 | One coupon per order. An applied coupon shows as a chip (`WELCOME10: 10% off your order`) and can be removed. There is no minimum order value.                                                                                  | Should   | User story, refinement (PO, Dev, QA)                 | [AC-01, AC-03](02-acceptance-criteria.feature) |
| BR-05 | An unknown code shows **"Coupon code is not valid."** under the field and changes no totals (`POST /api/coupons/validate` → **404**).                                                                                           | Must     | User story, refinement (PO, Dev, QA)                 | [AC-02](02-acceptance-criteria.feature)        |
| BR-06 | The discount is taken from the merchandise subtotal (after product discounts), rounded to the cent: `round(subtotal × percent) / 100`. Shipping is never discounted.                                                            | Must     | User story, refinement (PO, Dev, QA)                 | [AC-01](02-acceptance-criteria.feature)        |
| BR-07 | Shipping: **Standard** $9.99, free when the subtotal **after the coupon** is $100.00 or more; **Express** $24.99; **Store pickup** free.                                                                                        | Must     | User story, refinement (PO, Dev, QA)                 | [AC-04](02-acceptance-criteria.feature)        |
| BR-08 | Total = subtotal − discount + shipping, rounded to the cent. The Review step's button shows it: **"Place order · $X"**.                                                                                                         | Must     | User story, refinement (PO, Dev, QA)                 | [AC-04, AC-05](02-acceptance-criteria.feature) |
| BR-09 | Address: full name ≥ 2, street ≥ 3, city ≥ 2 characters; country required (picked from a list); ZIP 3–10 letters, digits, spaces or dashes; phone 7–20 digits, spaces, `( ) -`, optional leading `+`.                           | Must     | User story, refinement (PO, Dev, QA)                 | [AC-07](02-acceptance-criteria.feature)        |
| BR-10 | Payment: card number of 13–19 digits passing the Luhn check; expiry `MM/YY` in the current month or later; CVC of 3 or 4 digits; name on card required.                                                                         | Must     | User story, refinement (PO, Dev, QA)                 | [AC-07](02-acceptance-criteria.feature)        |
| BR-11 | The card `4000 0000 0000 0002` is declined: **"Your card was declined."** (**402**). The cart and stock stay as they were.                                                                                                      | Must     | User story, refinement (PO, Dev, QA)                 | [AC-06](02-acceptance-criteria.feature)        |
| BR-12 | The terms of sale must be accepted before "Place order" is enabled. Delivery notes are optional, up to 300 characters.                                                                                                          | Must     | User story, refinement (PO, Dev, QA)                 | [AC-08](02-acceptance-criteria.feature)        |
| BR-13 | If the stock ran out after the product was added, the order is refused with **"Only N of {product} in stock."** (**409**). Nothing is charged or changed.                                                                       | Must     | User story, refinement (PO, Dev, QA)                 | [AC-09](02-acceptance-criteria.feature)        |
| BR-14 | A placed order is **paid** (history: pending → paid), stores only the last 4 card digits, empties the cart and takes the items out of stock. The customer lands on `/orders/{id}?placed=1` with "Thank you for your order!".    | Must     | User story, refinement (PO, Dev, QA)                 | [AC-05](02-acceptance-criteria.feature)        |
| BR-15 | If the session ends during checkout, applying a coupon or placing the order logs the customer out and opens `/login?redirect=/checkout`. After logging in they return to the checkout with their cart.                          | Should   | Refinement, after [TS-101](08-bug-reports.md#ts-101) | [AC-10](02-acceptance-criteria.feature)        |
| BR-16 | A customer can cancel a **pending** or **paid** order; the items go back in stock. Other statuses answer **409** ("An order that is shipped cannot be cancelled.").                                                             | Must     | User story, refinement (PO, Dev, QA)                 | [AC-11](02-acceptance-criteria.feature)        |
| BR-17 | An admin moves orders only along pending → paid → shipped → delivered, or to cancelled from pending or paid. Any other change answers **409** ("An order that is delivered cannot become pending."). Cancelling restores stock. | Must     | Refinement, after [TS-103](08-bug-reports.md#ts-103) | [AC-12](02-acceptance-criteria.feature)        |
| BR-18 | If the API fails, the customer sees an error and keeps their cart; nothing is ordered twice. While the order is being placed the button shows a loading state.                                                                  | Should   | Refinement, after [TS-102](08-bug-reports.md#ts-102) | [AC-13](02-acceptance-criteria.feature)        |

## In scope

| Area             | Details                                                       | Rules        |
| ---------------- | ------------------------------------------------------------- | ------------ |
| Coupons          | Apply, remove, validation; desktop Chrome and iPhone (WebKit) | BR-03…BR-06  |
| Totals           | Discount rounding, shipping rules, total and button label     | BR-06…BR-08  |
| Validation       | Address and payment, in the UI and the API                    | BR-09…BR-12  |
| Order creation   | Stock check, stock and cart effects, confirmation page        | BR-13, BR-14 |
| Order life cycle | Customer cancellation, admin status changes                   | BR-16, BR-17 |
| Resilience       | Session expiry and API errors during checkout                 | BR-15, BR-18 |
| Accessibility    | Checkout steps, WCAG 2.1 AA, light and dark theme             | BR-02        |

## Out of scope

| Item                                | Reason                                           |
| ----------------------------------- | ------------------------------------------------ |
| Real payment providers              | The shop only simulates payment                  |
| Taxes, other currencies, gift cards | Not part of the product                          |
| Coupon management for admins        | Coupons are fixed seed data                      |
| Email confirmations                 | The page says one was sent; nothing is delivered |
| Load and security testing           | Beyond the access checks; separate activities    |
| Visual regression testing           | Not used; layout is checked by hand              |
