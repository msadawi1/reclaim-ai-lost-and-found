from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.core.database import init_db, async_engine
from app.routers import health


@asynccontextmanager
async def lifespan(_: FastAPI):
    # Initalize the database
    await init_db()
    # Run the app
    yield
    # Close connection pool
    await async_engine.dispose()


app = FastAPI(title="Reclaim API", lifespan=lifespan)
app.include_router(health.router)
