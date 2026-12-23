# Import every domain's models here so Base.metadata sees them (init_db and Alembic autogenerate rely on this).
from app.shared.core import Base

__all__ = ["Base"]
