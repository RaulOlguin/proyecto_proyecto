import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import ProjectStateSnapshot, ProjectModel
from ..schemas import ProjectFullState
from ..seed_data import get_initial_seed_data

router = APIRouter(prefix="/api/project", tags=["Proyecto"])

@router.get("", response_model=ProjectFullState)
def get_current_project(db: Session = Depends(get_db)):
    """
    Obtiene el estado completo y consolidado del proyecto desde la base de datos PostgreSQL.
    Si la base de datos está vacía, se inicializa automáticamente con el caso de prueba de la rúbrica.
    """
    snapshot = db.query(ProjectStateSnapshot).first()
    if snapshot and snapshot.state_json:
        try:
            data = json.loads(snapshot.state_json)
            return data
        except Exception:
            pass

    # Inicializar con caso de prueba oficial
    seed = get_initial_seed_data()
    if not seed:
        raise HTTPException(status_code=404, detail="No se encontraron datos iniciales del proyecto.")

    prj_id = seed.get("currentProjectId", "PRJ-2026-001")
    new_snapshot = ProjectStateSnapshot(
        id=f"SNAP-{prj_id}",
        project_id=prj_id,
        state_json=json.dumps(seed, ensure_ascii=False)
    )
    db.add(new_snapshot)
    try:
        db.commit()
        db.refresh(new_snapshot)
    except Exception:
        db.rollback()

    return seed

@router.put("", response_model=ProjectFullState)
def update_current_project(state: ProjectFullState, db: Session = Depends(get_db)):
    """
    Guarda los cambios realizados por el usuario desde cualquiera de los paneles (Gantt, Recursos, Hitos, etc.)
    en la base de datos relacional y persistente.
    """
    state_dict = state.dict()
    prj_id = state.currentProjectId

    snapshot = db.query(ProjectStateSnapshot).filter(ProjectStateSnapshot.project_id == prj_id).first()
    if not snapshot:
        snapshot = db.query(ProjectStateSnapshot).first()

    json_str = json.dumps(state_dict, ensure_ascii=False)
    if snapshot:
        snapshot.state_json = json_str
        snapshot.project_id = prj_id
    else:
        snapshot = ProjectStateSnapshot(
            id=f"SNAP-{prj_id}",
            project_id=prj_id,
            state_json=json_str
        )
        db.add(snapshot)

    try:
        db.commit()
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error al guardar en base de datos: {str(e)}")

    return state_dict

@router.post("/reset", response_model=ProjectFullState)
def reset_project_to_rubric(db: Session = Depends(get_db)):
    """
    Restablece el proyecto a la configuración oficial exigida por la rúbrica del profesor.
    """
    seed = get_initial_seed_data()
    prj_id = seed.get("currentProjectId", "PRJ-2026-001")

    snapshot = db.query(ProjectStateSnapshot).first()
    json_str = json.dumps(seed, ensure_ascii=False)

    if snapshot:
        snapshot.project_id = prj_id
        snapshot.state_json = json_str
    else:
        snapshot = ProjectStateSnapshot(
            id=f"SNAP-{prj_id}",
            project_id=prj_id,
            state_json=json_str
        )
        db.add(snapshot)

    try:
        db.commit()
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error al restablecer proyecto: {str(e)}")

    return seed

