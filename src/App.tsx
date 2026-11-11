import React, { useState, useEffect, useCallback } from 'react';
import {
  AppState,
  UserRole,
  Stage,
  Activity,
  Subactivity,
  Resource,
  Milestone,
  KPI,
  ChangeRequest,
  DependencyType,
  ChangeStatus
} from './types';
import { loadAppState, saveAppState, resetAppState, exportStateToJSON } from './utils/storage';
import { propagateSchedules, detectCycle, consolidateProjectSummary, consolidateActivityWithSubactivities, computeCriticalPath } from './utils/ganttEngine';
import { calculateActivityCosts } from './utils/costEngine';
import { evaluateAllKpis } from './utils/kpiEngine';
import { addWorkingDays } from './utils/dateUtils';

// Componentes
import { Header } from './components/Header';
import { ProjectOverview } from './components/ProjectOverview';
import { StagesActivitiesView } from './components/StagesActivitiesView';
import { GanttChart } from './components/GanttChart';
import { ResourcesView } from './components/ResourcesView';
import { MilestonesView } from './components/MilestonesView';
import { KpiManagementView } from './components/KpiManagementView';
import { ChangeManagementView } from './components/ChangeManagementView';
import { DashboardProject } from './components/DashboardProject';
import { DashboardChange } from './components/DashboardChange';
import { DemoModal } from './components/DemoModal';
import { ExcelModal } from './components/ExcelModal';
import { checkBackendHealth, fetchProjectFromBackend, saveProjectToBackend } from './services/api';

export const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => {
    const loaded = loadAppState();
    // Asegurar que las actividades tengan la ruta crítica calculada
    const { activitiesWithCPM } = computeCriticalPath(loaded.activities, loaded.precedences);
    return {
      ...loaded,
      activities: activitiesWithCPM
    };
  });
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [showDemoModal, setShowDemoModal] = useState<boolean>(false);
  const [showExcelModal, setShowExcelModal] = useState<boolean>(false);
  const [backendOnline, setBackendOnline] = useState<boolean>(false);
  const [databaseType, setDatabaseType] = useState<string>('PostgreSQL');
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  const showNotification = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // Verificar backend y sincronizar estado inicial desde PostgreSQL en Docker
  useEffect(() => {
    let isMounted = true;
    const verifyAndSyncBackend = async () => {
      const health = await checkBackendHealth();
      if (!isMounted) return;
      setBackendOnline(health.online);
      setDatabaseType(health.database);

      if (health.online) {
        const remoteData = await fetchProjectFromBackend();
        if (remoteData && isMounted) {
          const { activitiesWithCPM } = computeCriticalPath(remoteData.activities, remoteData.precedences);
          setState({
            ...remoteData,
            activities: activitiesWithCPM
          });
          showNotification(`Conectado a FastAPI + Base de datos ${health.database} en Docker`, 'success');
        }
      }
    };
    verifyAndSyncBackend();
    return () => {
      isMounted = false;
    };
  }, []);

  // Guardar en localStorage cuando cambie el estado
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  const currentProject = state.projects.find(p => p.id === state.currentProjectId) || state.projects[0];

  // Recalcular consolidación general y KPIs
  const runFullConsolidation = useCallback((
    newActivities: Activity[],
    newSubactivities: Subactivity[],
    newStages: Stage[],
    newMilestones: Milestone[],
    newResources: Resource[],
    newChanges: ChangeRequest[],
    customProject?: typeof currentProject
  ) => {
    const prj = customProject || currentProject;

    // 1. Calcular costos de actividades
    const calculatedActs = newActivities.map(act => {
      const costs = calculateActivityCosts(act, newResources);
      return {
        ...act,
        plannedCost: costs.plannedCost,
        actualCost: costs.actualCost
      };
    });

    // 2. Consolidar subactividades a actividades
    const consolidatedActs = calculatedActs.map(act =>
      consolidateActivityWithSubactivities(act, newSubactivities)
    );

    // 3. Calcular la Ruta Crítica (CPM) de las actividades
    const { activitiesWithCPM } = computeCriticalPath(consolidatedActs, state.precedences);

    // 4. Consolidar proyecto y etapas
    const { updatedProject } = consolidateProjectSummary(
      prj,
      newStages,
      activitiesWithCPM,
      newSubactivities
    );

    // 5. Evaluar los 20 KPIs
    const updatedKpis = evaluateAllKpis(
      state.kpis,
      updatedProject,
      activitiesWithCPM,
      newMilestones,
      newResources,
      newChanges
    );

    setState(prev => ({
      ...prev,
      projects: prev.projects.map(p => p.id === updatedProject.id ? updatedProject : p),
      stages: newStages,
      activities: activitiesWithCPM,
      subactivities: newSubactivities,
      milestones: newMilestones,
      resources: newResources,
      changeRequests: newChanges,
      kpis: updatedKpis
    }));
  }, [currentProject, state.kpis, state.precedences]);

  // Cambiar Rol (Admin vs Usuario)
  const handleRoleChange = (newRole: UserRole) => {
    setState(prev => ({ ...prev, currentRole: newRole }));
    showNotification(`Rol cambiado a: ${newRole === 'admin' ? 'Administrador' : 'Usuario de Proyecto'}`, 'info');
  };

  // Actualizar % de avance de actividad
  const handleUpdateActivityProgress = (activityId: string, newProgress: number) => {
    const updatedActivities = state.activities.map(act => {
      if (act.id === activityId) {
        let status = act.status;
        if (newProgress === 100) status = 'Completada';
        else if (newProgress > 0) status = 'En progreso';
        else status = 'No iniciada';
        return { ...act, progress: newProgress, status };
      }
      return act;
    });

    runFullConsolidation(
      updatedActivities,
      state.subactivities,
      state.stages,
      state.milestones,
      state.resources,
      state.changeRequests
    );
  };

  // Actualizar % de avance de subactividad
  const handleUpdateSubactivityProgress = (subactivityId: string, newProgress: number) => {
    const updatedSubs = state.subactivities.map(sub => {
      if (sub.id === subactivityId) {
        let status = sub.status;
        if (newProgress === 100) status = 'Completada';
        else if (newProgress > 0) status = 'En progreso';
        else status = 'No iniciada';
        return { ...sub, progress: newProgress, status };
      }
      return sub;
    });

    runFullConsolidation(
      state.activities,
      updatedSubs,
      state.stages,
      state.milestones,
      state.resources,
      state.changeRequests
    );
  };

  // Actualizar duración de actividad y propagar a sucesoras
  const handleUpdateActivityDuration = (activityId: string, newDuration: number) => {
    const act = state.activities.find(a => a.id === activityId);
    if (!act) return;

    const newEndDate = addWorkingDays(act.startDate, newDuration);
    const updatedInitial = state.activities.map(a =>
      a.id === activityId ? { ...a, duration: newDuration, endDate: newEndDate } : a
    );

    // Propagar fechas automáticamente a sucesoras
    const propagatedActs = propagateSchedules(updatedInitial, state.precedences);

    runFullConsolidation(
      propagatedActs,
      state.subactivities,
      state.stages,
      state.milestones,
      state.resources,
      state.changeRequests
    );

    showNotification(`Duración de [${act.code}] actualizada a ${newDuration} días. Cronograma propagado.`, 'success');
  };

  // Agregar Etapa
  const handleAddStage = (newStage: Omit<Stage, 'id'>) => {
    const stageId = `STG-0${state.stages.length + 1}`;
    const fullStage: Stage = { ...newStage, id: stageId };
    const newStages = [...state.stages, fullStage];
    setState(prev => ({ ...prev, stages: newStages }));
    showNotification(`Etapa ${fullStage.code} agregada con éxito.`, 'success');
  };

  // Agregar Actividad
  const handleAddActivity = (newAct: Omit<Activity, 'id'>) => {
    const actId = `ACT-${String(state.activities.length + 1).padStart(2, '0')}`;
    const endDate = addWorkingDays(newAct.startDate, newAct.duration);
    const fullAct: Activity = {
      ...newAct,
      id: actId,
      endDate
    };
    const newActivities = [...state.activities, fullAct];
    runFullConsolidation(
      newActivities,
      state.subactivities,
      state.stages,
      state.milestones,
      state.resources,
      state.changeRequests
    );
    showNotification(`Actividad ${fullAct.code} creada correctamente.`, 'success');
  };

  // Agregar Subactividad
  const handleAddSubactivity = (newSub: Omit<Subactivity, 'id'>) => {
    const subId = `SUB-${String(state.subactivities.length + 1).padStart(2, '0')}`;
    const endDate = addWorkingDays(newSub.startDate, newSub.duration);
    const fullSub: Subactivity = {
      ...newSub,
      id: subId,
      endDate
    };
    const newSubs = [...state.subactivities, fullSub];
    runFullConsolidation(
      state.activities,
      newSubs,
      state.stages,
      state.milestones,
      state.resources,
      state.changeRequests
    );
    showNotification(`Subactividad ${fullSub.code} agregada.`, 'success');
  };

  // Eliminar Actividad
  const handleDeleteActivity = (actId: string) => {
    const newActivities = state.activities.filter(a => a.id !== actId);
    const newSubs = state.subactivities.filter(s => s.activityId !== actId);
    const newPrecedences = state.precedences.filter(p => p.predecessorId !== actId && p.successorId !== actId);

    setState(prev => ({ ...prev, precedences: newPrecedences }));
    runFullConsolidation(
      newActivities,
      newSubs,
      state.stages,
      state.milestones,
      state.resources,
      state.changeRequests
    );
    showNotification('Actividad eliminada correctamente.', 'info');
  };

  // Eliminar Subactividad
  const handleDeleteSubactivity = (subId: string) => {
    const newSubs = state.subactivities.filter(s => s.id !== subId);
    runFullConsolidation(
      state.activities,
      newSubs,
      state.stages,
      state.milestones,
      state.resources,
      state.changeRequests
    );
    showNotification('Subactividad eliminada.', 'info');
  };

  // Asignar Recurso a Actividad
  const handleAssignResource = (
    activityId: string,
    resourceId: string,
    assignedHours: number,
    quantity: number
  ) => {
    const res = state.resources.find(r => r.id === resourceId);
    if (!res) return;

    const assignmentId = `ASG-${Date.now()}`;
    const plannedCost = res.type === 'Profesional'
      ? assignedHours * (res.hourlyRate || 0)
      : quantity * (res.unitCost || 0);

    const updatedActivities = state.activities.map(act => {
      if (act.id === activityId) {
        const assignments = act.assignments || [];
        return {
          ...act,
          assignments: [
            ...assignments,
            {
              id: assignmentId,
              resourceId,
              assignedHours: res.type === 'Profesional' ? assignedHours : undefined,
              quantity: res.type !== 'Profesional' ? quantity : undefined,
              plannedCost,
              actualCost: 0
            }
          ]
        };
      }
      return act;
    });

    runFullConsolidation(
      updatedActivities,
      state.subactivities,
      state.stages,
      state.milestones,
      state.resources,
      state.changeRequests
    );

    showNotification(`Recurso ${res.name} asignado a la actividad.`, 'success');
  };

  // Desvincular Recurso de Actividad (Observación del profesor)
  const handleRemoveResourceAssignment = (activityId: string, assignmentId: string) => {
    const updatedActivities = state.activities.map(act => {
      if (act.id === activityId) {
        return {
          ...act,
          assignments: (act.assignments || []).filter(a => a.id !== assignmentId)
        };
      }
      return act;
    });

    runFullConsolidation(
      updatedActivities,
      state.subactivities,
      state.stages,
      state.milestones,
      state.resources,
      state.changeRequests
    );

    showNotification('Recurso desvinculado de la actividad.', 'info');
  };

  // Agregar Dependencia con Detección de Ciclos
  const handleAddPrecedence = (
    predecessorId: string,
    successorId: string,
    type: DependencyType,
    lag: number
  ): boolean => {
    // 1. Detectar ciclos
    const isCycle = detectCycle(state.precedences, { predecessorId, successorId });
    if (isCycle) {
      return false;
    }

    const newPrec = {
      id: `PREC-${Date.now()}`,
      projectId: currentProject.id,
      predecessorId,
      successorId,
      type,
      lag
    };

    const newPrecedences = [...state.precedences, newPrec];
    // Propagar
    const propagatedActs = propagateSchedules(state.activities, newPrecedences);

    setState(prev => ({ ...prev, precedences: newPrecedences }));
    runFullConsolidation(
      propagatedActs,
      state.subactivities,
      state.stages,
      state.milestones,
      state.resources,
      state.changeRequests
    );

    showNotification(`Dependencia vinculada (${type}) y cronograma recalculado.`, 'success');
    return true;
  };

  // Eliminar Dependencia
  const handleRemovePrecedence = (precId: string) => {
    const newPrecedences = state.precedences.filter(p => p.id !== precId);
    setState(prev => ({ ...prev, precedences: newPrecedences }));
    
    // Recalcular ruta crítica
    const { activitiesWithCPM } = computeCriticalPath(state.activities, newPrecedences);
    
    runFullConsolidation(
      activitiesWithCPM,
      state.subactivities,
      state.stages,
      state.milestones,
      state.resources,
      state.changeRequests
    );

    showNotification('Dependencia eliminada.', 'info');
  };

  // Agregar Recurso
  const handleAddResource = (newRes: Omit<Resource, 'id'>) => {
    const resId = `RES-${String(state.resources.length + 1).padStart(2, '0')}`;
    const fullRes: Resource = { ...newRes, id: resId };
    const newResources = [...state.resources, fullRes];
    setState(prev => ({ ...prev, resources: newResources }));
    showNotification(`Recurso ${fullRes.name} creado con éxito.`, 'success');
  };

  // Actualizar Estado de Hito
  const handleUpdateMilestoneStatus = (id: string, newStatus: 'Pendiente' | 'Cumplido' | 'Atrasado', actualDate?: string) => {
    const updatedMilestones = state.milestones.map(m =>
      m.id === id ? { ...m, status: newStatus, actualDate } : m
    );
    runFullConsolidation(
      state.activities,
      state.subactivities,
      state.stages,
      updatedMilestones,
      state.resources,
      state.changeRequests
    );
    showNotification('Estado del hito actualizado.', 'success');
  };

  // Agregar Hito
  const handleAddMilestone = (newMls: Omit<Milestone, 'id'>) => {
    const mlsId = `MLS-${String(state.milestones.length + 1).padStart(2, '0')}`;
    const fullMls: Milestone = { ...newMls, id: mlsId };
    const newMilestones = [...state.milestones, fullMls];
    setState(prev => ({ ...prev, milestones: newMilestones }));
    showNotification(`Hito ${fullMls.code} agregado.`, 'success');
  };

  // Actualizar KPI
  const handleUpdateKpi = (updatedKpi: KPI) => {
    const newKpis = state.kpis.map(k => k.id === updatedKpi.id ? updatedKpi : k);
    setState(prev => ({ ...prev, kpis: newKpis }));
    showNotification(`KPI ${updatedKpi.code} actualizado.`, 'success');
  };

  // Agregar KPI
  const handleAddKpi = (newKpi: Omit<KPI, 'id'>) => {
    const kpiId = `KPI-CUSTOM-${Date.now()}`;
    const fullKpi: KPI = { ...newKpi, id: kpiId };
    setState(prev => ({ ...prev, kpis: [...prev.kpis, fullKpi] }));
    showNotification(`Nuevo indicador ${fullKpi.code} creado.`, 'success');
  };

  // Agregar Solicitud de Cambio
  const handleAddChangeRequest = (newReq: Omit<ChangeRequest, 'id'>) => {
    const reqId = `CR-${String(state.changeRequests.length + 1).padStart(3, '0')}`;
    const fullReq: ChangeRequest = { ...newReq, id: reqId };
    const newChanges = [...state.changeRequests, fullReq];
    runFullConsolidation(
      state.activities,
      state.subactivities,
      state.stages,
      state.milestones,
      state.resources,
      newChanges
    );
    showNotification(`Solicitud de cambio ${fullReq.code} registrada.`, 'success');
  };

  // Cambiar estado de solicitud de cambio
  const handleUpdateChangeStatus = (changeId: string, newStatus: ChangeStatus, newStage: number) => {
    const newChanges = state.changeRequests.map(c =>
      c.id === changeId ? { ...c, status: newStatus, currentStage: newStage } : c
    );
    runFullConsolidation(
      state.activities,
      state.subactivities,
      state.stages,
      state.milestones,
      state.resources,
      newChanges
    );
    showNotification(`Solicitud de cambio actualizada a: ${newStatus}.`, 'success');
  };

  // Aprobar e Impactar Solicitud de Cambio al Proyecto (Trazabilidad y Línea Base)
  const handleApproveAndApplyChange = (changeId: string) => {
    const req = state.changeRequests.find(c => c.id === changeId);
    if (!req) return;

    let updatedBudget = currentProject.budget;
    let updatedActivities = [...state.activities];

    if (req.impactAction?.addBudget) {
      updatedBudget += req.impactAction.addBudget;
    }

    if (req.impactAction?.addDaysToActivityId && req.impactAction?.daysToAdd) {
      const act = updatedActivities.find(a => a.id === req.impactAction!.addDaysToActivityId);
      if (act) {
        const newDur = act.duration + req.impactAction.daysToAdd;
        const newEnd = addWorkingDays(act.startDate, newDur);
        updatedActivities = updatedActivities.map(a =>
          a.id === act.id ? { ...a, duration: newDur, endDate: newEnd } : a
        );
        updatedActivities = propagateSchedules(updatedActivities, state.precedences);
      }
    }

    const updatedProject = {
      ...currentProject,
      budget: updatedBudget
    };

    const updatedChanges = state.changeRequests.map(c =>
      c.id === changeId ? { ...c, status: 'Aprobado' as ChangeStatus, currentStage: 7, isApplied: true } : c
    );

    runFullConsolidation(
      updatedActivities,
      state.subactivities,
      state.stages,
      state.milestones,
      state.resources,
      updatedChanges,
      updatedProject
    );

    showNotification(`¡Cambio ${req.code} Aprobado e Impactado! Presupuesto y cronograma actualizados.`, 'success');
  };

  // Acciones de Demostración de Rúbrica
  const handleDemoDuration = () => {
    handleUpdateActivityDuration('ACT-01', 10);
    setActiveTab('gantt');
    showNotification('Demostración 1: Duración de ACT-01 modificada. Observa el recálculo y la Ruta Crítica en el Gantt.', 'success');
  };

  const handleDemoResources = () => {
    handleAssignResource('ACT-08', 'RES-04', 60, 1);
    setActiveTab('resources');
    showNotification('Demostración 2: Horas extras asignadas. Observa la Alerta de Sobreasignación Semanal y actividades vinculadas.', 'info');
  };

  const handleDemoApproveChange = () => {
    const cr3 = state.changeRequests.find(c => c.id === 'CR-003');
    if (cr3) {
      cr3.impactAction = { addBudget: 1600000, daysToAdd: 0 };
      handleApproveAndApplyChange('CR-003');
    }
    setActiveTab('changes');
    showNotification('Demostración 3: Solicitud CR-003 aprobada e impactada en el Tablero de Gestión del Cambio.', 'success');
  };

  const handleResetData = () => {
    const initial = resetAppState();
    const { activitiesWithCPM } = computeCriticalPath(initial.activities, initial.precedences);
    setState({
      ...initial,
      activities: activitiesWithCPM
    });
    showNotification('Datos restablecidos al caso de prueba inicial de la rúbrica.', 'info');
  };

  const handleImportSuccess = (importedState: AppState, message: string) => {
    const { activitiesWithCPM } = computeCriticalPath(importedState.activities, importedState.precedences);
    const prj = importedState.projects[0] || state.projects[0];
    runFullConsolidation(
      activitiesWithCPM,
      importedState.subactivities,
      importedState.stages,
      importedState.milestones,
      importedState.resources,
      importedState.changeRequests,
      prj
    );
    showNotification(message, 'success');
    setShowExcelModal(false);
  };

  const handleManualSaveToBackend = async () => {
    if (!backendOnline) {
      showNotification('Backend no disponible. Los cambios se guardan en el almacenamiento local.', 'info');
      return;
    }
    const ok = await saveProjectToBackend(state);
    if (ok) {
      showNotification('¡Proyecto sincronizado exitosamente en la base de datos PostgreSQL!', 'success');
    } else {
      showNotification('No se pudo guardar en la base de datos.', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Notificación flotante */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce">
          <div
            className={`px-4 py-3 rounded-2xl shadow-xl text-white text-xs font-bold flex items-center space-x-2 ${
              notification.type === 'success'
                ? 'bg-emerald-600'
                : notification.type === 'error'
                ? 'bg-rose-600'
                : 'bg-blue-600'
            }`}
          >
            <span>{notification.message}</span>
          </div>
        </div>
      )}

      {/* Cabecera Principal */}
      <Header
        currentRole={state.currentRole}
        onRoleChange={handleRoleChange}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        project={currentProject}
        onOpenDemo={() => setShowDemoModal(true)}
        onExport={() => exportStateToJSON(state)}
        onReset={handleResetData}
        onOpenExcelModal={() => setShowExcelModal(true)}
        backendOnline={backendOnline}
        databaseType={databaseType}
      />

      {/* Contenido Principal según Pestaña */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'overview' && (
          <ProjectOverview
            project={currentProject}
            stages={state.stages}
            activities={state.activities}
            milestones={state.milestones}
            kpis={state.kpis}
            changeRequests={state.changeRequests}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'stages' && (
          <StagesActivitiesView
            stages={state.stages}
            activities={state.activities}
            subactivities={state.subactivities}
            resources={state.resources}
            precedences={state.precedences}
            currentRole={state.currentRole}
            onUpdateActivityProgress={handleUpdateActivityProgress}
            onUpdateSubactivityProgress={handleUpdateSubactivityProgress}
            onUpdateActivityDuration={handleUpdateActivityDuration}
            onAddStage={handleAddStage}
            onAddActivity={handleAddActivity}
            onAddSubactivity={handleAddSubactivity}
            onDeleteActivity={handleDeleteActivity}
            onDeleteSubactivity={handleDeleteSubactivity}
            onAssignResource={handleAssignResource}
            onRemoveResourceAssignment={handleRemoveResourceAssignment}
            onAddPrecedence={handleAddPrecedence}
            onRemovePrecedence={handleRemovePrecedence}
          />
        )}

        {activeTab === 'gantt' && (
          <GanttChart
            stages={state.stages}
            activities={state.activities}
            subactivities={state.subactivities}
            milestones={state.milestones}
            precedences={state.precedences}
            onUpdateActivityProgress={handleUpdateActivityProgress}
            onUpdateActivityDuration={handleUpdateActivityDuration}
          />
        )}

        {activeTab === 'resources' && (
          <ResourcesView
            resources={state.resources}
            activities={state.activities}
            subactivities={state.subactivities}
            currentRole={state.currentRole}
            onAddResource={handleAddResource}
            onAssignResource={handleAssignResource}
          />
        )}

        {activeTab === 'milestones' && (
          <MilestonesView
            milestones={state.milestones}
            activities={state.activities}
            kpis={state.kpis}
            changeRequests={state.changeRequests}
            currentRole={state.currentRole}
            onUpdateMilestoneStatus={handleUpdateMilestoneStatus}
            onAddMilestone={handleAddMilestone}
          />
        )}

        {activeTab === 'changes' && (
          <ChangeManagementView
            changeRequests={state.changeRequests}
            milestones={state.milestones}
            kpis={state.kpis}
            project={currentProject}
            currentRole={state.currentRole}
            onApproveAndApplyChange={handleApproveAndApplyChange}
            onUpdateChangeStatus={handleUpdateChangeStatus}
            onAddChangeRequest={handleAddChangeRequest}
          />
        )}

        {activeTab === 'dash-project' && (
          <DashboardProject
            project={currentProject}
            stages={state.stages}
            activities={state.activities}
            milestones={state.milestones}
            resources={state.resources}
            kpis={state.kpis}
          />
        )}

        {activeTab === 'kpis' && (
          <KpiManagementView
            kpis={state.kpis}
            currentRole={state.currentRole}
            onUpdateKpi={handleUpdateKpi}
            onAddKpi={handleAddKpi}
          />
        )}
      </main>

      {/* Modal de Demostración para la Rúbrica */}
      <DemoModal
        isOpen={showDemoModal}
        onClose={() => setShowDemoModal(false)}
        onRunDemoDuration={handleDemoDuration}
        onRunDemoResources={handleDemoResources}
        onRunDemoApproveChange={handleDemoApproveChange}
        onReset={handleResetData}
      />

      {/* Modal de Importación / Exportación Excel y CSV */}
      <ExcelModal
        isOpen={showExcelModal}
        onClose={() => setShowExcelModal(false)}
        backendOnline={backendOnline}
        databaseType={databaseType}
        onImportSuccess={handleImportSuccess}
        onManualSaveToBackend={handleManualSaveToBackend}
      />
    </div>
  );
};

export default App;
