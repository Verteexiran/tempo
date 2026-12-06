from fastapi import APIRouter

router = APIRouter()


@router.get("/health/live", include_in_schema=False)
async def health_live() -> dict[str, str]:
    """Health check endpoint."""
    return {"status": "ok"}
