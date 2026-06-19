from __future__ import annotations

from datetime import datetime, timezone
from typing import Any


def coerce_utc_datetime(value: Any) -> datetime:
    """Normalize timestamps for ClickHouse DateTime64 and OCSF events."""
    if isinstance(value, datetime):
        return value.astimezone(timezone.utc) if value.tzinfo else value.replace(tzinfo=timezone.utc)
    if isinstance(value, str):
        text = value.replace("Z", "+00:00")
        try:
            return datetime.fromisoformat(text).astimezone(timezone.utc)
        except ValueError:
            pass
    return datetime.now(timezone.utc)
