Feature: Harrods Checkout Flow Validation
  As a customer
  I want to add products to my bag and proceed to checkout
  So that I can purchase items from Harrods

  @checkout
  Scenario: Add product to bag and validate checkout details
    Given I navigate to the Harrods website "https://www.harrods.com/en-in"
    When I click on "Women" category
    And I click on "New Arrival" in the menu
    Then I should be on the Women products page
    When I click on "Gianvito Rossi" product
    Then I should be on the product detail page with correct product name
    When I select a random size if available
    And I ensure "Add to Bag" button is available
    And I click "Add to Bag" button for checkout
    When I navigate to the checkout basket page
    Then I should see the correct product details in the basket
    And I should see the correct product price "$920.00" in the basket
    And I should see the correct product size in the basket
