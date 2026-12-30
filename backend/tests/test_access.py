import base64

from app.api import access
from app.config import get_settings


def encode(value: str) -> str:
    return base64.b64encode(value.encode()).decode()


def test_only_configured_users_get_in(monkeypatch):
    monkeypatch.setattr(get_settings(), "app_users", "tester:test-pass")
    assert access.valid_access(encode("tester:test-pass"))
    assert not access.valid_access(encode("tester:wrong"))
    assert not access.valid_access("not-base64!")


def test_nobody_gets_in_without_configured_users(monkeypatch):
    monkeypatch.setattr(get_settings(), "app_users", "")
    assert not access.valid_access(encode("tester:test-pass"))
