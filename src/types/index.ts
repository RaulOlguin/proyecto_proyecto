// Modelo de datos completo para el Sistema de Gestión de Proyectos y Gestión del Cambio

export type UserRole = 'admin' | 'project_user';

export type ProjectStatus = 'Planificado' | 'En ejecución' | 'Suspendido' | 'Terminado';

export type ActivityStatus = 'No iniciada' | 'En progreso' | 'Completada' | 'Atrasada';

export type DependencyType = 'FS' | 'SS' | 'FF' | 'SF';

export type ResourceType = 'Profesional' | 'TipoProfesional' | 'Licencia' | 'Material' | 'Equipamiento' | 'Otro';

export type MilestoneStatus = 'Pendiente' | 'Cumplido' | 'Atrasado';

export type ChangeType = 'Alcance' | 'Tiempo' | 'Costo' | 'Recurso' | 'Tecnología' | 'Organización';

export type ChangePriority = 'Baja' | 'Media' | 'Alta' | 'Crítica';

export type ChangeStatus = 'Abierto' | 'En evaluación' | 'Aprobado' | 'Rechazado' | 'En implementación' | 'Cerrado';

export interface Project {
  id: string;
  code: string;
  name: string;
  description: string;
  manager: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;
  actualStartDate?: string;
  actualEndDate?: string;
  budget: number;
  status: ProjectStatus;
  progress: number; // 0-100 calculado
  baselineStartDate?: string;
  baselineEndDate?: string;
  baselineBudget?: number;
}

export interface Stage {
  id: string;
  projectId: string;
  code: string; // ej: "ET-01" o "1"
  name: string;
  description: string;
  order: number;
}

export interface ActivityResourceAssignment {
  id: string;
  resourceId: string;
  assignedHours?: number; // para profesionales
  quantity?: number; // para materiales, licencias, equipamiento
  plannedCost: number;
  actualCost: number;
}

export interface Activity {
  id: string;
  projectId: string;
  stageId: string;
  code: string; // ej: "ACT-01" o "1.1"
  name: string;
  description: string;
  responsible: string;
  startDate: string;
  endDate: string;
  actualStartDate?: string;
  actualEndDate?: string;
  duration: number; // días hábiles estimados
  actualDuration?: number; // días hábiles reales
  progress: number; // 0-100
  status: ActivityStatus;
  order: number;
  assignments: ActivityResourceAssignment[];
  plannedCost?: number;
  actualCost?: number;
  // Propiedades calculadas por el método de ruta crítica (CPM)
  isCritical?: boolean;
  slack?: number; // Holgura total en días hábiles (0 = Crítica)
  earlyStart?: string;
  earlyFinish?: string;
  lateStart?: string;
  lateFinish?: string;
}

export interface Subactivity {
  id: string;
  projectId: string;
  stageId: string;
  activityId: string;
  code: string; // ej: "SUB-01" o "1.1.1"
  name: string;
  description: string;
  responsible: string;
  startDate: string;
  endDate: string;
  actualStartDate?: string;
  actualEndDate?: string;
  duration: number;
  actualDuration?: number;
  progress: number; // 0-100
  status: ActivityStatus;
  order: number;
  assignments: ActivityResourceAssignment[];
  plannedCost?: number;
  actualCost?: number;
}

export interface Precedence {
  id: string;
  projectId: string;
  predecessorId: string; // id de actividad predecesora
  successorId: string; // id de actividad sucesora
  type: DependencyType; // FS, SS, FF, SF
  lag: number; // desfase en días hábiles (positivo o negativo)
}

export interface Resource {
  id: string;
  projectId: string;
  type: ResourceType;
  name: string;
  specialty?: string;
  hourlyRate?: number; // $ por hora
  weeklyHours?: number; // horas disponibles a la semana (ej: 40)
  weeks?: number; // número de semanas contratadas
  category?: string; // tipo de profesional
  quantity?: number;
  unitCost?: number;
  unit?: string; // horas, unidades, licencia, etc.
  notes?: string;
}

export interface Milestone {
  id: string;
  projectId: string;
  code: string;
  name: string;
  description: string;
  responsible: string;
  committedDate: string; // fecha comprometida
  actualDate?: string; // fecha real
  status: MilestoneStatus;
  acceptanceCriteria: string;
  evidence: string;
  activityIds: string[]; // asociadas
  associatedKpiIds?: string[];
  isChangeManagement?: boolean; // Indica si este hito certifica la Gestión del Cambio
  changeRequestIds?: string[]; // Solicitudes de cambio vinculadas al hito
}

export type KpiScope = 'Proyecto' | 'Etapa' | 'Actividad' | 'Hito' | 'Cambio';
export type KpiDirection = 'higher_is_better' | 'lower_is_better' | 'target_range';

export interface KpiHistoryPoint {
  date: string;
  value: number;
  status: 'green' | 'yellow' | 'red';
  note?: string;
}

export interface KPI {
  id: string;
  projectId: string;
  code: string;
  name: string;
  description: string;
  scope: KpiScope;
  formula: string; // fórmula explicativa o expresión
  unit: string; // %, días, $, horas, etc.
  target: number; // meta
  warningThreshold: number; // límite para amarillo
  dangerThreshold: number; // límite para rojo
  direction: KpiDirection;
  periodicity: string;
  dataSource: string;
  responsible: string;
  currentValue: number;
  status: 'green' | 'yellow' | 'red';
  history: KpiHistoryPoint[];
  category: 'proyecto' | 'cambio';
  isAutoCalculated: boolean;
  autoFormulaKey?: string; // clave para recálculo automático
}

export interface ChangeImpactAction {
  addBudget?: number;
  addDaysToActivityId?: string;
  daysToAdd?: number;
  newEndDate?: string;
  addResourceId?: string;
  notes?: string;
}

export interface ChangeRequest {
  id: string;
  projectId: string;
  code: string;
  requester: string;
  requestDate: string;
  title: string;
  description: string;
  justification: string;
  type: ChangeType;
  priority: ChangePriority;
  risks: string;
  impactDescription: string;
  responsible: string;
  status: ChangeStatus;
  currentStage: number; // 1 a 10 etapas de gestión del cambio
  committedDate: string;
  actualDate?: string;
  estimatedCost: number;
  actualCost: number;
  estimatedDaysDelay: number;
  result?: string;
  evidence?: string;
  isApplied: boolean;
  impactAction?: ChangeImpactAction;
}

export interface AppState {
  currentRole: UserRole;
  currentProjectId: string;
  projects: Project[];
  stages: Stage[];
  activities: Activity[];
  subactivities: Subactivity[];
  precedences: Precedence[];
  resources: Resource[];
  milestones: Milestone[];
  kpis: KPI[];
  changeRequests: ChangeRequest[];
}
