Feature: Webapp

  Scenario: Webapp success
    When the webapp URL "index.html" is loaded
    And the page element with ID "range-result" is available
    Then the page element with ID "read-result" should have text "instanceof PermanentIOError: example.txt not found"
    Then the page element with ID "range-result" should have text ">=999.0.0 but host provides"
