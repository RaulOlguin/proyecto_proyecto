import { Activity, Subactivity, Stage, Precedence, Project } from '../types';
import { addWorkingDays, applyLag, parseISODate, getWorkingDaysCount, formatISODate } from './dateUtils';

// Detección de ciclos (dependencias circulares) usando DFS
export function detectCycle(
  precedences: Precedence[],
  newPrecedence?: { predecessorId: string; successorId: string }
): boolean {
  const adj = new Map<string, string[]>();

  // Armar grafo de adyacencia
  for (const p of precedences) {
    if (!adj.has(p.predecessorId)) adj.set(p.predecessorId, []);
    adj.get(p.predecessorId)!.push(p.successorId);
  }

  // Agregar la nueva dependencia propuesta si viene
  if (newPrecedence) {
    if (newPrecedence.predecessorId === newPrecedence.successorId) return true; // auto-bucle
    if (!adj.has(newPrecedence.predecessorId)) adj.set(newPrecedence.predecessorId, []);
    adj.get(newPrecedence.predecessorId)!.push(newPrecedence.successorId);
  }

  const visited = new Set<string>();
  const inStack = new Set<string>();

  function dfs(node: string): boolean {
    visited.add(node);
    inStack.add(node);

    const neighbors = adj.get(node) || [];
    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        if (dfs(neighbor)) return true;
      } else if (inStack.has(neighbor)) {
        return true; // Se detectó un ciclo
      }
    }

    inStack.delete(node);
    return false;
  }

  for (const node of adj.keys()) {
    if (!visited.has(node)) {
      if (dfs(node)) return true;
    }
  }

  return false;
}

// Recalcula la fecha de inicio y término de una actividad basado en su predecesora y tipo de relación
export function calculateDependentDates(
  predStartDate: string,
  predEndDate: string,
  succDuration: number,
  depType: 'FS' | 'SS' | 'FF' | 'SF',
  lag: number
): { startDate: string; endDate: string } {
  let succStartDate = '';
  let succEndDate = '';

  switch (depType) {
    case 'FS': {
      // Fin a Inicio: Sucesora inicia después de finalizar la predecesora (+ 1 día hábil + lag)
      const baseDate = applyLag(predEndDate, 1 + lag);
      succStartDate = baseDate;
      succEndDate = addWorkingDays(succStartDate, succDuration);
      break;
    }
    case 'SS': {
      // Inicio a Inicio: Sucesora inicia después de iniciar la predecesora (+ lag)
      const baseDate = applyLag(predStartDate, lag);
      succStartDate = baseDate;
      succEndDate = addWorkingDays(succStartDate, succDuration);
      break;
    }
    case 'FF': {
      // Fin a Fin: Sucesora finaliza después de finalizar la predecesora (+ lag)
      const targetEndDate = applyLag(predEndDate, lag);
      // Calculamos inicio retrocediendo duración días hábiles
      const endD = parseISODate(targetEndDate);
      const startD = new Date(endD);
      let days = succDuration - 1;
      while (days > 0) {
        startD.setDate(startD.getDate() - 1);
        if (startD.getDay() !== 0 && startD.getDay() !== 6) {
          days--;
        }
      }
      succStartDate = formatISODate(startD);
      succEndDate = targetEndDate;
      break;
    }
    case 'SF': {
      // Inicio a Fin: Sucesora finaliza después de iniciarse la predecesora (+ lag)
      const targetEndDate = applyLag(predStartDate, lag);
      const endD = parseISODate(targetEndDate);
      const startD = new Date(endD);
      let days = succDuration - 1;
      while (days > 0) {
        startD.setDate(startD.getDate() - 1);
        if (startD.getDay() !== 0 && startD.getDay() !== 6) {
          days--;
        }
      }
      succStartDate = formatISODate(startD);
      succEndDate = targetEndDate;
      break;
    }
  }

  return { startDate: succStartDate, endDate: succEndDate };
}

// Algoritmo de Método de Ruta Crítica (CPM - Critical Path Method)
export function computeCriticalPath(
  activities: Activity[],
  precedences: Precedence[]
): {
  activitiesWithCPM: Activity[];
  criticalActivityIds: Set<string>;
  criticalPrecedenceIds: Set<string>;
  criticalPathDuration: number;
} {
  if (activities.length === 0) {
    return {
      activitiesWithCPM: activities,
      criticalActivityIds: new Set(),
      criticalPrecedenceIds: new Set(),
      criticalPathDuration: 0
    };
  }

  const actMap = new Map<string, Activity>(activities.map(a => [a.id, { ...a }]));

  // Grafos de adyacencia hacia adelante (sucesores) y hacia atrás (predecesores)
  const forwardAdj = new Map<string, { targetId: string; type: string; lag: number; precId: string }[]>();
  const backwardAdj = new Map<string, { sourceId: string; type: string; lag: number; precId: string }[]>();

  for (const p of precedences) {
    if (!forwardAdj.has(p.predecessorId)) forwardAdj.set(p.predecessorId, []);
    forwardAdj.get(p.predecessorId)!.push({ targetId: p.successorId, type: p.type, lag: p.lag, precId: p.id });

    if (!backwardAdj.has(p.successorId)) backwardAdj.set(p.successorId, []);
    backwardAdj.get(p.successorId)!.push({ sourceId: p.predecessorId, type: p.type, lag: p.lag, precId: p.id });
  }

  // 1. Encontrar la fecha de término más tardía del proyecto
  let maxProjectEndDate = activities[0].endDate;
  activities.forEach(a => {
    if (parseISODate(a.endDate) > parseISODate(maxProjectEndDate)) {
      maxProjectEndDate = a.endDate;
    }
  });

  // 2. Backward Pass (Pase hacia atrás) para calcular Late Finish (LF) y Late Start (LS)
  // Inicializamos todas las actividades con LF = maxProjectEndDate si no tienen sucesoras
  const lateFinishMap = new Map<string, string>();
  const lateStartMap = new Map<string, string>();

  // Orden inverso por fecha de fin
  const sortedByEndDateDesc = [...activities].sort((a, b) =>
    parseISODate(b.endDate).getTime() - parseISODate(a.endDate).getTime()
  );

  for (const act of sortedByEndDateDesc) {
    const successors = forwardAdj.get(act.id) || [];

    if (successors.length === 0) {
      // Actividad terminal: su fin tardío es el fin del proyecto
      lateFinishMap.set(act.id, maxProjectEndDate);
    } else {
      // Mínimo de los inicios tardíos de sus sucesoras ajustados por dependencia
      let minSuccLS = maxProjectEndDate;
      for (const succ of successors) {
        const succLS = lateStartMap.get(succ.targetId);
        if (succLS) {
          // Si es FS, el fin de la predecesora debe ser antes del inicio de la sucesora
          const adjustedLF = applyLag(succLS, -(1 + succ.lag));
          if (parseISODate(adjustedLF) < parseISODate(minSuccLS)) {
            minSuccLS = adjustedLF;
          }
        }
      }
      lateFinishMap.set(act.id, minSuccLS);
    }

    // Calcular Late Start: LF - duración días hábiles
    const lfDate = lateFinishMap.get(act.id) || act.endDate;
    const lf = parseISODate(lfDate);
    const ls = new Date(lf);
    let rem = act.duration - 1;
    while (rem > 0) {
      ls.setDate(ls.getDate() - 1);
      if (ls.getDay() !== 0 && ls.getDay() !== 6) {
        rem--;
      }
    }
    lateStartMap.set(act.id, formatISODate(ls));
  }

  // 3. Calcular Holgura Total (Slack / Float)
  // Slack = Diferencia en días hábiles entre Early Start (startDate) y Late Start (lateStart)
  const criticalActivityIds = new Set<string>();
  const activitiesWithCPM: Activity[] = [];

  let minSlackObserved = 999;
  const slacksMap = new Map<string, number>();

  for (const act of activities) {
    const lsStr = lateStartMap.get(act.id) || act.startDate;
    const esStr = act.startDate;

    // Calcular holgura en días hábiles
    const slackDays = getWorkingDaysCount(esStr, lsStr) - 1;
    const normalizedSlack = Math.max(0, slackDays);
    slacksMap.set(act.id, normalizedSlack);

    if (normalizedSlack < minSlackObserved) {
      minSlackObserved = normalizedSlack;
    }
  }

  // Las actividades críticas son las que tienen holgura 0 (o la mínima posible)
  for (const act of activities) {
    const slack = slacksMap.get(act.id) || 0;
    const isCritical = slack <= 0 || slack === minSlackObserved;

    if (isCritical) {
      criticalActivityIds.add(act.id);
    }

    activitiesWithCPM.push({
      ...act,
      isCritical,
      slack,
      earlyStart: act.startDate,
      earlyFinish: act.endDate,
      lateStart: lateStartMap.get(act.id),
      lateFinish: lateFinishMap.get(act.id)
    });
  }

  // 4. Identificar dependencias críticas (aristas que conectan dos actividades críticas)
  const criticalPrecedenceIds = new Set<string>();
  for (const p of precedences) {
    if (criticalActivityIds.has(p.predecessorId) && criticalActivityIds.has(p.successorId)) {
      criticalPrecedenceIds.add(p.id);
    }
  }

  // Duración total de la ruta crítica
  let minStart = activities[0].startDate;
  let maxEnd = activities[0].endDate;
  activities.forEach(a => {
    if (parseISODate(a.startDate) < parseISODate(minStart)) minStart = a.startDate;
    if (parseISODate(a.endDate) > parseISODate(maxEnd)) maxEnd = a.endDate;
  });
  const criticalPathDuration = getWorkingDaysCount(minStart, maxEnd);

  return {
    activitiesWithCPM,
    criticalActivityIds,
    criticalPrecedenceIds,
    criticalPathDuration
  };
}

// Motor de propagación hacia sucesoras
export function propagateSchedules(
  activities: Activity[],
  precedences: Precedence[]
): Activity[] {
  // Clonamos actividades
  const actMap = new Map<string, Activity>(activities.map(a => [a.id, { ...a }]));
  const adj = new Map<string, { succId: string; type: 'FS' | 'SS' | 'FF' | 'SF'; lag: number }[]>();

  for (const p of precedences) {
    if (!adj.has(p.predecessorId)) adj.set(p.predecessorId, []);
    adj.get(p.predecessorId)!.push({ succId: p.successorId, type: p.type, lag: p.lag });
  }

  // Orden topológico o propagación BFS con cola
  const queue: string[] = Array.from(actMap.keys());
  const maxIterations = activities.length * 3;
  let iterations = 0;

  while (queue.length > 0 && iterations < maxIterations) {
    iterations++;
    const currentId = queue.shift()!;
    const currentAct = actMap.get(currentId);
    if (!currentAct) continue;

    const successors = adj.get(currentId) || [];
    for (const edge of successors) {
      const succAct = actMap.get(edge.succId);
      if (!succAct) continue;

      const { startDate: newStart, endDate: newEnd } = calculateDependentDates(
        currentAct.startDate,
        currentAct.endDate,
        succAct.duration,
        edge.type,
        edge.lag
      );

      // Si la fecha calculada es mayor o cambió significativamente, actualizar
      if (newStart !== succAct.startDate || newEnd !== succAct.endDate) {
        if (parseISODate(newStart) > parseISODate(succAct.startDate) || edge.type === 'FF' || edge.type === 'SF') {
          succAct.startDate = newStart;
          succAct.endDate = newEnd;
          if (!queue.includes(edge.succId)) {
            queue.push(edge.succId);
          }
        }
      }
    }
  }

  // Calcular ruta crítica de inmediato sobre las fechas actualizadas
  const updatedActs = Array.from(actMap.values());
  const { activitiesWithCPM } = computeCriticalPath(updatedActs, precedences);

  return activitiesWithCPM;
}

// Consolidación de subactividades a actividades
export function consolidateActivityWithSubactivities(
  activity: Activity,
  subactivities: Subactivity[]
): Activity {
  const subs = subactivities.filter(s => s.activityId === activity.id);
  if (subs.length === 0) return activity;

  // Fechas: inicio más temprano y término más tardío
  let minStart = subs[0].startDate;
  let maxEnd = subs[0].endDate;
  let totalWeightedProgress = 0;
  let totalDuration = 0;

  for (const s of subs) {
    if (parseISODate(s.startDate) < parseISODate(minStart)) minStart = s.startDate;
    if (parseISODate(s.endDate) > parseISODate(maxEnd)) maxEnd = s.endDate;
    totalWeightedProgress += (s.progress * s.duration);
    totalDuration += s.duration;
  }

  const calculatedProgress = totalDuration > 0
    ? Math.round(totalWeightedProgress / totalDuration)
    : Math.round(subs.reduce((acc, s) => acc + s.progress, 0) / subs.length);

  const duration = getWorkingDaysCount(minStart, maxEnd);

  // Estatus
  let status = activity.status;
  if (calculatedProgress === 100) status = 'Completada';
  else if (calculatedProgress > 0) status = 'En progreso';
  else status = 'No iniciada';

  return {
    ...activity,
    startDate: minStart,
    endDate: maxEnd,
    duration,
    progress: calculatedProgress,
    status
  };
}

// Consolidación general del proyecto y etapas
export function consolidateProjectSummary(
  project: Project,
  stages: Stage[],
  activities: Activity[],
  subactivities: Subactivity[]
): {
  updatedProject: Project;
  stageProgress: Record<string, number>;
  stageCosts: Record<string, { planned: number; actual: number }>;
} {
  const stageProgress: Record<string, number> = {};
  const stageCosts: Record<string, { planned: number; actual: number }> = {};

  let totalProjectWeightedProgress = 0;
  let totalProjectDuration = 0;
  let minProjectStart = project.startDate;
  let maxProjectEnd = project.endDate;

  stages.forEach(st => {
    const stActs = activities.filter(a => a.stageId === st.id);
    if (stActs.length === 0) {
      stageProgress[st.id] = 0;
      stageCosts[st.id] = { planned: 0, actual: 0 };
      return;
    }

    let stDuration = 0;
    let stWeightedProg = 0;
    let stPlannedCost = 0;
    let stActualCost = 0;

    stActs.forEach(a => {
      stDuration += a.duration;
      stWeightedProg += a.progress * a.duration;
      stPlannedCost += a.plannedCost || 0;
      stActualCost += a.actualCost || 0;

      if (parseISODate(a.startDate) < parseISODate(minProjectStart)) minProjectStart = a.startDate;
      if (parseISODate(a.endDate) > parseISODate(maxProjectEnd)) maxProjectEnd = a.endDate;
    });

    stageProgress[st.id] = stDuration > 0 ? Math.round(stWeightedProg / stDuration) : 0;
    stageCosts[st.id] = { planned: stPlannedCost, actual: stActualCost };

    totalProjectWeightedProgress += stWeightedProg;
    totalProjectDuration += stDuration;
  });

  const overallProgress = totalProjectDuration > 0
    ? Math.round(totalProjectWeightedProgress / totalProjectDuration)
    : 0;

  const updatedProject: Project = {
    ...project,
    startDate: minProjectStart,
    endDate: maxProjectEnd,
    progress: overallProgress,
    status: overallProgress === 100 ? 'Terminado' : overallProgress > 0 ? 'En ejecución' : project.status
  };

  return { updatedProject, stageProgress, stageCosts };
}
