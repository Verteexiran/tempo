from fastapi import APIRouter

router = APIRouter()

@router.get("/health/live", include_in_schema=False)
async def health_live():
    """Health check endpoint."""
    return {"status": "ok"}