from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_async_session

router = APIRouter(tags=["Health"])

@router.get("/health")
async def db_health(session: Annotated[AsyncSession, Depends(get_async_session)]):
    version = (await session.execute(text("SELECT version()"))).scalar_one()
    vector = (
        await session.execute(text("SELECT extversion FROM pg_extension WHERE extname = 'vector'"))
    ).scalar_one_or_none()
    return {"database": "ok", "pg_version": version, "pgvector_version": vector}
