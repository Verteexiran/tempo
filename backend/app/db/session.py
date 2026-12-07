from __future__ import annotations

from collections.abc import AsyncIterator

from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from app.core.config import Settings

_engine: AsyncEngine | None = None
_session_maker: async_sessionmaker[AsyncSession] | None = None


def async_session_factory() -> AsyncSession:
    """Return a new async session (lazy; requires ``init_db`` to have run)."""
    return get_session_maker()()


def init_db(settings: Settings) -> None:
    """Create the async engine and session factory from Settings."""
    global _engine, _session_maker
    _engine = create_async_engine(
        settings.DATABASE_URL,
        pool_pre_ping=True,
    )
    _session_maker = async_sessionmaker(
        _engine,
        expire_on_commit=False,
        class_=AsyncSession,
    )


def get_engine() -> AsyncEngine:
    """Return the async engine, raising if ``init_db`` was not called."""
    if _engine is None:
        raise RuntimeError("Database is not initialized. Call init_db() first.")
    return _engine


def get_session_maker() -> async_sessionmaker[AsyncSession]:
    """Return the async session factory, raising if ``init_db`` was not called."""
    if _session_maker is None:
        raise RuntimeError("Database is not initialized. Call init_db() first.")
    return _session_maker


async def dispose_db() -> None:
    """Dispose the engine and clear module-level state."""
    global _engine, _session_maker
    if _engine is not None:
        await _engine.dispose()
    _engine = None
    _session_maker = None


async def get_db() -> AsyncIterator[AsyncSession]:
    """FastAPI dependency: yield a session, commit on success, rollback on error, close always."""
    session = get_session_maker()()
    try:
        yield session
        await session.commit()
    except BaseException:
        await session.rollback()
        raise
    finally:
        await session.close()
