from playwright.sync_api import Page, expect
from pytest_bdd import given, when, then, parsers

@given('I am on the OrangeHRM login page')
def step_impl(page):
    page.goto("https://opensource-demo.orangehrmlive.com")
    expect(page).to_have_title("OrangeHRM")

@when(parsers.parse('I enter valid username "{username}" and password "{password}" and click login'))
def step_impl(page, username, password):
    page.locator("input[name='username']").fill("Admin")
    page.locator("input[name='password']").fill("admin123")
    page.locator("button[type='submit']").click()

@then('I should be redirected to the OrangeHRM dashboard page')
def step_impl(page):
    expect(page.locator(".oxd-topbar-header-breadcrumb")).to_be_visible()