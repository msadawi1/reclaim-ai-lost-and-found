import logging

from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from sqlalchemy.exc import OperationalError

logger = logging.getLogger(__name__)
    
async def db_down(request: Request, exc: Exception) -> JSONResponse:
    logger.error("Database unreachable", exc_info=exc)
    return JSONResponse(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        content={"detail": "Service temporarily unavailable"},
    )

async def unhandled(request: Request, exc: Exception) -> JSONResponse:
    logger.error("Unhandled error")
    return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"detail": "Internal Server Error"},
        )
    
def register_exception_handlers(app: FastAPI) -> None:
    app.add_exception_handler(OperationalError, db_down)
    app.add_exception_handler(OSError, db_down)
    app.add_exception_handler(Exception, unhandled)