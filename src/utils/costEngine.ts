import { Resource, Activity, Subactivity } from '../types';

export interface ResourceAllocationAlert {
  resourceId: string;
  resourceName: string;
  maxWeeklyHours: number;
  assignedWeeklyHours: number;
  percentage: number;
  isOverallocated: boolean;
}

// Calcula el costo de una asignación específica
export function calculateAssignmentCost(
  resource: Resource,
  assignedHours?: number,
  quantity?: number
): number {
  if (resource.type === 'Profesional') {
    const hours = assignedHours ?? 0;
    const rate = resource.hourlyRate ?? 0;
    return hours * rate;
  } else if (resource.type === 'TipoProfesional') {
    const count = quantity ?? 1;
    const rate = resource.unitCost ?? (resource.hourlyRate ?? 0);
    return count * rate;
  } else {
    // Licencia, Material, Equipamiento, Otro
    const count = quantity ?? 1;
    const unitPrice = resource.unitCost ?? 0;
    return count * unitPrice;
  }
}

// Calcula los costos de una actividad sumando sus asignaciones
export function calculateActivityCosts(
  activity: Activity,
  resources: Resource[]
): { plannedCost: number; actualCost: number } {
  let planned = 0;
  let actual = 0;

  const resMap = new Map(resources.map(r => [r.id, r]));

  for (const assign of activity.assignments) {
    const res = resMap.get(assign.resourceId);
    if (!res) continue;

    const baseCost = calculateAssignmentCost(res, assign.assignedHours, assign.quantity);
    planned += assign.plannedCost > 0 ? assign.plannedCost : baseCost;
    // Si ya tiene un costo real registrado o proporcional al avance
    actual += assign.actualCost > 0 ? assign.actualCost : Math.round(planned * (activity.progress / 100));
  }

  return { plannedCost: planned, actualCost: actual };
}

// Analiza la disponibilidad semanal de profesionales y detecta sobreasignación
export function checkProfessionalOverAllocation(
  resources: Resource[],
  activities: Activity[],
  subactivities: Subactivity[]
): ResourceAllocationAlert[] {
  const professionals = resources.filter(r => r.type === 'Profesional');
  const alerts: ResourceAllocationAlert[] = [];

  for (const prof of professionals) {
    const weeklyMax = prof.weeklyHours || 40;
    let totalAssignedHours = 0;

    // Sumar horas asignadas en actividades activas / planificadas
    activities.forEach(act => {
      const assign = act.assignments?.find(a => a.resourceId === prof.id);
      if (assign && assign.assignedHours) {
        // Distribuido en la duración de la actividad en semanas
        const weeks = Math.max(1, Math.ceil(act.duration / 5));
        totalAssignedHours += (assign.assignedHours / weeks);
      }
    });

    // Sumar en subactividades si aplica
    subactivities.forEach(sub => {
      const assign = sub.assignments?.find(a => a.resourceId === prof.id);
      if (assign && assign.assignedHours) {
        const weeks = Math.max(1, Math.ceil(sub.duration / 5));
        totalAssignedHours += (assign.assignedHours / weeks);
      }
    });

    const roundedHours = Math.round(totalAssignedHours * 10) / 10;
    const percentage = weeklyMax > 0 ? Math.round((roundedHours / weeklyMax) * 100) : 0;
    const isOverallocated = roundedHours > weeklyMax;

    alerts.push({
      resourceId: prof.id,
      resourceName: prof.name,
      maxWeeklyHours: weeklyMax,
      assignedWeeklyHours: roundedHours,
      percentage,
      isOverallocated
    });
  }

  return alerts;
}

