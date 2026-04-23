# ============================================================
# BLAST Layer: A (Architect)
# ============================================================
# conftest.py — pytest fixtures, hooks, and configuration
# Provides the foundational test infrastructure for BLAST:
#   - scenario_context fixture for sharing state between steps
#   - BDD lifecycle hooks for logging
#   - Failure handling: screenshot capture + auto bug reporting
# ============================================================

import os
import pytest
import requests
from pathlib import Path


# -------------------------------------------------------
# Fixture: scenario_context
# Shared dictionary for passing data between Given/When/Then steps
# -------------------------------------------------------
@pytest.fixture
def scenario_context():
    """A (Architect) — Shared context dictionary for BDD step data passing."""
    return {}


# -------------------------------------------------------
# Hook: pytest_bdd_before_scenario
# Runs before each BDD scenario starts
# -------------------------------------------------------
def pytest_bdd_before_scenario(request, feature, scenario):
    """A (Architect) — Log scenario start."""
    print(f"\n{'='*60}")
    print(f"▶ SCENARIO: {scenario.name}")
    print(f"  Feature:  {feature.name}")
    print(f"{'='*60}")


# -------------------------------------------------------
# Hook: pytest_bdd_after_scenario
# Runs after each BDD scenario completes
# -------------------------------------------------------
def pytest_bdd_after_scenario(request, feature, scenario):
    """A (Architect) — Log scenario completion."""
    print(f"✅ COMPLETED: {scenario.name}")
    print(f"{'='*60}\n")


# -------------------------------------------------------
# Hook: pytest_runtest_makereport
# On test failure: capture Playwright screenshot & raise bug
# -------------------------------------------------------
@pytest.hookimpl(tryfirst=True, hookwrapper=True)
def pytest_runtest_makereport(item, call):
    """A (Architect) — Failure handling with screenshot capture and auto bug reporting."""
    outcome = yield
    report = outcome.get_result()

    # Only act on the 'call' phase (not setup/teardown) and only on failures
    if report.when == 'call' and report.failed:
        test_name = item.name
        error_message = str(report.longrepr) if report.longrepr else 'Unknown error'

        # --- Screenshot capture ---
        screenshots_dir = Path(__file__).parent / 'screenshots'
        screenshots_dir.mkdir(exist_ok=True)
        screenshot_path = screenshots_dir / f"{test_name}.png"

        # Try to grab the Playwright page fixture and take a screenshot
        try:
            page = item.funcargs.get('page')
            if page:
                page.screenshot(path=str(screenshot_path))
                print(f"📸 Screenshot saved: {screenshot_path}")
        except Exception as e:
            print(f"⚠ Could not capture screenshot: {e}")

        # --- Auto bug reporting via BLAST API ---
        run_id = os.environ.get('GITHUB_RUN_ID', 'local')
        try:
            requests.post(
                'http://localhost:5000/api/bugs/raise',
                json={
                    'testName': test_name,
                    'errorMessage': error_message[:500],  # Truncate long errors
                    'screenshotUrl': str(screenshot_path),
                    'runId': run_id
                },
                timeout=5
            )
            print(f"🐛 Bug auto-reported for: {test_name}")
        except Exception as e:
            print(f"⚠ Could not auto-report bug: {e}")
