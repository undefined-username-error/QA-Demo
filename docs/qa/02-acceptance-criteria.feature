# 02 · Acceptance criteria: Checkout with coupon
# Index: README.md · Previous: 01-feature-spec.md (business rules) · Next: 03-risk-analysis.md · Traceability: 07-traceability-matrix.md

@checkout
Feature: Checkout with coupon
  As a logged-in customer
  I want to apply a coupon code at checkout and pay for my cart
  So that I get the discount and receive a confirmed order

  Background:
    Given I am logged in as a customer
    And my cart holds products worth $200.00 in total
    And I am on the checkout page

  @AC-01 @BR-03 @BR-04 @BR-06 @smoke
  Scenario Outline: A valid coupon lowers the total
    When I enter the coupon code "<code>"
    And I press "Apply"
    Then I see the coupon chip "<chip>"
    And the summary shows a discount of "<discount>"
    And the total is "<total>"

    Examples:
      | code         | chip                                  | discount | total   |
      | WELCOME10    | WELCOME10: 10% off your order         | -$20.00  | $180.00 |
      | GAMER20      | GAMER20: 20% off for gamers           | -$40.00  | $160.00 |
      | QA50         | QA50: 50% off, for testers only       | -$100.00 | $100.00 |
      | welcome10    | WELCOME10: 10% off your order         | -$20.00  | $180.00 |

  @AC-01 @BR-03
  Scenario: Spaces around the code are ignored
    When I enter the coupon code " WELCOME10 " with a space before and after it
    And I press "Apply"
    Then I see the coupon chip "WELCOME10: 10% off your order"

  @AC-02 @BR-05
  Scenario: An unknown coupon is refused
    When I enter the coupon code "NOPE"
    And I press "Apply"
    Then I see "Coupon code is not valid." under the coupon field
    And the total stays "$200.00"

  @AC-03 @BR-04
  Scenario: A coupon can be removed
    Given I applied the coupon "WELCOME10"
    When I remove the coupon chip
    Then the coupon field is empty
    And the total is "$200.00"

  @AC-04 @BR-07 @BR-08
  Scenario Outline: Shipping depends on the method and on the subtotal after the coupon
    Given my cart holds <quantity> products of $40.00
    And I applied the coupon "<coupon>"
    When I choose "<method>" delivery
    Then shipping is "<shipping>"
    And the total is "<total>"

    Examples:
      | quantity | coupon | method   | shipping | total   |
      | 3        |        | standard | Free     | $120.00 |
      | 3        |        | express  | $24.99   | $144.99 |
      | 3        |        | pickup   | Free     | $120.00 |
      | 3        | QA50   | standard | $9.99    | $69.99  |

  @AC-05 @BR-02 @BR-08 @BR-14 @smoke @critical
  Scenario: Placing an order
    Given my cart holds 2 products of $40.00
    When I fill in a valid address
    And I choose "standard" delivery
    And I pay with the card "4242 4242 4242 4242" expiring "12/99" with CVC "123"
    And I accept the terms of sale
    And I press "Place order · $89.99"
    Then I see "Thank you for your order!"
    And the order status is "paid"
    And the order total is "$89.99"
    And my cart is empty
    And the stock of the product went down by 2

  @AC-06 @BR-11 @critical
  Scenario: A declined card keeps the cart
    When I complete the checkout with the card "4000 0000 0000 0002"
    Then I see "Your card was declined."
    And no order is created
    And my cart still holds the same products

  @AC-07 @BR-09 @BR-10
  Scenario Outline: Invalid payment details are refused before the order is placed
    When I enter "<value>" as the <field>
    Then I see "<message>"
    And I cannot continue to the review step

    Examples:
      | field       | value               | message                               |
      | card number | 4242 4242 4242 4241 | Card number is invalid                |
      | card number | 4242 4242 42        | Card number must be 13 to 19 digits   |
      | expiry      | 01/20               | Card has expired                      |
      | expiry      | 13/30               | Use the MM/YY format                  |
      | CVC         | 12                  | CVC must be 3 or 4 digits             |

  @AC-08 @BR-12
  Scenario: The order can only be placed after accepting the terms
    Given I reached the review step
    Then the "Place order" button is disabled
    When I accept the terms of sale
    Then the "Place order" button is enabled

  @AC-09 @BR-13
  Scenario: Stock ran out after the product was added
    Given my cart holds 2 of a product
    And only 1 is left in stock
    When I place the order
    Then I see "Only 1 of {product} in stock."
    And no order is created

  @AC-10 @BR-15 @critical
  Scenario Outline: The session ends during checkout
    Given my session has ended
    When I <action>
    Then I am on "/login?redirect=/checkout"
    When I log in again
    Then I am back on the checkout with my cart

    Examples:
      | action                     |
      | place the order            |
      | apply the coupon WELCOME10 |

  @AC-11 @BR-16 @critical
  Scenario: Cancelling a paid order restores the stock
    Given I placed an order for 2 of a product with 5 in stock
    When I cancel the order on its page and confirm
    Then the order status is "cancelled"
    And the product has 5 in stock again
    And the "Cancel order" button is gone

  @AC-12 @BR-17
  Scenario Outline: Admin status changes follow the order life cycle
    Given an order with the status "<from>"
    When an admin changes it to "<to>"
    Then the change is "<result>"

    Examples:
      | from      | to        | result                                                 |
      | paid      | shipped   | accepted                                               |
      | shipped   | delivered | accepted                                               |
      | paid      | cancelled | accepted, stock restored                               |
      | delivered | pending   | refused: An order that is delivered cannot become pending. |
      | shipped   | cancelled | refused: An order that is shipped cannot become cancelled. |

  @AC-13 @BR-18
  Scenario: The API fails while the order is placed
    Given the orders API answers with an error
    When I place the order
    Then I see the error message
    And no order is created
    And my cart still holds the same products

  @AC-14 @BR-01
  Scenario: A visitor cannot open the checkout
    Given I am not logged in
    When I open "/checkout"
    Then I see the login page
