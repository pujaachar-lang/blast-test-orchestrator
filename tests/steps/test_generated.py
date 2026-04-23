from playwright.sync_api import Page, expect
from pytest_bdd import given, when, then, parsers
from pytest import fixture

@given('I am on the OrangeHRM login page')
def step_impl(page):
    page.goto("https://opensource-demo.orangehrmlive.com/")
    expect(page.locator("//h5[text()='Login']")).to_be_visible()

@when(parsers.parse('I enter valid username "{username}" and password "{password}" and click login'))
def step_impl(page, username, password):
    page.locator("#txtUsername").fill(username)
    page.locator("#txtPassword").fill(password)
    page.click("#btnLogin")

@then('I should be redirected to the dashboard page')
def step_impl(page):
    expect(page.locator("//h6[text()='Dashboard']")).to_be_visible()