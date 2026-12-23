from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.models import Base
from app.shared.core import async_engine, init_db
from app.shared.routers import health_router


@asynccontextmanager
async def lifespan(_: FastAPI):
    # Initalize the database
    await init_db(Base.metadata)
    # Run the app
    yield
    # Close connection pool
    await async_engine.dispose()


app = FastAPI(title="Reclaim API", lifespan=lifespan)
app.include_router(health_router)
