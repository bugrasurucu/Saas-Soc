"""Pytest fixtures for async DB isolation."""

from __future__ import annotations

import pytest

from app.db.postgres import engine


@pytest.fixture(autouse=True)
async def dispose_async_engine():
    """Prevent asyncpg 'attached to a different loop' across tests."""
    yield
    await engine.dispose()
