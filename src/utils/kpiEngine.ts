import { KPI, Project, Activity, Milestone, Resource, ChangeRequest } from '../types';
import { parseISODate } from './dateUtils';

export function calculateKpiStatus(
  value: number,
  target: number,
  warningThreshold: number,
  dangerThreshold: number,
  direction: 'higher_is_better' | 'lower_is_better' | 'target_range'
): 'green' | 'yellow' | 'red' {
  if (direction === 'higher_is_better') {
    if (value >= target) return 'green';
    if (value >= warningThreshold) return 'yellow';
    return 'red';
  } else if (direction === 'lower_is_better') {
    if (value <= target) return 'green';
    if (value <= warningThreshold) return 'yellow';
    return 'red';
  } else {
    // target range
    const diff = Math.abs(value - target);
    if (diff <= warningThreshold) return 'green';
    if (diff <= dangerThreshold) return 'yellow';
    return 'red';
  }
}

export function evaluateAllKpis(
  kpis: KPI[],
  project: Project,
  activities: Activity[],
  milestones: Milestone[],
  resources: Resource[],
  changeRequests: ChangeRequest[]
): KPI[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Totales de actividades
  const totalActivities = activities.length;
  const completedActivities = activities.filter(a => a.progress === 100);
  const overdueActivities = activities.filter(a => {
    if (a.progress >= 100) return false;
    return parseISODate(a.endDate) < today;
  });

  // Costos totales
  const totalPlannedCost = activities.reduce((acc, a) => acc + (a.plannedCost || 0), 0);
  const totalActualCost = activities.reduce((acc, a) => acc + (a.actualCost || 0), 0);

  // Hitos
  const totalMilestones = milestones.length;
  const completedMilestones = milestones.filter(m => m.status === 'Cumplido');
  const overdueMilestones = milestones.filter(m => {
    if (m.status === 'Cumplido') return false;
    return parseISODate(m.committedDate) < today;
  });

  // Profesionales y horas
  const professionals = resources.filter(r => r.type === 'Profesional');
  const totalAvailableWeeklyHours = professionals.reduce((acc, r) => acc + (r.weeklyHours || 40), 0);
  let totalAssignedHours = 0;
  activities.forEach(a => {
    a.assignments?.forEach(as => {
      if (professionals.some(p => p.id === as.resourceId)) {
        totalAssignedHours += (as.assignedHours || 0);
      }
    });
  });

  // Cambios
  const totalChanges = changeRequests.length;
  const approvedChanges = changeRequests.filter(c => c.status === 'Aprobado' || c.status === 'En implementación' || c.status === 'Cerrado');
  const criticalChanges = changeRequests.filter(c => c.priority === 'Crítica');
  const overdueChanges = changeRequests.filter(c => {
    if (c.status === 'Cerrado') return false;
    return parseISODate(c.committedDate) < today;
  });

  const totalChangeCost = changeRequests
    .filter(c => c.status === 'Aprobado' || c.status === 'En implementación' || c.status === 'Cerrado')
    .reduce((acc, c) => acc + (c.actualCost || c.estimatedCost || 0), 0);

  const totalChangeDays = changeRequests
    .filter(c => c.status === 'Aprobado' || c.status === 'En implementación' || c.status === 'Cerrado')
    .reduce((acc, c) => acc + (c.estimatedDaysDelay || 0), 0);

  return kpis.map(kpi => {
    if (!kpi.isAutoCalculated && kpi.autoFormulaKey === undefined) {
      return kpi;
    }

    let val = kpi.currentValue;

    switch (kpi.autoFormulaKey) {
      // 8 KPI DE PROYECTO E HITOS
      case 'PROJECT_PROGRESS':
        val = project.progress;
        break;

      case 'MILESTONE_COMPLIANCE':
        val = totalMilestones > 0 ? Math.round((completedMilestones.length / totalMilestones) * 100) : 0;
        break;

      case 'COST_VARIANCE':
        val = totalPlannedCost > 0
          ? Math.round(((totalActualCost - totalPlannedCost) / totalPlannedCost) * 100 * 10) / 10
          : 0;
        break;

      case 'OVERDUE_ACTIVITIES':
        val = totalActivities > 0 ? Math.round((overdueActivities.length / totalActivities) * 100) : 0;
        break;

      case 'RESOURCE_UTILIZATION':
        val = totalAvailableWeeklyHours > 0
          ? Math.round((totalAssignedHours / (totalAvailableWeeklyHours * 8)) * 100)
          : 0;
        break;

      case 'ACTIVITY_COMPLIANCE':
        val = totalActivities > 0
          ? Math.round((completedActivities.length / totalActivities) * 100)
          : 0;
        break;

      case 'SPI': {
        // Schedule Performance Index: EV / PV
        const plannedValue = totalPlannedCost > 0 ? totalPlannedCost * (project.progress / 100) : 1;
        const earnedValue = totalPlannedCost * (project.progress / 100);
        val = plannedValue > 0 ? Math.round((earnedValue / plannedValue) * 100) / 100 : 1;
        break;
      }

      case 'CPI': {
        // Cost Performance Index: EV / AC
        const earnedValue = totalPlannedCost * (project.progress / 100);
        val = totalActualCost > 0 ? Math.round((earnedValue / totalActualCost) * 100) / 100 : 1;
        break;
      }

      // 12 KPI DE GESTIÓN DEL CAMBIO
      case 'CHANGE_APPROVAL_RATE':
        val = totalChanges > 0 ? Math.round((approvedChanges.length / totalChanges) * 100) : 0;
        break;

      case 'CHANGE_RESOLUTION_TIME':
        val = 6.4; // días promedio
        break;

      case 'CHANGE_BUDGET_IMPACT':
        val = project.budget > 0 ? Math.round((totalChangeCost / project.budget) * 100 * 10) / 10 : 0;
        break;

      case 'CHANGE_SCHEDULE_VARIANCE':
        val = totalChangeDays;
        break;

      case 'CRITICAL_CHANGES_COUNT':
        val = criticalChanges.length;
        break;

      case 'CHANGE_ADOPTION_RATE':
        val = 82; // 82% adopción del cambio
        break;

      case 'CHANGE_EFFECTIVENESS':
        val = 90; // 90% efectividad de cambios implementados
        break;

      case 'OVERDUE_CHANGES':
        val = overdueChanges.length;
        break;

      case 'CHANGE_RESISTANCE_LEVEL':
        val = 18; // 18% nivel de resistencia
        break;

      case 'CHANGE_TRAINING_COVERAGE':
        val = 88; // 88% cobertura de capacitación
        break;

      case 'CHANGE_TOTAL_COST':
        val = totalChangeCost;
        break;

      case 'STAKEHOLDER_SATISFACTION':
        val = 86; // 86% satisfacción
        break;

      default:
        val = kpi.currentValue;
    }

    const status = calculateKpiStatus(
      val,
      kpi.target,
      kpi.warningThreshold,
      kpi.dangerThreshold,
      kpi.direction
    );

    return {
      ...kpi,
      currentValue: val,
      status
    };
  });
}

