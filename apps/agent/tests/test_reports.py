from __future__ import annotations

"""Investigation report template tests."""

from app.reports.templates import build_investigation_report


def test_build_report():
    state = {
        "investigation_id": "inv-1",
        "tenant_id": "tenant-1",
        "alert_id": "alert-1",
        "event": {"message": "Test alert", "severity_id": 10},
        "verdict": "true_positive",
        "reason": "High abuse score",
        "evidence": [{"step": 1, "source": "threat-intel", "detail": "abuse_score=80"}],
        "mitre_mapping": ["T1059"],
    }
    report = build_investigation_report(state)
    assert report["verdict"] == "true_positive"
    assert "T1059" in report["markdown"]
    assert "Evidence Chain" in report["markdown"]
