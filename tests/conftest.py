import pytest

@pytest.hookimpl(tryfirst=True)
def pytest_bdd_before_scenario(request, feature, scenario):
    print(f"[HOOK CALLED] Feature: {feature.name}, Scenario: {scenario.name}")
    request.node._bdd_feature_name = feature.name
    request.node._bdd_scenario_name = scenario.name

@pytest.fixture(scope="function")
def scenario_context(request):
    print("In scenario context", request.node)
    return {
        "feature": getattr(request.node, "_bdd_feature_name", "UnknownFeature"),
        "scenario": getattr(request.node, "_bdd_scenario_name", "UnknownScenario"),
    }