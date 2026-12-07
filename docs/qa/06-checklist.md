# 06 · Checklist and exploratory charters: Checkout with coupon

[← Index](README.md) · Previous: [Test design](05-test-design.md) · Next: [Traceability matrix](07-traceability-matrix.md)

| Field       | Value                                                 |
| ----------- | ----------------------------------------------------- |
| Document ID | QA-CHK-06                                             |
| Last run    | 2026-12-03                                            |
| Build       | `main`, commit `7686e53`                              |
| Environment | Desktop Chrome, iPhone 17 (WebKit) in Playwright; API |
| Tester      | John Doe                                              |

**Result:** ✅ passed · ❌ failed · ⏳ not run yet. **Priority:** High (blocks release if failed) · Medium · Low. **Evidence** names the automated test that checks the item; "manual" items need a person to look.

## Smoke checklist

| ID    | Check                                                                   | Priority | Result | Evidence                                                                                   |
| ----- | ----------------------------------------------------------------------- | -------- | ------ | ------------------------------------------------------------------------------------------ |
| CL-01 | Customer reaches the checkout from the cart                             | High     | ✅     | e2e `cart › leads to the checkout`                                                         |
| CL-02 | Order with a valid card is placed and shows "Thank you for your order!" | High     | ✅     | e2e `Checkout › places an order`                                                           |
| CL-03 | Order total $89.99 for 2 × $40 with standard delivery                   | High     | ✅     | e2e `places an order`, API `places an order`                                               |
| CL-04 | `WELCOME10` gives −$20.00 on $200.00 and total $180.00                  | High     | ✅     | e2e `Checkout › applies a coupon`                                                          |
| CL-05 | Unknown code shows "Coupon code is not valid."                          | High     | ✅     | API `validates coupons`, unit `returns 404 for an unknown code`                            |
| CL-06 | Declined card shows "Your card was declined." and keeps the cart        | High     | ✅     | e2e `shows an error for a declined card`, API `refuses a declined card and keeps the cart` |
| CL-07 | Visitor is sent to the login page from `/checkout`                      | High     | ✅     | e2e `Access › sends a guest from /checkout to the login page`                              |

## Full checklist

| ID    | Check                                                                    | Priority | Result | Evidence                                                                        |
| ----- | ------------------------------------------------------------------------ | -------- | ------ | ------------------------------------------------------------------------------- |
| CL-08 | Coupon code accepted in lower case and with spaces                       | High     | ✅     | unit `POST /api/coupons/validate › accepts` (3 forms)                           |
| CL-09 | Applied coupon shows as a chip and can be removed; totals return         | Medium   | ⏳     | manual                                                                          |
| CL-10 | Only one coupon at a time: the field is hidden while a coupon is applied | Medium   | ⏳     | manual                                                                          |
| CL-11 | Shipping for standard / express / pickup, with and without coupon        | High     | ✅     | API `totals with … delivery and …` (4 cases)                                    |
| CL-12 | Free standard shipping is checked after the coupon ($100 → $90 + $9.99)  | High     | ✅     | unit `POST /api/orders › totals`                                                |
| CL-13 | Discount rounded to cents ($19.99 × 10% → $2.00)                         | High     | ✅     | unit `rounds the coupon discount to cents`                                      |
| CL-14 | Invalid card number, expiry and CVC messages in the payment step         | High     | ✅     | API `validates the payment`, unit `rules` tests                                 |
| CL-15 | "Place order" disabled until the terms are accepted                      | Medium   | ⏳     | manual                                                                          |
| CL-16 | Stock ran out after adding: "Only N of X in stock.", nothing ordered     | High     | ✅     | unit `because the stock ran out in the meantime (409)`                          |
| CL-17 | After the order: cart empty, stock reduced, status paid                  | High     | ✅     | API `places an order`, unit `takes the items out of stock and empties the cart` |
| CL-18 | Only the last 4 card digits are stored, no CVC                           | High     | ✅     | unit `does not store the full card number or the CVC`                           |
| CL-19 | Session ends before placing the order: login, then back to checkout      | High     | ✅     | e2e `asks to log in again when the session has ended`                           |
| CL-20 | Session ends before applying a coupon: login page                        | Medium   | ✅     | e2e `asks to log in again when a coupon is applied after the session has ended` |
| CL-21 | Orders API fails: message shown, cart kept, no order                     | High     | ✅     | e2e `checkout keeps the order when the API fails`                               |
| CL-22 | Slow orders API: button shows loading, then the order page opens         | Medium   | ✅     | e2e `checkout shows that the order is being placed`                             |
| CL-23 | Customer cancels a paid order; stock restored                            | High     | ✅     | e2e `cancels an order`, API `cancels an order and restores the stock`           |
| CL-24 | Admin status changes outside the life cycle answer 409                   | High     | ✅     | unit `PATCH /api/orders/:id/status` (8 refused changes)                         |
| CL-25 | Another customer's order answers 404                                     | High     | ✅     | e2e `hides the order of another customer`                                       |
| CL-26 | Checkout steps pass axe (WCAG 2.1 AA), light and dark theme              | Medium   | ✅     | a11y `checkout`, `checkout steps`                                               |
| CL-27 | Layout and wording on a real iPhone and Android phone                    | Low      | ⏳     | manual                                                                          |
| CL-28 | Whole checkout with keyboard only; focus visible on every control        | Medium   | ⏳     | manual                                                                          |

## Exploratory charters

| ID    | Explore … (mission)                                                                                     | Time box | Tester   | Date       | Status     | Findings                                                                                                        |
| ----- | ------------------------------------------------------------------------------------------------------- | -------- | -------- | ---------- | ---------- | --------------------------------------------------------------------------------------------------------------- |
| EX-01 | What happens when the session ends at each checkout step, to find dead ends                             | 30 min   | John Doe | 2026-12-01 | ✅ Done    | [TS-101](08-bug-reports.md#ts-101): order could not be placed, no way to log in. Fixed and verified.            |
| EX-02 | Slow and failing API answers in cart and checkout, using network mocks, to find misleading states       | 45 min   | John Doe | 2026-12-03 | ✅ Done    | [TS-102](08-bug-reports.md#ts-102): cart claimed to be empty when its API failed. Fixed and verified.           |
| EX-03 | Order life cycle after checkout (cancel, admin status changes), to find stock or status inconsistencies | 30 min   | John Doe | 2026-12-01 | ✅ Done    | [TS-103](08-bug-reports.md#ts-103): admin cancel kept stock low; any status change allowed. Fixed and verified. |
| EX-04 | The checkout with a screen reader and keyboard, to find unlabelled or unreachable controls              | 30 min   | —        | —          | ⏳ Not run | —                                                                                                               |
| EX-05 | Coupon input edge cases (pasting, very long text, unicode, double submit), to find validation gaps      | 20 min   | —        | —          | ⏳ Not run | —                                                                                                               |

## Summary

|           | Items  | ✅     | ❌    | ⏳        |
| --------- | ------ | ------ | ----- | --------- |
| Smoke     | 7      | 7      | 0     | 0         |
| Full      | 21     | 16     | 0     | 5         |
| **Total** | **28** | **23** | **0** | **5**     |
| Charters  | 5      | 3 done | —     | 2 not run |
