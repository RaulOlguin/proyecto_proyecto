import os
import logging
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

logger = logging.getLogger("uvicorn.error")

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql+psycopg2://postgres:postgres@postgres:5432/gestion_proyectos")
if DATABASE_URL.startswith("postgresql://"):
    DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+psycopg2://", 1)
FALLBACK_SQLITE_URL = "sqlite:///./gestion_proyectos.db"

engine = None
SessionLocal = None

try:
    logger.info(f"Intentando conectar a PostgreSQL: {DATABASE_URL}")
    engine = create_engine(DATABASE_URL, pool_pre_ping=True, pool_size=10, max_overflow=20)
    # Test connection
    with engine.connect() as conn:
        logger.info("Conexión exitosa a PostgreSQL")
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
except Exception as e:
    logger.warning(f"No fue posible conectar a PostgreSQL ({e}). Usando fallback a SQLite ({FALLBACK_SQLITE_URL}).")
    engine = create_engine(FALLBACK_SQLITE_URL, connect_args={"check_same_thread": False})
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
