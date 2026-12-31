import logging
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.shared.core import get_async_session

router = APIRouter(tags=["Health"])

logger = logging.getLogger(__name__)

@router.get("/health")
async def health():
    return {"status": "ok"}

@router.get("/health/ready")
async def ready(session: Annotated[AsyncSession, Depends(get_async_session)]):
    result = await session.execute(
            text("SELECT 1 FROM pg_extension WHERE extname = 'vector'")
        )
        
    has_pgvector = result.scalar() is not None
    
    if not has_pgvector:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="pgvector is not installed")

    return {"status": "ready"}
