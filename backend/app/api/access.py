"""Site login: visitors must sign in before they can start a chat or a browser call.

Users come from APP_USERS (name1:password1,name2:password2). If it is empty, nobody gets in.
Staff pages keep their own accounts; phone calls and job webhooks are verified by signature.
"""
from __future__ import annotations

import base64
import binascii
import hmac

from fastapi import APIRouter, Depends, HTTPException, Request

from app.config import get_settings
from app.shared.store import SharedStore, get_store

router = APIRouter(prefix="/api/access", tags=["access"])


def valid_access(value: str) -> bool:
    try:
        username, _, password = base64.b64decode(value, validate=True).decode().partition(":")
    except (binascii.Error, UnicodeDecodeError):
        return False
    pairs = (item.split(":", 1) for item in get_settings().app_users.split(",") if ":" in item)
    users = {name.strip(): secret.strip() for name, secret in pairs if name.strip() and secret.strip()}
    expected = users.get(username)
    matches = hmac.compare_digest((expected or "-").encode(), password.encode())
    return expected is not None and matches


async def require_access(request: Request, store: SharedStore = Depends(get_store)) -> None:
    if valid_access(request.headers.get("x-site-access", "")):
        return
    from app.api.chat import client_key, limit    # here to avoid an import cycle

    await limit(store, f"access:fail:{client_key(request)}", 20, 900, "Too many attempts. Please try again later.")
    raise HTTPException(status_code=401, detail="Please sign in to continue.")


@router.get("", dependencies=[Depends(require_access)])
async def check_access() -> dict:
    return {"ok": True}
