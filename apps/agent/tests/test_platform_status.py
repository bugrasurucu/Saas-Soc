from app.config import settings
from app.platform.status import get_platform_status


def test_platform_status_shape(monkeypatch):
    monkeypatch.setattr(settings, "anthropic_api_key", "sk-test")
    monkeypatch.setattr(settings, "thehive_url", "https://hive.example")
    monkeypatch.setattr(settings, "thehive_api_key", "tok")

    status = get_platform_status()
    assert status["service"] == "saassoc-agent"
    assert status["capabilities"]["anthropic_llm"] is True
    assert status["global_integrations"]["thehive"] is True
