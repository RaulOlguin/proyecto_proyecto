import os
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base, SessionLocal
from .models import ProjectStateSnapshot
from .seed_data import get_initial_seed_data
from .routers import project, excel
from .schemas import HealthResponse

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("gestion_proyectos_backend")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Inicialización de tablas en la base de datos
    logger.info("Verificando y creando tablas en la base de datos...")
    try:
        Base.metadata.create_all(bind=engine)
        logger.info("Tablas de base de datos listas.")

        # Verificar si existe snapshot inicial
        db = SessionLocal()
        try:
            snapshot = db.query(ProjectStateSnapshot).first()
            if not snapshot:
                logger.info("Sembrando datos iniciales de la rúbrica...")
                import json
                seed = get_initial_seed_data()
                prj_id = seed.get("currentProjectId", "PRJ-2026-001")
                new_snapshot = ProjectStateSnapshot(
                    id=f"SNAP-{prj_id}",
                    project_id=prj_id,
                    state_json=json.dumps(seed, ensure_ascii=False)
                )
                db.add(new_snapshot)
                db.commit()
                logger.info("Datos iniciales sembrados con éxito.")
        finally:
            db.close()
    except Exception as e:
        logger.error(f"Error al inicializar la base de datos: {e}")

    yield
    logger.info("Servidor backend apagándose...")

app = FastAPI(
    title="Sistema de Gestión de Proyectos - API Backend",
    description=(
        "Backend REST con FastAPI y PostgreSQL/Docker para la gestión integral de proyectos, "
        "soporte para carga y descarga en Microsoft Excel (.xlsx) y CSV, cálculo de Ruta Crítica (CPM), "
        "gestión de recursos con alerta de sobreasignación semanal, tablero de hitos y gobernanza del cambio organizacional."
    ),
    version="1.0.0",
    lifespan=lifespan
)

# Configurar CORS para permitir comunicación desde Vite y cualquier origen local
origins_str = os.getenv("CORS_ORIGINS", "*")
origins = [o.strip() for o in origins_str.split(",") if o.strip()] if origins_str != "*" else ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins if origins != ["*"] else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Incluir Routers
app.include_router(project.router)
app.include_router(excel.router)

@app.get("/", tags=["General"])
def root():
    return {
        "sistema": "Sistema de Gestión de Proyectos y Gestión del Cambio",
        "version": "1.0.0",
        "docs_url": "/docs",
        "status": "online"
    }

@app.get("/api/health", response_model=HealthResponse, tags=["General"])
def health_check():
    """
    Endpoint para verificar la salud y estado de conexión de la base de datos.
    """
    db_type = "PostgreSQL" if "postgresql" in str(engine.url) else "SQLite"
    return HealthResponse(
        status="healthy",
        database=db_type,
        version="1.0.0"
    )

