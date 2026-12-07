# 05 · Test design: Checkout with coupon

[← Index](README.md) · Previous: [Test plan](04-test-plan.md) · Next: [Checklist](06-checklist.md)

Techniques: equivalence partitioning, boundary value analysis, a decision table and state transitions. IDs (`EP-`, `BV-`, `DT-`, `ST-`) are used in the [traceability matrix](07-traceability-matrix.md).

## 1. Equivalence partitions

| ID    | Input       | Valid classes                                                                          | Invalid classes                                               | Expected for invalid                                             |
| ----- | ----------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------- | ---------------------------------------------------------------- |
| EP-01 | Coupon code | Known code in any case, with or without spaces (`WELCOME10`, `welcome10`, `WELCOME10`) | Unknown code (`NOPE`); empty or spaces only                   | "Coupon code is not valid." (404); empty input: nothing happens  |
| EP-02 | Card number | 13–19 digits passing Luhn, spaces allowed                                              | Wrong checksum; under 13 or over 19 digits; letters or dashes | "Card number is invalid" / "Card number must be 13 to 19 digits" |
| EP-03 | Card result | Valid card                                                                             | Declined card `4000 0000 0000 0002`                           | "Your card was declined." (402)                                  |
| EP-04 | Expiry      | `MM/YY`, this month or later                                                           | Past month; month 00 or 13; `6/30`; `0630`; `06/2030`         | "Card has expired" / "Use the MM/YY format"                      |
| EP-05 | CVC         | 3 or 4 digits                                                                          | 2 or 5 digits, letters, empty                                 | "CVC must be 3 or 4 digits"                                      |
| EP-06 | Delivery    | `standard`, `express`, `pickup`                                                        | Any other value (API only)                                    | 422, field `deliveryMethod`                                      |
| EP-07 | Cart        | 1+ products, quantity ≤ stock                                                          | Empty cart; quantity > stock                                  | "Your cart is empty." (400); "Only N of X in stock." (409)       |
| EP-08 | Session     | Valid session                                                                          | Ended session, no session                                     | Redirect to `/login?redirect=/checkout`; API 401                 |

## 2. Boundary values

| ID    | Item                                           | Values                               | Expected                                              |
| ----- | ---------------------------------------------- | ------------------------------------ | ----------------------------------------------------- |
| BV-01 | Free standard shipping (subtotal after coupon) | $99.99 · $100.00 · $100.01           | $9.99 · Free · Free                                   |
| BV-02 | Coupon pushes the subtotal under $100          | 2 × $50 = $100, `WELCOME10` → $90.00 | Shipping $9.99, total $99.99                          |
| BV-03 | Discount rounding to cents                     | $19.99 with 10% → 1.999              | Discount $2.00, pickup total $17.99                   |
| BV-04 | Card length                                    | 12 · 13 · 19 · 20 digits             | invalid · valid · valid · invalid                     |
| BV-05 | Expiry (test date June 2026)                   | 05/26 · 06/26 · 07/26                | expired · valid · valid                               |
| BV-06 | Expiry month                                   | 00 · 01 · 12 · 13                    | invalid · valid · valid · invalid                     |
| BV-07 | CVC length                                     | 2 · 3 · 4 · 5                        | invalid · valid · valid · invalid                     |
| BV-08 | Quantity vs stock (stock 3)                    | 2 · 3 · 4 in cart                    | accepted · accepted · "Only 3 of X in stock."         |
| BV-09 | Quantity per product in cart                   | 10 · 11                              | accepted · "You can add at most 10 of one item."      |
| BV-10 | Delivery notes                                 | 300 · 301 characters                 | accepted · "Notes must be at most 300 characters"     |
| BV-11 | Coupon size                                    | 10% · 50% (largest)                  | discount never exceeds the subtotal; total ≥ shipping |

There is no minimum order value for coupons, so no boundary exists there; the smallest valid cart is one product.

## 3. Decision table: is the coupon applied?

| Condition / Rule                | DT-1                            | DT-2                                                | DT-3                                          | DT-4            | DT-5                                         | DT-6                                    |
| ------------------------------- | ------------------------------- | --------------------------------------------------- | --------------------------------------------- | --------------- | -------------------------------------------- | --------------------------------------- |
| Logged in (session valid)       | Y                               | Y                                                   | Y                                             | Y               | Y                                            | N                                       |
| Code entered (not blank)        | Y                               | Y                                                   | Y                                             | N               | Y                                            | Y                                       |
| Code known (any case, trimmed)  | Y                               | Y                                                   | N                                             | –               | Y                                            | –                                       |
| Coupon already applied          | N                               | Y                                                   | N                                             | –               | N                                            | –                                       |
| Order placed with valid payment | N                               | –                                                   | –                                             | –               | Y                                            | –                                       |
| **Result**                      | Chip shown, discount in summary | Field hidden until the chip is removed (one coupon) | "Coupon code is not valid.", totals unchanged | Nothing happens | Order saved with `couponCode` and `discount` | Logged out, `/login?redirect=/checkout` |

## 4. State transitions: order status

```mermaid
stateDiagram-v2
    direction LR
    [*] --> pending: order created
    pending --> paid: payment accepted
    pending --> cancelled: customer or admin cancels
    paid --> shipped: admin
    paid --> cancelled: customer or admin cancels
    shipped --> delivered: admin
    delivered --> [*]
    cancelled --> [*]
    note right of cancelled
        Items go back in stock
    end note
```

A successful checkout records both `pending` and `paid` at once. Every transition not drawn above is refused with **409**.

| ID    | From                            | Event                      | To        | Expected                                                |
| ----- | ------------------------------- | -------------------------- | --------- | ------------------------------------------------------- |
| ST-01 | (none)                          | Place order                | paid      | History pending → paid, stock down, cart empty          |
| ST-02 | paid                            | Customer cancels           | cancelled | Stock restored; "Cancel order" disappears               |
| ST-03 | pending                         | Customer cancels           | cancelled | Stock restored                                          |
| ST-04 | shipped / delivered / cancelled | Customer cancels           | unchanged | 409 "An order that is {status} cannot be cancelled."    |
| ST-05 | paid                            | Admin: shipped → delivered | delivered | History pending, paid, shipped, delivered               |
| ST-06 | paid                            | Admin: cancelled           | cancelled | Stock restored                                          |
| ST-07 | delivered                       | Admin: pending             | unchanged | 409 "An order that is delivered cannot become pending." |
| ST-08 | shipped                         | Admin: cancelled           | unchanged | 409, stock unchanged                                    |
| ST-09 | any                             | Admin: same status         | unchanged | 200, history unchanged                                  |
