# Import every model module here so Base.metadata sees it (Alembic autogenerate relies on this).
from app.models.base import Base

__all__ = ["Base"]
