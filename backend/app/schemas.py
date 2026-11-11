from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class ActivityResourceAssignmentSchema(BaseModel):
    id: str
    resourceId: str
    assignedHours: Optional[float] = None
    quantity: Optional[float] = None
    plannedCost: float = 0.0
    actualCost: float = 0.0

class ProjectSchema(BaseModel):
    id: str
    code: str
    name: str
    description: str = ""
    manager: str = ""
    startDate: str
    endDate: str
    actualStartDate: Optional[str] = None
    actualEndDate: Optional[str] = None
    budget: float = 0.0
    status: str = "En ejecución"
    progress: float = 0.0
    baselineStartDate: Optional[str] = None
    baselineEndDate: Optional[str] = None
    baselineBudget: Optional[float] = None

class StageSchema(BaseModel):
    id: str
    projectId: str
    code: str
    name: str
    description: str = ""
    order: int = 1

class ActivitySchema(BaseModel):
    id: str
    projectId: str
    stageId: str
    code: str
    name: str
    description: str = ""
    responsible: str = ""
    startDate: str
    endDate: str
    actualStartDate: Optional[str] = None
    actualEndDate: Optional[str] = None
    duration: int = 1
    actualDuration: Optional[int] = None
    progress: float = 0.0
    status: str = "No iniciada"
    order: int = 1
    assignments: List[ActivityResourceAssignmentSchema] = []
    plannedCost: Optional[float] = 0.0
    actualCost: Optional[float] = 0.0
    isCritical: Optional[bool] = False
    slack: Optional[int] = 0
    earlyStart: Optional[str] = None
    earlyFinish: Optional[str] = None
    lateStart: Optional[str] = None
    lateFinish: Optional[str] = None

class SubactivitySchema(BaseModel):
    id: str
    projectId: str
    stageId: str
    activityId: str
    code: str
    name: str
    description: str = ""
    responsible: str = ""
    startDate: str
    endDate: str
    actualStartDate: Optional[str] = None
    actualEndDate: Optional[str] = None
    duration: int = 1
    actualDuration: Optional[int] = None
    progress: float = 0.0
    status: str = "No iniciada"
    order: int = 1
    assignments: List[ActivityResourceAssignmentSchema] = []
    plannedCost: Optional[float] = 0.0
    actualCost: Optional[float] = 0.0

class PrecedenceSchema(BaseModel):
    id: str
    projectId: str
    predecessorId: str
    successorId: str
    type: str = "FS"
    lag: int = 0

class ResourceSchema(BaseModel):
    id: str
    projectId: str
    type: str
    name: str
    specialty: Optional[str] = None
    hourlyRate: Optional[float] = None
    weeklyHours: Optional[float] = None
    weeks: Optional[float] = None
    category: Optional[str] = None
    quantity: Optional[float] = None
    unitCost: Optional[float] = None
    unit: Optional[str] = None
    notes: Optional[str] = None

class MilestoneSchema(BaseModel):
    id: str
    projectId: str
    code: str
    name: str
    description: str = ""
    responsible: str = ""
    committedDate: str
    actualDate: Optional[str] = None
    status: str = "Pendiente"
    acceptanceCriteria: str = ""
    evidence: str = ""
    activityIds: List[str] = []
    associatedKpiIds: Optional[List[str]] = []
    isChangeManagement: Optional[bool] = False
    changeRequestIds: Optional[List[str]] = []

class KpiHistoryPointSchema(BaseModel):
    date: str
    value: float
    status: str
    note: Optional[str] = None

class KpiSchema(BaseModel):
    id: str
    projectId: str
    code: str
    name: str
    description: str = ""
    scope: str = "Proyecto"
    formula: str = ""
    unit: str = "%"
    target: float = 0.0
    warningThreshold: float = 0.0
    dangerThreshold: float = 0.0
    direction: str = "higher_is_better"
    periodicity: str = "Mensual"
    dataSource: str = ""
    responsible: str = ""
    currentValue: float = 0.0
    status: str = "green"
    history: List[KpiHistoryPointSchema] = []
    category: str = "proyecto"
    isAutoCalculated: bool = True
    autoFormulaKey: Optional[str] = None

class ChangeImpactActionSchema(BaseModel):
    addBudget: Optional[float] = None
    addDaysToActivityId: Optional[str] = None
    daysToAdd: Optional[int] = None
    newEndDate: Optional[str] = None
    addResourceId: Optional[str] = None
    notes: Optional[str] = None

class ChangeRequestSchema(BaseModel):
    id: str
    projectId: str
    code: str
    requester: str = ""
    requestDate: str
    title: str
    description: str = ""
    justification: str = ""
    type: str = "Alcance"
    priority: str = "Media"
    risks: str = ""
    impactDescription: str = ""
    responsible: str = ""
    status: str = "Abierto"
    currentStage: int = 1
    committedDate: str = ""
    actualDate: Optional[str] = None
    estimatedCost: float = 0.0
    actualCost: float = 0.0
    estimatedDaysDelay: int = 0
    result: Optional[str] = None
    evidence: Optional[str] = None
    isApplied: bool = False
    impactAction: Optional[ChangeImpactActionSchema] = None

class ProjectFullState(BaseModel):
    currentRole: str = "admin"
    currentProjectId: str
    projects: List[ProjectSchema]
    stages: List[StageSchema]
    activities: List[ActivitySchema]
    subactivities: List[SubactivitySchema]
    precedences: List[PrecedenceSchema]
    resources: List[ResourceSchema]
    milestones: List[MilestoneSchema]
    kpis: List[KpiSchema]
    changeRequests: List[ChangeRequestSchema]

class ExcelImportSummary(BaseModel):
    success: bool
    message: str
    importedStages: int = 0
    importedActivities: int = 0
    importedSubactivities: int = 0
    importedResources: int = 0
    importedMilestones: int = 0
    importedPrecedences: int = 0
    importedChanges: int = 0
    state: Optional[ProjectFullState] = None

class HealthResponse(BaseModel):
    status: str
    database: str
    version: str = "1.0.0"

