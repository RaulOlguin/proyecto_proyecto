import json
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from fastapi.responses import Response, StreamingResponse
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import ProjectStateSnapshot
from ..schemas import ExcelImportSummary, ProjectFullState
from ..seed_data import get_initial_seed_data
from ..excel_service import (
    generate_excel_workbook,
    generate_excel_template,
    generate_csv_activities,
    parse_excel_or_csv_file
)

router = APIRouter(prefix="/api/excel", tags=["Excel y CSV"])

def get_current_state_dict(db: Session) -> dict:
    snapshot = db.query(ProjectStateSnapshot).first()
    if snapshot and snapshot.state_json:
        try:
            return json.loads(snapshot.state_json)
        except Exception:
            pass
    return get_initial_seed_data()

def save_current_state_dict(db: Session, state: dict):
    prj_id = state.get("currentProjectId", "PRJ-2026-001")
    snapshot = db.query(ProjectStateSnapshot).first()
    json_str = json.dumps(state, ensure_ascii=False)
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
    db.commit()

@router.get("/template")
def download_excel_template():
    """
    Descarga la plantilla oficial en formato Microsoft Excel (.xlsx) para que el profesor
    o estudiante prepare y cargue su proyecto estructurado.
    """
    stream = generate_excel_template()
    filename = "Plantilla_Gestion_Proyecto.xlsx"
    return StreamingResponse(
        stream,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'}
    )

@router.get("/export")
def export_project_excel(db: Session = Depends(get_db)):
    """
    Exporta todo el proyecto con sus 8 paneles a un libro Excel (.xlsx) con 9 pestañas:
    Proyecto, Etapas, Actividades (con Ruta Crítica CPM), Subactividades, Recursos,
    Asignaciones, Hitos, Gestión del Cambio y Precedencias.
    """
    state = get_current_state_dict(db)
    prj_code = state.get("projects", [{}])[0].get("code", "PROYECTO")
    stream = generate_excel_workbook(state)
    filename = f"Proyecto_{prj_code}_Export.xlsx"
    return StreamingResponse(
        stream,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'}
    )

@router.get("/export/csv")
def export_project_csv(db: Session = Depends(get_db)):
    """
    Exporta las actividades, fechas, duración, estado y ruta crítica del proyecto en formato CSV
    delimitado por punto y coma (compatible con Microsoft Excel en español).
    """
    state = get_current_state_dict(db)
    csv_text = generate_csv_activities(state)
    filename = "Actividades_Proyecto.csv"
    return Response(
        content=csv_text.encode("utf-8-sig"),
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'}
    )

@router.post("/import", response_model=ExcelImportSummary)
async def import_excel_or_csv(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """
    Carga un archivo Excel (.xlsx) o CSV con datos de etapas, actividades, precedencias o recursos.
    Actualiza la base de datos PostgreSQL y devuelve el nuevo estado del proyecto sincronizado.
    """
    filename = file.filename or "archivo.xlsx"
    if not (filename.lower().endswith(".xlsx") or filename.lower().endswith(".csv")):
        raise HTTPException(
            status_code=400,
            detail="Formato de archivo inválido. Por favor cargue un archivo .xlsx o .csv."
        )

    try:
        contents = await file.read()
        current_state = get_current_state_dict(db)
        updated_state, summary = parse_excel_or_csv_file(contents, filename, current_state)

        # Guardar en base de datos
        save_current_state_dict(db, updated_state)

        return ExcelImportSummary(
            success=True,
            message=summary.get("message", "Archivo importado con éxito"),
            importedStages=summary.get("importedStages", 0),
            importedActivities=summary.get("importedActivities", 0),
            importedSubactivities=summary.get("importedSubactivities", 0),
            importedResources=summary.get("importedResources", 0),
            importedMilestones=summary.get("importedMilestones", 0),
            importedPrecedences=summary.get("importedPrecedences", 0),
            importedChanges=summary.get("importedChanges", 0),
            state=ProjectFullState(**updated_state)
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error al procesar el archivo Excel/CSV: {str(e)}"
        )

