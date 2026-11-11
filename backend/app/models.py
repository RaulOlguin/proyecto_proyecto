import json
from datetime import datetime
from sqlalchemy import (
    Column, String, Integer, Float, Boolean, Text, DateTime, ForeignKey
)
from sqlalchemy.orm import relationship
from .database import Base

class ProjectModel(Base):
    __tablename__ = "projects"

    id = Column(String(64), primary_key=True, index=True)
    code = Column(String(32), unique=True, index=True)
    name = Column(String(255), nullable=False)
    description = Column(Text, default="")
    manager = Column(String(128), default="")
    start_date = Column(String(32), nullable=False)
    end_date = Column(String(32), nullable=False)
    actual_start_date = Column(String(32), nullable=True)
    actual_end_date = Column(String(32), nullable=True)
    budget = Column(Float, default=0.0)
    status = Column(String(32), default="En ejecución")
    progress = Column(Float, default=0.0)
    baseline_start_date = Column(String(32), nullable=True)
    baseline_end_date = Column(String(32), nullable=True)
    baseline_budget = Column(Float, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class StageModel(Base):
    __tablename__ = "stages"

    id = Column(String(64), primary_key=True, index=True)
    project_id = Column(String(64), ForeignKey("projects.id", ondelete="CASCADE"), index=True)
    code = Column(String(32), nullable=False)
    name = Column(String(255), nullable=False)
    description = Column(Text, default="")
    order = Column(Integer, default=1)

class ActivityModel(Base):
    __tablename__ = "activities"

    id = Column(String(64), primary_key=True, index=True)
    project_id = Column(String(64), ForeignKey("projects.id", ondelete="CASCADE"), index=True)
    stage_id = Column(String(64), ForeignKey("stages.id", ondelete="CASCADE"), index=True)
    code = Column(String(32), nullable=False, index=True)
    name = Column(String(255), nullable=False)
    description = Column(Text, default="")
    responsible = Column(String(128), default="")
    start_date = Column(String(32), nullable=False)
    end_date = Column(String(32), nullable=False)
    actual_start_date = Column(String(32), nullable=True)
    actual_end_date = Column(String(32), nullable=True)
    duration = Column(Integer, default=1)
    actual_duration = Column(Integer, nullable=True)
    progress = Column(Float, default=0.0)
    status = Column(String(32), default="No iniciada")
    order = Column(Integer, default=1)
    planned_cost = Column(Float, default=0.0)
    actual_cost = Column(Float, default=0.0)
    is_critical = Column(Boolean, default=False)
    slack = Column(Integer, default=0)
    assignments_json = Column(Text, default="[]")  # Lista de ActivityResourceAssignment serializada

class SubactivityModel(Base):
    __tablename__ = "subactivities"

    id = Column(String(64), primary_key=True, index=True)
    project_id = Column(String(64), ForeignKey("projects.id", ondelete="CASCADE"), index=True)
    stage_id = Column(String(64), ForeignKey("stages.id", ondelete="CASCADE"), index=True)
    activity_id = Column(String(64), ForeignKey("activities.id", ondelete="CASCADE"), index=True)
    code = Column(String(32), nullable=False)
    name = Column(String(255), nullable=False)
    description = Column(Text, default="")
    responsible = Column(String(128), default="")
    start_date = Column(String(32), nullable=False)
    end_date = Column(String(32), nullable=False)
    actual_start_date = Column(String(32), nullable=True)
    actual_end_date = Column(String(32), nullable=True)
    duration = Column(Integer, default=1)
    actual_duration = Column(Integer, nullable=True)
    progress = Column(Float, default=0.0)
    status = Column(String(32), default="No iniciada")
    order = Column(Integer, default=1)
    planned_cost = Column(Float, default=0.0)
    actual_cost = Column(Float, default=0.0)
    assignments_json = Column(Text, default="[]")

class ResourceModel(Base):
    __tablename__ = "resources"

    id = Column(String(64), primary_key=True, index=True)
    project_id = Column(String(64), ForeignKey("projects.id", ondelete="CASCADE"), index=True)
    type = Column(String(32), nullable=False)  # Profesional, Licencia, Material, Equipamiento, etc.
    name = Column(String(255), nullable=False)
    specialty = Column(String(128), nullable=True)
    hourly_rate = Column(Float, nullable=True)
    weekly_hours = Column(Float, nullable=True)
    weeks = Column(Float, nullable=True)
    category = Column(String(128), nullable=True)
    quantity = Column(Float, nullable=True)
    unit_cost = Column(Float, nullable=True)
    unit = Column(String(64), nullable=True)
    notes = Column(Text, nullable=True)

class PrecedenceModel(Base):
    __tablename__ = "precedences"

    id = Column(String(64), primary_key=True, index=True)
    project_id = Column(String(64), ForeignKey("projects.id", ondelete="CASCADE"), index=True)
    predecessor_id = Column(String(64), ForeignKey("activities.id", ondelete="CASCADE"), index=True)
    successor_id = Column(String(64), ForeignKey("activities.id", ondelete="CASCADE"), index=True)
    type = Column(String(8), default="FS")  # FS, SS, FF, SF
    lag = Column(Integer, default=0)

class MilestoneModel(Base):
    __tablename__ = "milestones"

    id = Column(String(64), primary_key=True, index=True)
    project_id = Column(String(64), ForeignKey("projects.id", ondelete="CASCADE"), index=True)
    code = Column(String(32), nullable=False)
    name = Column(String(255), nullable=False)
    description = Column(Text, default="")
    responsible = Column(String(128), default="")
    committed_date = Column(String(32), nullable=False)
    actual_date = Column(String(32), nullable=True)
    status = Column(String(32), default="Pendiente")
    acceptance_criteria = Column(Text, default="")
    evidence = Column(Text, default="")
    is_change_management = Column(Boolean, default=False)
    activity_ids_json = Column(Text, default="[]")
    change_request_ids_json = Column(Text, default="[]")

class ChangeRequestModel(Base):
    __tablename__ = "change_requests"

    id = Column(String(64), primary_key=True, index=True)
    project_id = Column(String(64), ForeignKey("projects.id", ondelete="CASCADE"), index=True)
    code = Column(String(32), nullable=False, index=True)
    requester = Column(String(128), default="")
    request_date = Column(String(32), nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, default="")
    justification = Column(Text, default="")
    type = Column(String(32), default="Alcance")
    priority = Column(String(32), default="Media")
    risks = Column(Text, default="")
    impact_description = Column(Text, default="")
    responsible = Column(String(128), default="")
    status = Column(String(32), default="Abierto")
    current_stage = Column(Integer, default=1)  # 1 a 10
    committed_date = Column(String(32), default="")
    actual_date = Column(String(32), nullable=True)
    estimated_cost = Column(Float, default=0.0)
    actual_cost = Column(Float, default=0.0)
    estimated_days_delay = Column(Integer, default=0)
    result = Column(Text, nullable=True)
    evidence = Column(Text, nullable=True)
    is_applied = Column(Boolean, default=False)
    impact_action_json = Column(Text, nullable=True)

class KpiModel(Base):
    __tablename__ = "kpis"

    id = Column(String(64), primary_key=True, index=True)
    project_id = Column(String(64), ForeignKey("projects.id", ondelete="CASCADE"), index=True)
    code = Column(String(32), nullable=False, index=True)
    name = Column(String(255), nullable=False)
    description = Column(Text, default="")
    scope = Column(String(32), default="Proyecto")
    formula = Column(Text, default="")
    unit = Column(String(32), default="%")
    target = Column(Float, default=0.0)
    warning_threshold = Column(Float, default=0.0)
    danger_threshold = Column(Float, default=0.0)
    direction = Column(String(32), default="higher_is_better")
    periodicity = Column(String(64), default="Mensual")
    data_source = Column(String(128), default="")
    responsible = Column(String(128), default="")
    current_value = Column(Float, default=0.0)
    status = Column(String(16), default="green")
    history_json = Column(Text, default="[]")
    category = Column(String(16), default="proyecto")
    is_auto_calculated = Column(Boolean, default=True)
    auto_formula_key = Column(String(64), nullable=True)

class ProjectStateSnapshot(Base):
    """
    Tabla de respaldo y persistencia íntegra del estado completo del proyecto en formato JSON.
    Garantiza sincronización instantánea y 100% fiel con el cliente React.
    """
    __tablename__ = "project_state_snapshots"

    id = Column(String(64), primary_key=True, index=True)
    project_id = Column(String(64), index=True, unique=True)
    state_json = Column(Text, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

