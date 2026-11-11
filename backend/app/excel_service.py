import io
import csv
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter
from typing import Dict, Any, Tuple, List

# Paleta de estilos profesionales
HEADER_FILL = PatternFill(start_color="1E3A8A", end_color="1E3A8A", fill_type="solid")  # Azul marino institucional
HEADER_FONT = Font(name="Calibri", size=11, bold=True, color="FFFFFF")
TITLE_FONT = Font(name="Calibri", size=14, bold=True, color="1E3A8A")
REGULAR_FONT = Font(name="Calibri", size=10)
BOLD_FONT = Font(name="Calibri", size=10, bold=True)
CRITICAL_FILL = PatternFill(start_color="FEE2E2", end_color="FEE2E2", fill_type="solid")  # Rojo suave
MILESTONE_FILL = PatternFill(start_color="FEF3C7", end_color="FEF3C7", fill_type="solid")  # Ámbar suave

THIN_BORDER = Border(
    left=Side(style='thin', color='CBD5E1'),
    right=Side(style='thin', color='CBD5E1'),
    top=Side(style='thin', color='CBD5E1'),
    bottom=Side(style='thin', color='CBD5E1')
)

def apply_table_styles(ws, headers: List[str], start_row: int = 1):
    """Aplica formato de cabecera profesional a la hoja de cálculo."""
    for col_idx, header in enumerate(headers, 1):
        cell = ws.cell(row=start_row, column=col_idx, value=header)
        cell.fill = HEADER_FILL
        cell.font = HEADER_FONT
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        cell.border = THIN_BORDER
    ws.row_dimensions[start_row].height = 26

def auto_fit_columns(ws, min_width: int = 12, max_width: int = 45):
    """Ajusta automáticamente el ancho de columnas."""
    for col in ws.columns:
        col_letter = get_column_letter(col[0].column)
        max_len = 0
        for cell in col:
            val_str = str(cell.value or '')
            if cell.row == 1:
                max_len = max(max_len, len(val_str) + 4)
            else:
                max_len = max(max_len, len(val_str))
        ws.column_dimensions[col_letter].width = min(max(max_len + 3, min_width), max_width)


def generate_excel_workbook(state: Dict[str, Any]) -> io.BytesIO:
    """
    Genera un libro Excel (.xlsx) estructurado en múltiples hojas con todo el estado del proyecto.
    """
    wb = openpyxl.Workbook()
    # Eliminar hoja por defecto
    default_sheet = wb.active

    project = state.get("projects", [{}])[0]
    stages = state.get("stages", [])
    activities = state.get("activities", [])
    subactivities = state.get("subactivities", [])
    resources = state.get("resources", [])
    milestones = state.get("milestones", [])
    changes = state.get("changeRequests", [])
    precedences = state.get("precedences", [])

    # Mapas para cruces rápidos
    stage_map = {s.get("id"): s.get("code") for s in stages}
    act_code_map = {a.get("id"): a.get("code") for a in activities}
    res_name_map = {r.get("id"): r.get("name") for r in resources}

    # ----------------------------------------------------
    # HOJA 1: Resumen del Proyecto
    # ----------------------------------------------------
    ws_prj = wb.create_sheet(title="1_Proyecto")
    ws_prj.views.sheetView[0].showGridLines = True
    prj_headers = ["ID", "Código", "Nombre", "Gerente", "Fecha_Inicio", "Fecha_Fin", "Presupuesto", "Estado", "Progreso_%", "Descripción"]
    apply_table_styles(ws_prj, prj_headers)
    ws_prj.append([
        project.get("id", ""),
        project.get("code", ""),
        project.get("name", ""),
        project.get("manager", ""),
        project.get("startDate", ""),
        project.get("endDate", ""),
        project.get("budget", 0),
        project.get("status", ""),
        project.get("progress", 0),
        project.get("description", "")
    ])
    auto_fit_columns(ws_prj)

    # ----------------------------------------------------
    # HOJA 2: Etapas
    # ----------------------------------------------------
    ws_stg = wb.create_sheet(title="2_Etapas")
    ws_stg.views.sheetView[0].showGridLines = True
    stg_headers = ["ID_Etapa", "Código", "Nombre_Etapa", "Orden", "Descripción"]
    apply_table_styles(ws_stg, stg_headers)
    for stg in stages:
        ws_stg.append([
            stg.get("id", ""),
            stg.get("code", ""),
            stg.get("name", ""),
            stg.get("order", 1),
            stg.get("description", "")
        ])
    auto_fit_columns(ws_stg)

    # ----------------------------------------------------
    # HOJA 3: Actividades (con Ruta Crítica CPM y Costos)
    # ----------------------------------------------------
    ws_act = wb.create_sheet(title="3_Actividades")
    ws_act.views.sheetView[0].showGridLines = True
    act_headers = [
        "ID_Actividad", "Código_Etapa", "Código_Actividad", "Nombre_Actividad",
        "Responsable", "Fecha_Inicio", "Fecha_Fin", "Duración_Días",
        "Progreso_%", "Estado", "Es_Crítica", "Holgura_Días",
        "Costo_Planificado", "Costo_Real", "Predecesoras_Códigos"
    ]
    apply_table_styles(ws_act, act_headers)

    # Construir mapa de precedencias hacia cadena legible (ej: "1.1:FS:0")
    precedences_by_succ = {}
    for prec in precedences:
        succ_id = prec.get("successorId")
        pred_code = act_code_map.get(prec.get("predecessorId"), "")
        ptype = prec.get("type", "FS")
        lag = prec.get("lag", 0)
        entry = f"{pred_code}:{ptype}:{lag}" if lag != 0 else f"{pred_code}:{ptype}"
        precedences_by_succ.setdefault(succ_id, []).append(entry)

    for row_idx, act in enumerate(activities, 2):
        stg_code = stage_map.get(act.get("stageId"), "")
        succ_preds = ", ".join(precedences_by_succ.get(act.get("id"), []))
        is_crit = "SÍ" if act.get("isCritical") else "NO"
        ws_act.append([
            act.get("id", ""),
            stg_code,
            act.get("code", ""),
            act.get("name", ""),
            act.get("responsible", ""),
            act.get("startDate", ""),
            act.get("endDate", ""),
            act.get("duration", 1),
            act.get("progress", 0),
            act.get("status", "No iniciada"),
            is_crit,
            act.get("slack", 0),
            act.get("plannedCost", 0),
            act.get("actualCost", 0),
            succ_preds
        ])
        if act.get("isCritical"):
            for col_i in range(1, len(act_headers) + 1):
                ws_act.cell(row=row_idx, column=col_i).fill = CRITICAL_FILL

    auto_fit_columns(ws_act)

    # ----------------------------------------------------
    # HOJA 4: Subactividades
    # ----------------------------------------------------
    ws_sub = wb.create_sheet(title="4_Subactividades")
    ws_sub.views.sheetView[0].showGridLines = True
    sub_headers = ["ID_Subactividad", "Código_Actividad", "Código_Subactividad", "Nombre_Subactividad", "Responsable", "Fecha_Inicio", "Fecha_Fin", "Duración_Días", "Progreso_%", "Estado"]
    apply_table_styles(ws_sub, sub_headers)
    for sub in subactivities:
        act_code = act_code_map.get(sub.get("activityId"), "")
        ws_sub.append([
            sub.get("id", ""),
            act_code,
            sub.get("code", ""),
            sub.get("name", ""),
            sub.get("responsible", ""),
            sub.get("startDate", ""),
            sub.get("endDate", ""),
            sub.get("duration", 1),
            sub.get("progress", 0),
            sub.get("status", "No iniciada")
        ])
    auto_fit_columns(ws_sub)

    # ----------------------------------------------------
    # HOJA 5: Recursos
    # ----------------------------------------------------
    ws_res = wb.create_sheet(title="5_Recursos")
    ws_res.views.sheetView[0].showGridLines = True
    res_headers = ["ID_Recurso", "Nombre_Recurso", "Tipo", "Especialidad_Categoría", "Costo_Hora", "Horas_Semanales", "Semanas", "Cantidad", "Costo_Unitario", "Unidad"]
    apply_table_styles(ws_res, res_headers)
    for res in resources:
        ws_res.append([
            res.get("id", ""),
            res.get("name", ""),
            res.get("type", ""),
            res.get("specialty") or res.get("category") or "",
            res.get("hourlyRate", 0),
            res.get("weeklyHours", 0),
            res.get("weeks", 0),
            res.get("quantity", 1),
            res.get("unitCost", 0),
            res.get("unit", "")
        ])
    auto_fit_columns(ws_res)

    # ----------------------------------------------------
    # HOJA 6: Asignaciones de Recursos
    # ----------------------------------------------------
    ws_asg = wb.create_sheet(title="6_Asignaciones")
    ws_asg.views.sheetView[0].showGridLines = True
    asg_headers = ["Código_Actividad", "ID_Recurso", "Nombre_Recurso", "Horas_Asignadas", "Cantidad", "Costo_Planificado", "Costo_Real"]
    apply_table_styles(ws_asg, asg_headers)
    for act in activities:
        for asg in act.get("assignments", []):
            rname = res_name_map.get(asg.get("resourceId"), "")
            ws_asg.append([
                act.get("code", ""),
                asg.get("resourceId", ""),
                rname,
                asg.get("assignedHours", 0),
                asg.get("quantity", 0),
                asg.get("plannedCost", 0),
                asg.get("actualCost", 0)
            ])
    auto_fit_columns(ws_asg)

    # ----------------------------------------------------
    # HOJA 7: Hitos
    # ----------------------------------------------------
    ws_hit = wb.create_sheet(title="7_Hitos")
    ws_hit.views.sheetView[0].showGridLines = True
    hit_headers = ["Código_Hito", "Nombre_Hito", "Responsable", "Fecha_Comprometida", "Fecha_Real", "Estado", "Criterio_Aceptación", "Es_Gestión_Cambio", "Actividades_Vinculadas"]
    apply_table_styles(ws_hit, hit_headers)
    for row_idx, h in enumerate(milestones, 2):
        linked_acts = ", ".join([act_code_map.get(aid, aid) for aid in h.get("activityIds", [])])
        is_cm = "SÍ" if h.get("isChangeManagement") else "NO"
        ws_hit.append([
            h.get("code", ""),
            h.get("name", ""),
            h.get("responsible", ""),
            h.get("committedDate", ""),
            h.get("actualDate", ""),
            h.get("status", "Pendiente"),
            h.get("acceptanceCriteria", ""),
            is_cm,
            linked_acts
        ])
        if h.get("isChangeManagement"):
            for col_i in range(1, len(hit_headers) + 1):
                ws_hit.cell(row=row_idx, column=col_i).fill = MILESTONE_FILL
    auto_fit_columns(ws_hit)

    # ----------------------------------------------------
    # HOJA 8: Gestión del Cambio
    # ----------------------------------------------------
    ws_chg = wb.create_sheet(title="8_Gestión_Cambio")
    ws_chg.views.sheetView[0].showGridLines = True
    chg_headers = ["Código_Cambio", "Título", "Solicitante", "Fecha_Solicitud", "Tipo", "Prioridad", "Etapa_Actual_1_a_10", "Estado", "Costo_Estimado", "Días_Atraso_Estimados", "Riesgos"]
    apply_table_styles(ws_chg, chg_headers)
    for c in changes:
        ws_chg.append([
            c.get("code", ""),
            c.get("title", ""),
            c.get("requester", ""),
            c.get("requestDate", ""),
            c.get("type", "Alcance"),
            c.get("priority", "Media"),
            c.get("currentStage", 1),
            c.get("status", "Abierto"),
            c.get("estimatedCost", 0),
            c.get("estimatedDaysDelay", 0),
            c.get("risks", "")
        ])
    auto_fit_columns(ws_chg)

    # ----------------------------------------------------
    # HOJA 9: Precedencias
    # ----------------------------------------------------
    ws_prc = wb.create_sheet(title="9_Precedencias")
    ws_prc.views.sheetView[0].showGridLines = True
    prc_headers = ["Código_Predecesora", "Código_Sucesora", "Tipo_Relación", "Desfase_Días_Lag"]
    apply_table_styles(ws_prc, prc_headers)
    for p in precedences:
        pred_code = act_code_map.get(p.get("predecessorId"), p.get("predecessorId"))
        succ_code = act_code_map.get(p.get("successorId"), p.get("successorId"))
        ws_prc.append([
            pred_code,
            succ_code,
            p.get("type", "FS"),
            p.get("lag", 0)
        ])
    auto_fit_columns(ws_prc)

    # Eliminar hoja default inicial
    if default_sheet in wb.worksheets:
        wb.remove(default_sheet)

    stream = io.BytesIO()
    wb.save(stream)
    stream.seek(0)
    return stream


def generate_excel_template() -> io.BytesIO:
    """
    Genera una plantilla vacía y bien documentada para que el profesor o usuario ingrese nuevos proyectos.
    """
    wb = openpyxl.Workbook()
    default_sheet = wb.active

    # 1. Portada e Instrucciones
    ws_intro = wb.create_sheet(title="0_Instrucciones")
    ws_intro.views.sheetView[0].showGridLines = True
    ws_intro.column_dimensions['A'].width = 6
    ws_intro.column_dimensions['B'].width = 80

    ws_intro.cell(row=2, column=2, value="PLANTILLA OFICIAL DE CARGA DE PROYECTO").font = TITLE_FONT
    instructions = [
        "1. Esta plantilla permite cargar y sincronizar un proyecto completo en el Sistema de Gestión.",
        "2. Hojas disponibles para carga:",
        "   - 1_Proyecto: Datos generales del proyecto (código, nombre, presupuesto, fechas).",
        "   - 2_Etapas: Fases del proyecto (código único ej: ET-01, nombre, orden).",
        "   - 3_Actividades: Lista de actividades con fechas, duración en días hábiles, progreso (%) y precedencias.",
        "   - 4_Subactividades: Desglose fino opcional de las actividades.",
        "   - 5_Recursos: Profesionales (con costo/hora y horas semanales), Licencias y Equipos.",
        "   - 6_Asignaciones: Vinculación de recursos a actividades con horas planificadas.",
        "   - 7_Hitos: Fechas de entrega clave, criterios y bandera de Gestión del Cambio (SÍ/NO).",
        "   - 8_Gestión_Cambio: Solicitudes de cambio con etapa del flujo (1 a 10) y prioridad.",
        "   - 9_Precedencias: Relaciones de precedencia (FS, SS, FF, SF) y días de desfase (Lag).",
        "3. Notas importantes:",
        "   - El formato de fechas debe ser AAAA-MM-DD (ej: 2026-10-01).",
        "   - Las precedencias pueden anotarse en la Hoja 9 o en la columna Predecesoras_Códigos (ej: '1.1:FS:0').",
        "   - Al cargar el archivo en el sistema, la Ruta Crítica (CPM) y los costos se recalculan automáticamente."
    ]
    for idx, text in enumerate(instructions, 4):
        ws_intro.cell(row=idx, column=2, value=text).font = REGULAR_FONT

    # Hoja de Ejemplo Rápido de Actividades
    ws_act = wb.create_sheet(title="3_Actividades")
    ws_act.views.sheetView[0].showGridLines = True
    act_headers = [
        "Código_Etapa", "Código_Actividad", "Nombre_Actividad", "Responsable",
        "Fecha_Inicio", "Fecha_Fin", "Duración_Días", "Progreso_%", "Estado",
        "Predecesoras_Códigos"
    ]
    apply_table_styles(ws_act, act_headers)
    ws_act.append(["ET-01", "1.1", "Levantamiento de Requisitos", "Carlos Mendoza", "2026-10-01", "2026-10-09", 7, 100, "Completada", ""])
    ws_act.append(["ET-01", "1.2", "Plan de Adquisiciones y Recursos", "Carlos Mendoza", "2026-10-12", "2026-10-16", 5, 100, "Completada", "1.1:FS:0"])
    ws_act.append(["ET-02", "2.1", "Diseño de Arquitectura y Base de Datos", "Ana Sofía Morales", "2026-10-19", "2026-10-30", 10, 80, "En progreso", "1.2:FS:0"])
    auto_fit_columns(ws_act)

    # Hoja de Etapas
    ws_stg = wb.create_sheet(title="2_Etapas")
    apply_table_styles(ws_stg, ["Código_Etapa", "Nombre_Etapa", "Orden", "Descripción"])
    ws_stg.append(["ET-01", "Iniciación y Planificación", 1, "Definición del marco del proyecto"])
    ws_stg.append(["ET-02", "Diseño y Arquitectura", 2, "Modelado de base de datos y UI"])
    auto_fit_columns(ws_stg)

    # Hoja de Recursos
    ws_res = wb.create_sheet(title="5_Recursos")
    apply_table_styles(ws_res, ["Nombre_Recurso", "Tipo", "Especialidad_Categoría", "Costo_Hora", "Horas_Semanales", "Unidad"])
    ws_res.append(["Ing. Carlos Mendoza", "Profesional", "Jefe de Proyecto PMP", 50000, 40, "hora"])
    ws_res.append(["Licencia AWS Cloud Pro", "Licencia", "Infraestructura Cloud", 0, 0, "licencia"])
    auto_fit_columns(ws_res)

    if default_sheet in wb.worksheets:
        wb.remove(default_sheet)

    stream = io.BytesIO()
    wb.save(stream)
    stream.seek(0)
    return stream


def generate_csv_activities(state: Dict[str, Any]) -> str:
    """
    Genera un archivo CSV con las actividades, ruta crítica y estado actual.
    Compatible con Excel en español (punto y coma y BOM UTF-8).
    """
    output = io.StringIO()
    writer = csv.writer(output, delimiter=';', quoting=csv.QUOTE_MINIMAL)

    # Encabezados
    writer.writerow([
        "Código Actividad",
        "Etapa",
        "Nombre",
        "Responsable",
        "Fecha Inicio",
        "Fecha Fin",
        "Duración (Días)",
        "Progreso (%)",
        "Estado",
        "Es Ruta Crítica",
        "Holgura (Días)",
        "Costo Planificado",
        "Costo Real"
    ])

    stages = state.get("stages", [])
    stage_map = {s.get("id"): s.get("name") for s in stages}
    activities = state.get("activities", [])

    for act in activities:
        stg_name = stage_map.get(act.get("stageId"), "")
        is_crit = "SÍ" if act.get("isCritical") else "NO"
        writer.writerow([
            act.get("code", ""),
            stg_name,
            act.get("name", ""),
            act.get("responsible", ""),
            act.get("startDate", ""),
            act.get("endDate", ""),
            act.get("duration", 1),
            act.get("progress", 0),
            act.get("status", "No iniciada"),
            is_crit,
            act.get("slack", 0),
            act.get("plannedCost", 0),
            act.get("actualCost", 0)
        ])

    return "\ufeff" + output.getvalue()


def parse_excel_or_csv_file(file_bytes: bytes, filename: str, current_state: Dict[str, Any]) -> Tuple[Dict[str, Any], Dict[str, Any]]:
    """
    Parsea un archivo subido (.xlsx o .csv) e integra las entidades en el estado del proyecto.
    """
    new_state = dict(current_state)
    summary = {
        "importedStages": 0,
        "importedActivities": 0,
        "importedSubactivities": 0,
        "importedResources": 0,
        "importedMilestones": 0,
        "importedPrecedences": 0,
        "importedChanges": 0,
        "message": ""
    }

    if filename.lower().endswith(".csv"):
        # Parseo de archivo CSV plano
        text_content = file_bytes.decode("utf-8-sig", errors="replace")
        delimiter = ';' if ';' in text_content[:500] else ','
        reader = csv.DictReader(io.StringIO(text_content), delimiter=delimiter)

        activities_list = list(new_state.get("activities", []))
        stages_list = list(new_state.get("stages", []))
        stage_by_name = {s.get("name").strip().lower(): s for s in stages_list}
        stage_by_code = {s.get("code").strip().lower(): s for s in stages_list}

        count_acts = 0
        for row in reader:
            # Buscar columnas tolerando variaciones
            stg_val = row.get("Etapa") or row.get("Código_Etapa") or row.get("Stage") or "General"
            code_val = row.get("Código Actividad") or row.get("Código_Actividad") or row.get("Código") or f"ACT-{count_acts+1}"
            name_val = row.get("Nombre") or row.get("Nombre_Actividad") or "Nueva Actividad"
            resp_val = row.get("Responsable") or ""
            start_val = row.get("Fecha Inicio") or row.get("Fecha_Inicio") or "2026-10-01"
            end_val = row.get("Fecha Fin") or row.get("Fecha_Fin") or "2026-10-05"
            dur_val = int(float(row.get("Duración (Días)") or row.get("Duración_Días") or row.get("Duracion") or 5))
            prog_val = float(row.get("Progreso (%)") or row.get("Progreso_%") or row.get("Progreso") or 0)
            status_val = row.get("Estado") or ("Completada" if prog_val >= 100 else ("En progreso" if prog_val > 0 else "No iniciada"))

            # Resolver etapa
            matched_stage = stage_by_code.get(stg_val.strip().lower()) or stage_by_name.get(stg_val.strip().lower())
            if not matched_stage:
                stg_id = f"STG-{len(stages_list) + 1:02d}"
                matched_stage = {
                    "id": stg_id,
                    "projectId": new_state.get("currentProjectId", "PRJ-2026-001"),
                    "code": f"ET-{len(stages_list) + 1:02d}",
                    "name": stg_val,
                    "description": f"Etapa importada: {stg_val}",
                    "order": len(stages_list) + 1
                }
                stages_list.append(matched_stage)
                stage_by_name[stg_val.strip().lower()] = matched_stage
                summary["importedStages"] += 1

            # Buscar si ya existe la actividad por código
            act_idx = next((i for i, a in enumerate(activities_list) if a.get("code") == code_val), -1)
            act_item = {
                "id": activities_list[act_idx]["id"] if act_idx >= 0 else f"ACT-{len(activities_list)+1:02d}",
                "projectId": new_state.get("currentProjectId", "PRJ-2026-001"),
                "stageId": matched_stage["id"],
                "code": code_val,
                "name": name_val,
                "description": row.get("Descripción", ""),
                "responsible": resp_val,
                "startDate": start_val,
                "endDate": end_val,
                "duration": dur_val,
                "progress": prog_val,
                "status": status_val,
                "order": count_acts + 1,
                "assignments": activities_list[act_idx].get("assignments", []) if act_idx >= 0 else []
            }

            if act_idx >= 0:
                activities_list[act_idx] = act_item
            else:
                activities_list.append(act_item)
            count_acts += 1

        new_state["stages"] = stages_list
        new_state["activities"] = activities_list
        summary["importedActivities"] = count_acts
        summary["message"] = f"Archivo CSV importado exitosamente. Se procesaron {count_acts} actividades."
        return new_state, summary

    # Procesar archivo Excel (.xlsx)
    wb = openpyxl.load_workbook(io.BytesIO(file_bytes), data_only=True)
    sheet_names = wb.sheetnames

    # 0. Leer Proyecto si existe hoja
    prj_sheet = next((s for s in sheet_names if "proyecto" in s.lower()), None)
    if prj_sheet:
        ws = wb[prj_sheet]
        row_vals = list(ws.iter_rows(min_row=2, values_only=True))
        if row_vals and row_vals[0]:
            prow = row_vals[0]
            prj_id = str(prow[0] or new_state.get("currentProjectId", "PRJ-010"))
            prj_code = str(prow[1] or "PRJ-010")
            prj_name = str(prow[2] or "Plataforma Integral Impacto Eventos")
            prj_manager = str(prow[3] or "Project Manager")
            prj_start = str(prow[4] or "2026-03-02")[:10]
            prj_end = str(prow[5] or "2026-10-30")[:10]
            prj_budget = float(prow[6] or 188400000)
            prj_status = str(prow[7] or "En ejecución")
            prj_prog = float(prow[8] or 0)
            prj_desc = str(prow[9] or "")

            new_project = {
                "id": prj_id,
                "code": prj_code,
                "name": prj_name,
                "description": prj_desc,
                "manager": prj_manager,
                "startDate": prj_start,
                "endDate": prj_end,
                "actualStartDate": prj_start,
                "budget": prj_budget,
                "status": prj_status,
                "progress": prj_prog,
                "baselineStartDate": prj_start,
                "baselineEndDate": prj_end,
                "baselineBudget": prj_budget
            }
            new_state["projects"] = [new_project]
            new_state["currentProjectId"] = prj_id

    # 1. Leer Etapas si existe hoja
    stg_sheet = next((s for s in sheet_names if "etapa" in s.lower()), None)
    if stg_sheet:
        ws = wb[stg_sheet]
        new_stages = []
        for row in ws.iter_rows(min_row=2, values_only=True):
            if not row or not row[0]: continue
            # Puede ser ID, Código, Nombre, Orden, Descripción
            code = str(row[1] if len(row) > 1 and row[1] else row[0])
            name = str(row[2] if len(row) > 2 and row[2] else code)
            stg_id = str(row[0]) if str(row[0]).startswith("STG-") else f"STG-{len(new_stages)+1:02d}"
            new_stages.append({
                "id": stg_id,
                "projectId": new_state.get("currentProjectId", "PRJ-2026-001"),
                "code": code,
                "name": name,
                "order": int(row[3]) if len(row) > 3 and row[3] else len(new_stages)+1,
                "description": str(row[4]) if len(row) > 4 and row[4] else ""
            })
        if new_stages:
            new_state["stages"] = new_stages
            summary["importedStages"] = len(new_stages)

    stage_code_to_id = {s["code"]: s["id"] for s in new_state.get("stages", [])}

    # 2. Leer Recursos si existe hoja
    res_sheet = next((s for s in sheet_names if "recurso" in s.lower()), None)
    if res_sheet:
        ws = wb[res_sheet]
        new_resources = []
        for row in ws.iter_rows(min_row=2, values_only=True):
            if not row or not row[0]: continue
            r_id = str(row[0]) if str(row[0]).startswith("RES-") else f"RES-{len(new_resources)+1:02d}"
            r_name = str(row[1] if len(row) > 1 and row[1] else row[0])
            r_type = str(row[2]) if len(row) > 2 and row[2] else "Profesional"
            new_resources.append({
                "id": r_id,
                "projectId": new_state.get("currentProjectId", "PRJ-2026-001"),
                "name": r_name,
                "type": r_type,
                "specialty": str(row[3]) if len(row) > 3 and row[3] else "",
                "hourlyRate": float(row[4]) if len(row) > 4 and row[4] is not None else 0,
                "weeklyHours": float(row[5]) if len(row) > 5 and row[5] is not None else 40,
                "weeks": float(row[6]) if len(row) > 6 and row[6] is not None else 8,
                "quantity": float(row[7]) if len(row) > 7 and row[7] is not None else 1,
                "unitCost": float(row[8]) if len(row) > 8 and row[8] is not None else 0,
                "unit": str(row[9]) if len(row) > 9 and row[9] else "hora"
            })
        if new_resources:
            new_state["resources"] = new_resources
            summary["importedResources"] = len(new_resources)

    # 3. Leer Actividades si existe hoja
    act_sheet = next((s for s in sheet_names if "actividad" in s.lower()), None)
    new_precedences = list(new_state.get("precedences", []))
    if act_sheet:
        ws = wb[act_sheet]
        new_activities = []
        parsed_precedences_inline = []

        for row in ws.iter_rows(min_row=2, values_only=True):
            if not row or (not row[0] and not row[1]): continue
            # Columnas esperadas:
            # [0]=ID/Código_Etapa, [1]=Código_Etapa/Código_Actividad...
            # Soporta formato exportado y formato de plantilla
            is_full_format = len(row) >= 12 and str(row[0]).startswith("ACT-")

            if is_full_format:
                act_id = str(row[0])
                stg_code = str(row[1])
                code = str(row[2])
                name = str(row[3])
                resp = str(row[4] or "")
                start_d = str(row[5] or "")[:10]
                end_d = str(row[6] or "")[:10]
                dur = int(float(row[7] or 1))
                prog = float(row[8] or 0)
                status = str(row[9] or "No iniciada")
                preds_raw = str(row[14] or "") if len(row) > 14 else ""
            else:
                stg_code = str(row[0] or "ET-01")
                code = str(row[1] or f"1.{len(new_activities)+1}")
                name = str(row[2] or f"Actividad {code}")
                resp = str(row[3] or "")
                start_d = str(row[4] or "")[:10]
                end_d = str(row[5] or "")[:10]
                dur = int(float(row[6] or 1))
                prog = float(row[7] or 0)
                status = str(row[8] or "No iniciada")
                preds_raw = str(row[9] or "") if len(row) > 9 else ""
                act_id = f"ACT-{len(new_activities)+1:02d}"

            stg_id = stage_code_to_id.get(stg_code) or (new_state.get("stages", [{}])[0].get("id", "STG-01"))

            new_activities.append({
                "id": act_id,
                "projectId": new_state.get("currentProjectId", "PRJ-2026-001"),
                "stageId": stg_id,
                "code": code,
                "name": name,
                "description": "",
                "responsible": resp,
                "startDate": start_d,
                "endDate": end_d,
                "duration": dur,
                "progress": prog,
                "status": status,
                "order": len(new_activities) + 1,
                "assignments": []
            })

            if preds_raw.strip():
                parsed_precedences_inline.append((act_id, code, preds_raw.strip()))

        if new_activities:
            new_state["activities"] = new_activities
            summary["importedActivities"] = len(new_activities)

            # Mapear precedencias escritas en la columna
            if parsed_precedences_inline:
                code_to_id = {a["code"]: a["id"] for a in new_activities}
                extracted_preds = []
                for succ_id, succ_code, raw in parsed_precedences_inline:
                    for part in raw.split(","):
                        part = part.strip()
                        if not part: continue
                        tokens = part.split(":")
                        pred_code = tokens[0].strip()
                        pred_id = code_to_id.get(pred_code)
                        if pred_id:
                            ptype = tokens[1].strip() if len(tokens) > 1 else "FS"
                            lag = int(tokens[2].strip()) if len(tokens) > 2 else 0
                            extracted_preds.append({
                                "id": f"PRC-{len(extracted_preds)+1:03d}",
                                "projectId": new_state.get("currentProjectId", "PRJ-2026-001"),
                                "predecessorId": pred_id,
                                "successorId": succ_id,
                                "type": ptype,
                                "lag": lag
                            })
                if extracted_preds:
                    new_state["precedences"] = extracted_preds
                    summary["importedPrecedences"] = len(extracted_preds)

    # 4. Leer Hitos si existe hoja
    hit_sheet = next((s for s in sheet_names if "hito" in s.lower()), None)
    if hit_sheet:
        ws = wb[hit_sheet]
        new_milestones = []
        act_code_to_id = {a["code"]: a["id"] for a in new_state.get("activities", [])}
        for row in ws.iter_rows(min_row=2, values_only=True):
            if not row or not row[0]: continue
            code = str(row[0])
            name = str(row[1] if len(row) > 1 and row[1] else code)
            resp = str(row[2] if len(row) > 2 and row[2] else "")
            cdate = str(row[3] if len(row) > 3 and row[3] else "")[:10]
            status = str(row[5] if len(row) > 5 and row[5] else "Pendiente")
            crit = str(row[6] if len(row) > 6 and row[6] else "")
            is_cm = str(row[7]).upper() in ["SÍ", "SI", "YES", "TRUE", "1"] if len(row) > 7 and row[7] else False
            acts_str = str(row[8] if len(row) > 8 and row[8] else "")
            linked_ids = [act_code_to_id[c.strip()] for c in acts_str.split(",") if c.strip() in act_code_to_id]

            new_milestones.append({
                "id": f"MS-{len(new_milestones)+1:02d}",
                "projectId": new_state.get("currentProjectId", "PRJ-2026-001"),
                "code": code,
                "name": name,
                "description": crit,
                "responsible": resp,
                "committedDate": cdate,
                "status": status,
                "acceptanceCriteria": crit,
                "evidence": "",
                "activityIds": linked_ids,
                "isChangeManagement": is_cm
            })
        if new_milestones:
            new_state["milestones"] = new_milestones
            summary["importedMilestones"] = len(new_milestones)

    # 5. Leer Gestión del Cambio si existe hoja
    chg_sheet = next((s for s in sheet_names if "cambio" in s.lower()), None)
    if chg_sheet:
        ws = wb[chg_sheet]
        new_changes = []
        for row in ws.iter_rows(min_row=2, values_only=True):
            if not row or not row[0]: continue
            code = str(row[0])
            title = str(row[1] if len(row) > 1 and row[1] else code)
            req = str(row[2] if len(row) > 2 and row[2] else "")
            rdate = str(row[3] if len(row) > 3 and row[3] else "2026-05-01")[:10]
            ctype = str(row[4] if len(row) > 4 and row[4] else "Alcance")
            prio = str(row[5] if len(row) > 5 and row[5] else "Media")
            stage_num = int(float(row[6] if len(row) > 6 and row[6] is not None else 1))
            status = str(row[7] if len(row) > 7 and row[7] else "Abierto")
            cost = float(row[8] if len(row) > 8 and row[8] is not None else 0)
            delay = int(float(row[9] if len(row) > 9 and row[9] is not None else 0))
            risks = str(row[10] if len(row) > 10 and row[10] else "")

            new_changes.append({
                "id": f"CR-{len(new_changes)+1:03d}",
                "projectId": new_state.get("currentProjectId", "PRJ-010"),
                "code": code,
                "requester": req,
                "requestDate": rdate,
                "title": title,
                "description": f"Solicitud de cambio: {title}",
                "justification": f"Requerimiento operativo para {title}",
                "type": ctype,
                "priority": prio,
                "risks": risks,
                "impactDescription": f"Costo estimado ${cost:,.0f} CLP y {delay} días de impacto.",
                "responsible": "Project Manager",
                "status": status,
                "currentStage": stage_num,
                "committedDate": rdate,
                "estimatedCost": cost,
                "actualCost": cost if status in ["Aprobado", "En implementación", "Cerrado"] else 0,
                "estimatedDaysDelay": delay,
                "isApplied": status in ["Aprobado", "En implementación"]
            })
        if new_changes:
            new_state["changeRequests"] = new_changes
            summary["importedChanges"] = len(new_changes)

    # 6. Leer Precedencias si existe hoja dedicada
    prc_sheet = next((s for s in sheet_names if "precedencia" in s.lower()), None)
    if prc_sheet and not new_state.get("precedences"):
        ws = wb[prc_sheet]
        new_precedences = []
        act_code_to_id = {a["code"]: a["id"] for a in new_state.get("activities", [])}
        for row in ws.iter_rows(min_row=2, values_only=True):
            if not row or not row[0] or not row[1]: continue
            pcode = str(row[0])
            scode = str(row[1])
            ptype = str(row[2] if len(row) > 2 and row[2] else "FS")
            lag = int(float(row[3] if len(row) > 3 and row[3] is not None else 0))
            pid = act_code_to_id.get(pcode)
            sid = act_code_to_id.get(scode)
            if pid and sid:
                new_precedences.append({
                    "id": f"PRC-{len(new_precedences)+1:03d}",
                    "projectId": new_state.get("currentProjectId", "PRJ-010"),
                    "predecessorId": pid,
                    "successorId": sid,
                    "type": ptype,
                    "lag": lag
                })
        if new_precedences:
            new_state["precedences"] = new_precedences
            summary["importedPrecedences"] = len(new_precedences)

    summary["message"] = (
        f"Archivo Excel '{filename}' procesado exitosamente. "
        f"Se cargaron {summary['importedActivities']} actividades, "
        f"{summary['importedStages']} etapas, "
        f"{summary['importedResources']} recursos y "
        f"{summary['importedMilestones']} hitos."
    )
    return new_state, summary

