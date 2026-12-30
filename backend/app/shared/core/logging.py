import logging

from .request_id import RequestIdFilter


def setup_logging(level: str = "INFO") -> None:
    logging.basicConfig(
        level=level,
        format="[%(request_id)s] %(asctime)s %(levelname)s %(name)s: %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S",
    )

    for handler in logging.getLogger().handlers:
        handler.addFilter(RequestIdFilter())
