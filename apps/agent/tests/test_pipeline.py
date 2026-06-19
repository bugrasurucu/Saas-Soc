from __future__ import annotations

"""Tests for Wazuh to OCSF transformation."""

from app.pipeline.ocsf_transform import wazuh_to_ocsf, ocsf_to_summary


SAMPLE_WAZUH = {
    "timestamp": "2026-06-14T10:00:00.000Z",
    "rule": {
        "level": 10,
        "description": "Suspicious process detected",
        "id": "100001",
        "mitre": {"id": ["T1059"], "tactic": ["Execution"], "technique": ["Command and Scripting Interpreter"]},
    },
    "agent": {"id": "001", "name": "demo-workstation"},
    "data": {"srcip": "192.168.1.100", "dstip": "10.0.0.5", "srcuser": "jdoe"},
    "full_log": "Process cmd.exe spawned from outlook.exe",
}


def test_wazuh_to_ocsf():
    result = wazuh_to_ocsf(SAMPLE_WAZUH, "tenant-1")
    assert result["class_uid"] == 2004
    assert result["tenant_id"] == "tenant-1"
    assert result["src_ip"] == "192.168.1.100"
    assert result["user_name"] == "jdoe"
    assert result["severity_id"] == 10
    assert hasattr(result["time"], "year")


def test_ocsf_to_summary():
    event = wazuh_to_ocsf(SAMPLE_WAZUH, "tenant-1")
    summary = ocsf_to_summary(event)
    assert "Suspicious process" in summary
    assert "192.168.1.100" in summary
