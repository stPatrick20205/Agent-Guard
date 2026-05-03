import logging

import pytest

from agentguard import AgentGuard
from agentguard.client import _reset_welcome_banner_for_tests

MOCK_KEY = "ag_test_key"
MOCK_BASE = "http://localhost:9999/api"


@pytest.fixture(autouse=True)
def _reset(monkeypatch):
    monkeypatch.delenv("AGENTGUARD_QUIET", raising=False)
    _reset_welcome_banner_for_tests()
    yield
    _reset_welcome_banner_for_tests()


def _banner_records(caplog):
    return [
        r for r in caplog.records
        if r.name == "agentguard" and "AgentGuard active" in r.getMessage()
    ]


def test_banner_emitted_once_across_instantiations(caplog):
    with caplog.at_level(logging.INFO, logger="agentguard"):
        AgentGuard(api_key=MOCK_KEY, base_url=MOCK_BASE, app_name="demo-app")
        AgentGuard(api_key=MOCK_KEY, base_url=MOCK_BASE, app_name="demo-app")
        AgentGuard(api_key=MOCK_KEY, base_url=MOCK_BASE, app_name="other-app")

    records = _banner_records(caplog)
    assert len(records) == 1
    msg = records[0].getMessage()
    assert 'for "demo-app"' in msg
    assert "http://localhost:9999/dashboard?app=demo-app" in msg


def test_quiet_option_suppresses_banner(caplog):
    with caplog.at_level(logging.INFO, logger="agentguard"):
        AgentGuard(api_key=MOCK_KEY, base_url=MOCK_BASE, app_name="demo-app", quiet=True)
    assert _banner_records(caplog) == []


def test_quiet_env_var_suppresses_banner(caplog, monkeypatch):
    monkeypatch.setenv("AGENTGUARD_QUIET", "1")
    with caplog.at_level(logging.INFO, logger="agentguard"):
        AgentGuard(api_key=MOCK_KEY, base_url=MOCK_BASE, app_name="demo-app")
    assert _banner_records(caplog) == []


def test_dashboard_url_property():
    g = AgentGuard(api_key=MOCK_KEY, base_url=MOCK_BASE, app_name="my app", quiet=True)
    assert g.dashboard_url == "http://localhost:9999/dashboard?app=my%20app"


def test_dashboard_url_omits_query_when_no_app_name():
    g = AgentGuard(api_key=MOCK_KEY, base_url=MOCK_BASE, quiet=True)
    assert g.dashboard_url == "http://localhost:9999/dashboard"
