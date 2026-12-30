import logging
from contextvars import ContextVar

request_id_var: ContextVar[str] = ContextVar("request_id", default="-")


class RequestIdFilter(logging.Filter):
    def filter(self, record: logging.LogRecord) -> bool:
        record.request_id = request_id_var.get()
        return True
    
# shared/core/request_id.py
from uuid import uuid4

from fastapi import Request


async def request_id_middleware(request: Request, call_next):
    request_id = uuid4().hex[:8]
    request_id_var.set(request_id)

    response = await call_next(request)

    response.headers["X-Request-ID"] = request_id
    return response