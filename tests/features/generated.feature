Feature: Successful Login to OrangeHRM
  Scenario: Valid user login
    Given I am on the OrangeHRM login page
    When I enter valid username "Admin" and password "admin123" and click login
    Then I should be redirected to the dashboard page