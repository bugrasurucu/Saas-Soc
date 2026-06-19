from datetime import datetime, timezone

from app.utils.time import coerce_utc_datetime
from app.pipeline.ocsf_transform import wazuh_to_ocsf


def test_coerce_datetime_from_iso_string():
    dt = coerce_utc_datetime("2026-06-14T10:00:00.000Z")
    assert dt.year == 2026
    assert dt.month == 6
    assert dt.tzinfo == timezone.utc


def test_wazuh_to_ocsf_time_is_datetime():
    event = wazuh_to_ocsf({"timestamp": "2026-06-14T10:00:00.000Z", "rule": {}}, "t1")
    assert isinstance(event["time"], datetime)
