Feature: Harrods User Registration
  As a potential customer
  I want to register on Harrods website
  So that I can access personalized features and make purchases

  @registration
  Scenario: Successful user registration on Harrods website
    Given I navigate to the Harrods website "https://www.harrods.com/en-in"
    When I capture and verify the page title
    And I click on "Sign in/Register" button
    Then I should be on the register page
    When I select "Mr." from the title dropdown
    And I fill the required registration fields with dummy data
    And I enter email address as "amanaggarwal122@gmail.com"
    And I enter a dummy password
    And I click "NO, I am not interested" on the radio button
    And I click "Yes, Contact me via email" on the checkbox
    And I click "Complete Registration" button
    Then I should see confirmation that registration email was sent to "amanaggarwal122@gmail.com"
