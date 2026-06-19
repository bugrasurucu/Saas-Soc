from __future__ import annotations

"""PII masking layer — regex-based for MVP."""

import re
from typing import Any

IP_PATTERN = re.compile(r"\b(?:\d{1,3}\.){3}\d{1,3}\b")
EMAIL_PATTERN = re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b")
HOSTNAME_PATTERN = re.compile(r"\b[a-zA-Z0-9][-a-zA-Z0-9]*\.(?:local|internal|corp|lan)\b", re.I)

PLACEHOLDER_PREFIX = "[[REDACTED_"
PLACEHOLDER_SUFFIX = "]]"


class PIIMasker:
    def __init__(self) -> None:
        self._counter = 0
        self._vault: dict[str, str] = {}

    def _next_placeholder(self, category: str, value: str) -> str:
        key = f"{category}_{self._counter}"
        self._counter += 1
        placeholder = f"{PLACEHOLDER_PREFIX}{key}{PLACEHOLDER_SUFFIX}"
        self._vault[placeholder] = value
        return placeholder

    def mask(self, text: str) -> str:
        def replace_ip(match: re.Match[str]) -> str:
            return self._next_placeholder("IP", match.group())

        def replace_email(match: re.Match[str]) -> str:
            return self._next_placeholder("EMAIL", match.group())

        def replace_hostname(match: re.Match[str]) -> str:
            return self._next_placeholder("HOST", match.group())

        result = IP_PATTERN.sub(replace_ip, text)
        result = EMAIL_PATTERN.sub(replace_email, result)
        result = HOSTNAME_PATTERN.sub(replace_hostname, result)
        return result

    def unmask(self, text: str) -> str:
        result = text
        for placeholder, original in self._vault.items():
            result = result.replace(placeholder, original)
        return result

    def mask_dict(self, data: dict[str, Any]) -> dict[str, Any]:
        masked = {}
        for key, value in data.items():
            if isinstance(value, str):
                masked[key] = self.mask(value)
            elif isinstance(value, dict):
                masked[key] = self.mask_dict(value)
            else:
                masked[key] = value
        return masked


pii_masker = PIIMasker()
