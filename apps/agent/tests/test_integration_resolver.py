from app.config import settings
from app.integrations.resolver import resolve_jira_credentials, resolve_thehive_credentials, resolve_wazuh_credentials


def test_resolve_thehive_prefers_tenant_config(monkeypatch):
    monkeypatch.setattr(settings, "thehive_url", "https://global.example")
    monkeypatch.setattr(settings, "thehive_api_key", "global-key")

    url, key = resolve_thehive_credentials(
        {"url": "https://tenant.example/", "api_key": "tenant-key"}
    )
    assert url == "https://tenant.example"
    assert key == "tenant-key"


def test_resolve_thehive_falls_back_to_settings(monkeypatch):
    monkeypatch.setattr(settings, "thehive_url", "https://global.example/")
    monkeypatch.setattr(settings, "thehive_api_key", "global-key")

    url, key = resolve_thehive_credentials({})
    assert url == "https://global.example"
    assert key == "global-key"


def test_resolve_jira_tenant_config():
    base, email, token, issue = resolve_jira_credentials(
        {
            "base_url": "https://acme.atlassian.net",
            "email": "soc@acme.com",
            "api_token": "tok",
            "issue_key": "SEC-42",
        }
    )
    assert base == "https://acme.atlassian.net"
    assert email == "soc@acme.com"
    assert token == "tok"
    assert issue == "SEC-42"


def test_resolve_jira_legacy_settings_url(monkeypatch):
    monkeypatch.setattr(settings, "jira_url", "https://legacy.atlassian.net/browse/SEC-9")
    monkeypatch.setattr(settings, "jira_email", "legacy@acme.com")
    monkeypatch.setattr(settings, "jira_api_token", "legacy-tok")

    base, email, token, issue = resolve_jira_credentials({})
    assert base == "https://legacy.atlassian.net"
    assert email == "legacy@acme.com"
    assert token == "legacy-tok"
    assert issue == "SEC-9"


def test_resolve_wazuh_prefers_tenant_config(monkeypatch):
    monkeypatch.setattr(settings, "wazuh_api_url", "https://global:55000")
    monkeypatch.setattr(settings, "wazuh_api_user", "global")
    monkeypatch.setattr(settings, "wazuh_api_password", "global-pass")

    cfg = resolve_wazuh_credentials(
        {"api_url": "https://tenant:55000/", "username": "tenant", "password": "secret"}
    )
    assert cfg == {
        "api_url": "https://tenant:55000",
        "username": "tenant",
        "password": "secret",
    }


def test_resolve_wazuh_falls_back_to_settings(monkeypatch):
    monkeypatch.setattr(settings, "wazuh_api_url", "https://global:55000/")
    monkeypatch.setattr(settings, "wazuh_api_user", "global")
    monkeypatch.setattr(settings, "wazuh_api_password", "global-pass")

    cfg = resolve_wazuh_credentials({})
    assert cfg["api_url"] == "https://global:55000"
    assert cfg["username"] == "global"
    assert cfg["password"] == "global-pass"
