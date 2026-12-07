from __future__ import annotations

import hmac
import secrets
import time
import uuid
from dataclasses import dataclass

from redis.asyncio import Redis

from app.core.config import Settings
from app.core.crypto import hmac_sha256_hex
from app.core.errors import (
    DependencyUnavailableError,
    RateLimitedError,
    UnauthorizedError,
)
from app.core.redis import get_redis
from app.providers.sms.base import SmsProvider

OTP_CODE_LENGTH = 6


@dataclass(frozen=True)
class OtpRequestOutcome:
    cooldown_seconds: int
    expires_in_seconds: int


class OtpService:
    def __init__(
        self,
        settings: Settings,
        sms_provider: SmsProvider,
        redis_client: Redis | None = None,
    ) -> None:
        self._settings = settings
        self._sms_provider = sms_provider
        self._redis = redis_client

    async def _get_redis(self) -> Redis:
        return self._redis or get_redis()

    def _phone_key(self, phone_e164: str) -> str:
        return hmac_sha256_hex(phone_e164, self._settings.PHONE_HASH_PEPPER)

    async def _check_rate(self, redis: Redis, key: str, limit: int, window_seconds: int) -> None:
        now = time.time()
        cutoff = now - window_seconds
        pipe = redis.pipeline(transaction=True)
        pipe.zremrangebyscore(key, "-inf", cutoff)
        pipe.zcard(key)
        count_result = await pipe.execute()
        count = int(count_result[1])
        if count >= limit:
            oldest = await redis.zrange(key, 0, 0, withscores=True)
            retry_after = (
                max(1, int(float(oldest[0][1]) + window_seconds - now))
                if oldest
                else window_seconds
            )
            raise RateLimitedError(retry_after_seconds=retry_after)
        await redis.zadd(key, {f"{now}:{uuid.uuid4()}": now})
        await redis.expire(key, window_seconds)

    async def request_otp(self, phone_e164: str, client_ip: str) -> OtpRequestOutcome:
        redis = await self._get_redis()
        phone_key = self._phone_key(phone_e164)
        ip_key = hmac_sha256_hex(client_ip, self._settings.PHONE_HASH_PEPPER)
        await self._check_rate(
            redis,
            f"otp:rate:phone:{phone_key}",
            self._settings.OTP_RATE_LIMIT_PER_PHONE_MAX,
            self._settings.OTP_RATE_LIMIT_PER_PHONE_WINDOW_SECONDS,
        )
        await self._check_rate(
            redis,
            f"otp:rate:ip:{ip_key}",
            self._settings.OTP_RATE_LIMIT_PER_IP_MAX,
            self._settings.OTP_RATE_LIMIT_PER_IP_WINDOW_SECONDS,
        )

        cooldown_key = f"otp:resend:{phone_key}"
        reserved = await redis.set(
            cooldown_key, "pending", ex=self._settings.OTP_RESEND_COOLDOWN_SECONDS, nx=True
        )
        if not reserved:
            ttl = await redis.ttl(cooldown_key)
            raise RateLimitedError(retry_after_seconds=max(ttl, 1))

        code = f"{secrets.randbelow(10**OTP_CODE_LENGTH):0{OTP_CODE_LENGTH}d}"
        try:
            result = await self._sms_provider.send_otp(phone_e164, code)
            if result.status != "accepted":
                raise DependencyUnavailableError("sms")
            await redis.setex(
                f"otp:code:{phone_key}",
                self._settings.OTP_TTL_SECONDS,
                hmac_sha256_hex(code, self._settings.PHONE_HASH_PEPPER),
            )
            await redis.setex(f"otp:attempts:{phone_key}", self._settings.OTP_TTL_SECONDS, "0")
            if self._settings.DEV_OTP_FIXTURE_ENABLED:
                await redis.setex(
                    f"otp:fixture:available:{phone_key}",
                    self._settings.OTP_TTL_SECONDS,
                    "1",
                )
        except Exception:
            await redis.delete(cooldown_key)
            raise

        return OtpRequestOutcome(
            cooldown_seconds=self._settings.OTP_RESEND_COOLDOWN_SECONDS,
            expires_in_seconds=self._settings.OTP_TTL_SECONDS,
        )

    async def verify_otp(self, phone_e164: str, code: str) -> None:
        if len(code) != OTP_CODE_LENGTH or not code.isascii() or not code.isdigit():
            raise UnauthorizedError("Invalid OTP code", code="auth.otp_invalid")

        redis = await self._get_redis()
        phone_key = self._phone_key(phone_e164)
        lock_key = f"otp:lock:{phone_key}"
        if await redis.exists(lock_key):
            ttl = await redis.ttl(lock_key)
            raise RateLimitedError(retry_after_seconds=max(ttl, 1))

        code_key = f"otp:code:{phone_key}"
        stored_hmac = await redis.get(code_key)
        provided_hmac = hmac_sha256_hex(code, self._settings.PHONE_HASH_PEPPER)
        valid = stored_hmac is not None and hmac.compare_digest(str(stored_hmac), provided_hmac)

        if (
            not valid
            and self._settings.DEV_OTP_FIXTURE_ENABLED
            and self._settings.APP_ENV != "production"
            and self._settings.DEV_OTP_FIXTURE_CODE is not None
        ):
            fixture_key = f"otp:fixture:available:{phone_key}"
            fixture_available = await redis.get(fixture_key)
            fixture_code = str(self._settings.DEV_OTP_FIXTURE_CODE)
            valid = str(fixture_available) == "1" and hmac.compare_digest(code, fixture_code)
            if valid:
                await redis.delete(fixture_key)

        if not valid:
            if stored_hmac is None:
                raise UnauthorizedError("OTP expired", code="auth.otp_expired")
            attempts_key = f"otp:attempts:{phone_key}"
            attempts = await redis.incr(attempts_key)
            if attempts >= self._settings.OTP_MAX_ATTEMPTS:
                await redis.setex(lock_key, self._settings.OTP_LOCK_SECONDS, "1")
                await redis.delete(code_key)
                raise RateLimitedError(
                    retry_after_seconds=self._settings.OTP_LOCK_SECONDS,
                    detail="Too many invalid OTP attempts",
                )
            raise UnauthorizedError("Invalid OTP code", code="auth.otp_invalid")

        await redis.delete(code_key, f"otp:attempts:{phone_key}")
