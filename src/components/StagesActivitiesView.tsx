import React, { useState } from 'react';
import {
  Stage,
  Activity,
  Subactivity,
  Resource,
  Precedence,
  UserRole,
  DependencyType
} from '../types';
import { formatDisplayDate } from '../utils/dateUtils';
import {
  Layers,
  Plus,
  Trash2,
  ChevronDown,
  ChevronRight,
  UserPlus,
  Link2,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Clock,
  Percent,
  DollarSign,
  Zap,
  ArrowRight,
  Briefcase,
  AlertTriangle,
  X,
  ShieldAlert
} from 'lucide-react';

interface StagesActivitiesViewProps {
  stages: Stage[];
  activities: Activity[];
  subactivities: Subactivity[];
  resources: Resource[];
  precedences: Precedence[];
  currentRole: UserRole;
  onUpdateActivityProgress: (activityId: string, newProgress: number) => void;
  onUpdateSubactivityProgress: (subactivityId: string, newProgress: number) => void;
  onUpdateActivityDuration: (activityId: string, newDuration: number) => void;
  onAddStage: (stage: Omit<Stage, 'id'>) => void;
  onAddActivity: (activity: Omit<Activity, 'id'>) => void;
  onAddSubactivity: (subactivity: Omit<Subactivity, 'id'>) => void;
  onDeleteActivity: (activityId: string) => void;
  onDeleteSubactivity: (subactivityId: string) => void;
  onAssignResource: (activityId: string, resourceId: string, assignedHours: number, quantity: number) => void;
  onRemoveResourceAssignment: (activityId: string, assignmentId: string) => void;
  onAddPrecedence: (predecessorId: string, successorId: string, type: DependencyType, lag: number) => boolean;
  onRemovePrecedence: (precedenceId: string) => void;
}

export const StagesActivitiesView: React.FC<StagesActivitiesViewProps> = ({
  stages,
  activities,
  subactivities,
  resources,
  precedences,
  currentRole,
  onUpdateActivityProgress,
  onUpdateSubactivityProgress,
  onUpdateActivityDuration,
  onAddStage,
  onAddActivity,
  onAddSubactivity,
  onDeleteActivity,
  onDeleteSubactivity,
  onAssignResource,
  onRemoveResourceAssignment,
  onAddPrecedence,
  onRemovePrecedence
}) => {
  const [expandedStages, setExpandedStages] = useState<Record<string, boolean>>({
    'STG-01': true,
    'STG-02': true,
    'STG-03': true,
    'STG-04': true
  });
  const [expandedActivities, setExpandedActivities] = useState<Record<string, boolean>>({
    'ACT-01': true,
    'ACT-04': true,
    'ACT-07': true
  });

  // Modales
  const [showAddStageModal, setShowAddStageModal] = useState(false);
  const [showAddActivityModal, setShowAddActivityModal] = useState(false);
  const [selectedStageId, setSelectedStageId] = useState<string>('');
  const [showAddSubactivityModal, setShowAddSubactivityModal] = useState(false);
  const [selectedActivityId, setSelectedActivityId] = useState<string>('');

  // Asignar recurso modal
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignTargetActivityId, setAssignTargetActivityId] = useState<string>('');
  const [selectedResourceId, setSelectedResourceId] = useState<string>('');
  const [assignHours, setAssignHours] = useState<number>(20);
  const [assignQuantity, setAssignQuantity] = useState<number>(1);

  // Precedencias modal
  const [showPrecedenceModal, setShowPrecedenceModal] = useState(false);
  const [predId, setPredId] = useState<string>('');
  const [succId, setSuccId] = useState<string>('');
  const [depType, setDepType] = useState<DependencyType>('FS');
  const [lagDays, setLagDays] = useState<number>(0);
  const [precedenceError, setPrecedenceError] = useState<string | null>(null);

  // Form states
  const [newStageName, setNewStageName] = useState('');
  const [newStageCode, setNewStageCode] = useState('');
  const [newStageDesc, setNewStageDesc] = useState('');

  const [newActName, setNewActName] = useState('');
  const [newActCode, setNewActCode] = useState('');
  const [newActDesc, setNewActDesc] = useState('');
  const [newActResp, setNewActResp] = useState(resources[0]?.name || '');
  const [newActDuration, setNewActDuration] = useState(5);
  const [newActStart, setNewActStart] = useState('2026-11-15');

  const [newSubName, setNewSubName] = useState('');
  const [newSubCode, setNewSubCode] = useState('');
  const [newSubDesc, setNewSubDesc] = useState('');
  const [newSubResp, setNewSubResp] = useState(resources[0]?.name || '');
  const [newSubDuration, setNewSubDuration] = useState(3);
  const [newSubStart, setNewSubStart] = useState('2026-11-15');

  const toggleStage = (stgId: string) => {
    setExpandedStages(prev => ({ ...prev, [stgId]: !prev[stgId] }));
  };

  const toggleActivity = (actId: string) => {
    setExpandedActivities(prev => ({ ...prev, [actId]: !prev[actId] }));
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(val);
  };

  const handleCreateStage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStageName || !newStageCode) return;
    onAddStage({
      projectId: stages[0]?.projectId || 'PRJ-2026-001',
      code: newStageCode,
      name: newStageName,
      description: newStageDesc,
      order: stages.length + 1
    });
    setNewStageName('');
    setNewStageCode('');
    setNewStageDesc('');
    setShowAddStageModal(false);
  };

  const handleCreateActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newActName || !newActCode || !selectedStageId) return;
    onAddActivity({
      projectId: stages[0]?.projectId || 'PRJ-2026-001',
      stageId: selectedStageId,
      code: newActCode,
      name: newActName,
      description: newActDesc,
      responsible: newActResp,
      startDate: newActStart,
      endDate: newActStart,
      duration: newActDuration,
      progress: 0,
      status: 'No iniciada',
      order: activities.filter(a => a.stageId === selectedStageId).length + 1,
      assignments: [],
      plannedCost: 0,
      actualCost: 0
    });
    setNewActName('');
    setNewActCode('');
    setNewActDesc('');
    setShowAddActivityModal(false);
  };

  const handleCreateSubactivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubName || !newSubCode || !selectedActivityId) return;
    const parentAct = activities.find(a => a.id === selectedActivityId);
    if (!parentAct) return;

    onAddSubactivity({
      projectId: parentAct.projectId,
      stageId: parentAct.stageId,
      activityId: selectedActivityId,
      code: newSubCode,
      name: newSubName,
      description: newSubDesc,
      responsible: newSubResp,
      startDate: newSubStart,
      endDate: newSubStart,
      duration: newSubDuration,
      progress: 0,
      status: 'No iniciada',
      order: subactivities.filter(s => s.activityId === selectedActivityId).length + 1,
      assignments: []
    });
    setNewSubName('');
    setNewSubCode('');
    setNewSubDesc('');
    setShowAddSubactivityModal(false);
  };

  const handleAssignResource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignTargetActivityId || !selectedResourceId) return;
    onAssignResource(assignTargetActivityId, selectedResourceId, assignHours, assignQuantity);
    setShowAssignModal(false);
  };

  const handleAddPrecedenceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!predId || !succId) return;
    setPrecedenceError(null);
    const success = onAddPrecedence(predId, succId, depType, lagDays);
    if (!success) {
      setPrecedenceError('No se puede crear la dependencia: Se detectó una dependencia circular prohibida.');
    } else {
      setShowPrecedenceModal(false);
    }
  };

  // Abrir modal de precedencia directamente para una actividad
  const openPrecedenceForActivity = (actId: string, asPredecessor = true) => {
    if (asPredecessor) {
      setPredId(actId);
      const nextAct = activities.find(a => a.id !== actId);
      setSuccId(nextAct ? nextAct.id : '');
    } else {
      setSuccId(actId);
      const prevAct = activities.find(a => a.id !== actId);
      setPredId(prevAct ? prevAct.id : '');
    }
    setDepType('FS');
    setLagDays(0);
    setPrecedenceError(null);
    setShowPrecedenceModal(true);
  };

  return (
    <div className="space-y-6">
      {/* Encabezado explicativo y botones de acción */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-2 bg-blue-100 text-blue-700 rounded-lg">
              <Layers className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Estructura Jerárquica del Proyecto</h2>
              <p className="text-xs text-slate-500">
                Organización de <strong>Etapas → Actividades → Subactividades</strong>, definición de <strong>Relaciones (FS/SS/FF/SF)</strong>, vinculación de <strong>Recursos con Tarifas</strong> y cálculo de <strong>Ruta Crítica</strong>.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              setPredId(activities[0]?.id || '');
              setSuccId(activities[1]?.id || '');
              setShowPrecedenceModal(true);
            }}
            className="inline-flex items-center space-x-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 transition"
          >
            <Link2 className="w-4 h-4 text-indigo-600" />
            <span>+ Nueva Relación de Precedencia</span>
          </button>

          {currentRole === 'admin' && (
            <button
              onClick={() => setShowAddStageModal(true)}
              className="inline-flex items-center space-x-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Nueva Etapa</span>
            </button>
          )}
        </div>
      </div>

      {/* Listado jerárquico */}
      <div className="space-y-4">
        {stages.map((stage) => {
          const isStageOpen = !!expandedStages[stage.id];
          const stageActivities = activities.filter(a => a.stageId === stage.id);
          const stageTotalDuration = stageActivities.reduce((acc, a) => acc + a.duration, 0);
          const stageWeightedProgress = stageTotalDuration > 0
            ? Math.round(stageActivities.reduce((acc, a) => acc + (a.progress * a.duration), 0) / stageTotalDuration)
            : 0;

          return (
            <div key={stage.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              {/* Cabecera de Etapa */}
              <div
                onClick={() => toggleStage(stage.id)}
                className="p-4 sm:p-5 bg-gradient-to-r from-slate-50 to-white hover:bg-slate-100/60 cursor-pointer flex items-center justify-between border-b border-slate-200 transition"
              >
                <div className="flex items-center space-x-3">
                  <button className="text-slate-400 hover:text-slate-600">
                    {isStageOpen ? <ChevronDown className="w-5 h-5 text-blue-600" /> : <ChevronRight className="w-5 h-5" />}
                  </button>
                  <span className="px-2.5 py-1 text-xs font-bold uppercase rounded-md bg-blue-100 text-blue-800">
                    {stage.code}
                  </span>
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900">{stage.name}</h3>
                    <p className="text-xs text-slate-500 hidden sm:block">{stage.description}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  {/* Resumen de avance de etapa */}
                  <div className="text-right">
                    <div className="text-xs font-bold text-slate-800">{stageWeightedProgress}% avance</div>
                    <div className="text-[11px] text-slate-400">{stageActivities.length} actividades</div>
                  </div>
                  <div className="w-20 bg-slate-200 h-2.5 rounded-full overflow-hidden hidden sm:block">
                    <div
                      className={`h-full ${stageWeightedProgress === 100 ? 'bg-emerald-500' : 'bg-blue-600'}`}
                      style={{ width: `${stageWeightedProgress}%` }}
                    ></div>
                  </div>

                  {currentRole === 'admin' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedStageId(stage.id);
                        setShowAddActivityModal(true);
                      }}
                      className="p-1.5 text-xs font-medium text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition"
                      title="Agregar actividad a esta etapa"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Contenedor de Actividades */}
              {isStageOpen && (
                <div className="divide-y divide-slate-100">
                  {stageActivities.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-400">
                      No hay actividades registradas en esta etapa.
                    </div>
                  ) : (
                    stageActivities.map((act) => {
                      const isActOpen = !!expandedActivities[act.id];
                      const actSubactivities = subactivities.filter(s => s.activityId === act.id);
                      const hasSubactivities = actSubactivities.length > 0;

                      // Predecesoras y Sucesoras de esta actividad
                      const actPredecessors = precedences.filter(p => p.successorId === act.id);
                      const actSuccessors = precedences.filter(p => p.predecessorId === act.id);

                      return (
                        <div key={act.id} className="p-4 sm:p-5 hover:bg-slate-50/50 transition">
                          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                            {/* Información de Actividad */}
                            <div className="space-y-2 max-w-2xl flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                {hasSubactivities ? (
                                  <button
                                    onClick={() => toggleActivity(act.id)}
                                    className="text-slate-400 hover:text-slate-600"
                                  >
                                    {isActOpen ? <ChevronDown className="w-4 h-4 text-indigo-600" /> : <ChevronRight className="w-4 h-4" />}
                                  </button>
                                ) : (
                                  <span className="w-4"></span>
                                )}
                                <span className="px-2 py-0.5 text-xs font-bold rounded bg-slate-100 text-slate-700">
                                  {act.code}
                                </span>
                                <h4 className="text-sm font-bold text-slate-900">{act.name}</h4>
                                
                                <span
                                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                    act.progress === 100
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : act.progress > 0
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-slate-100 text-slate-600'
                                  }`}
                                >
                                  {act.status}
                                </span>

                                {/* Indicador de Ruta Crítica */}
                                {act.isCritical && (
                                  <span className="inline-flex items-center space-x-1 px-2 py-0.5 text-[10px] font-black uppercase rounded-full bg-rose-100 text-rose-800 border border-rose-300 animate-pulse">
                                    <Zap className="w-3 h-3 text-rose-600 fill-rose-600" />
                                    <span>Ruta Crítica (Holgura: 0d)</span>
                                  </span>
                                )}
                              </div>

                              <p className="text-xs text-slate-500 pl-6">{act.description}</p>

                              {/* Metadatos: Responsable, Fechas, Duración, Costo */}
                              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 pl-6 pt-1">
                                <span>Resp: <strong className="text-slate-700">{act.responsible}</strong></span>
                                <span>•</span>
                                <span className="flex items-center space-x-1">
                                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                  <span>{formatDisplayDate(act.startDate)} al {formatDisplayDate(act.endDate)}</span>
                                </span>
                                <span>•</span>
                                <span className="flex items-center space-x-1">
                                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                                  <span><strong>{act.duration}</strong> días hábiles</span>
                                </span>
                                <span>•</span>
                                <span className="flex items-center space-x-1">
                                  <DollarSign className="w-3.5 h-3.5 text-slate-400" />
                                  <span>Costo: <strong className="text-indigo-700 font-bold">{formatCurrency(act.actualCost || act.plannedCost || 0)}</strong></span>
                                </span>
                              </div>

                              {/* SECCIÓN 1: RELACIONES ENTRE ACTIVIDADES (PREDECESORAS Y SUCESORAS) */}
                              <div className="mt-3 ml-6 p-3 bg-indigo-50/50 rounded-xl border border-indigo-100 space-y-2">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center space-x-1.5 text-xs font-bold text-indigo-900">
                                    <Link2 className="w-3.5 h-3.5 text-indigo-600" />
                                    <span>Relaciones y Dependencias de esta Actividad:</span>
                                  </div>
                                  {currentRole === 'admin' && (
                                    <div className="flex items-center space-x-2">
                                      <button
                                        onClick={() => openPrecedenceForActivity(act.id, false)}
                                        className="text-[11px] font-bold text-indigo-700 hover:text-indigo-900 underline"
                                        title="Agregar predecesora de la cual depende esta actividad"
                                      >
                                        + Depende de...
                                      </button>
                                      <span>|</span>
                                      <button
                                        onClick={() => openPrecedenceForActivity(act.id, true)}
                                        className="text-[11px] font-bold text-indigo-700 hover:text-indigo-900 underline"
                                        title="Agregar sucesora a la que habilita esta actividad"
                                      >
                                        + Habilita a...
                                      </button>
                                    </div>
                                  )}
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                                  {/* Predecesoras */}
                                  <div className="bg-white/80 p-2 rounded-lg border border-indigo-100/60">
                                    <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                                      Predecesoras (Debe iniciar/terminar antes):
                                    </span>
                                    {actPredecessors.length > 0 ? (
                                      <div className="space-y-1">
                                        {actPredecessors.map((p) => {
                                          const predAct = activities.find(a => a.id === p.predecessorId);
                                          return (
                                            <div
                                              key={p.id}
                                              className="flex items-center justify-between bg-indigo-50 px-2 py-1 rounded text-[11px] text-indigo-800"
                                            >
                                              <span className="font-semibold">
                                                [{predAct?.code || p.predecessorId}] {predAct?.name || 'Actividad'}
                                                <span className="text-[10px] ml-1 bg-white px-1 py-0.5 rounded border border-indigo-200">
                                                  {p.type}{p.lag !== 0 ? ` ${p.lag > 0 ? '+' : ''}${p.lag}d` : ''}
                                                </span>
                                              </span>
                                              {currentRole === 'admin' && (
                                                <button
                                                  onClick={() => onRemovePrecedence(p.id)}
                                                  className="text-slate-400 hover:text-rose-600 ml-1.5"
                                                  title="Eliminar relación"
                                                >
                                                  <X className="w-3 h-3" />
                                                </button>
                                              )}
                                            </div>
                                          );
                                        })}
                                      </div>
                                    ) : (
                                      <span className="text-[11px] text-slate-400 italic">No tiene predecesoras (inicio libre)</span>
                                    )}
                                  </div>

                                  {/* Sucesoras */}
                                  <div className="bg-white/80 p-2 rounded-lg border border-indigo-100/60">
                                    <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                                      Sucesoras (Se ejecutan posteriormente):
                                    </span>
                                    {actSuccessors.length > 0 ? (
                                      <div className="space-y-1">
                                        {actSuccessors.map((p) => {
                                          const succAct = activities.find(a => a.id === p.successorId);
                                          return (
                                            <div
                                              key={p.id}
                                              className="flex items-center justify-between bg-emerald-50 px-2 py-1 rounded text-[11px] text-emerald-800"
                                            >
                                              <span className="font-semibold">
                                                [{succAct?.code || p.successorId}] {succAct?.name || 'Actividad'}
                                                <span className="text-[10px] ml-1 bg-white px-1 py-0.5 rounded border border-emerald-200">
                                                  {p.type}{p.lag !== 0 ? ` ${p.lag > 0 ? '+' : ''}${p.lag}d` : ''}
                                                </span>
                                              </span>
                                              {currentRole === 'admin' && (
                                                <button
                                                  onClick={() => onRemovePrecedence(p.id)}
                                                  className="text-slate-400 hover:text-rose-600 ml-1.5"
                                                  title="Eliminar relación"
                                                >
                                                  <X className="w-3 h-3" />
                                                </button>
                                              )}
                                            </div>
                                          );
                                        })}
                                      </div>
                                    ) : (
                                      <span className="text-[11px] text-slate-400 italic">No tiene sucesoras (hito de cierre o libre)</span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              {/* SECCIÓN 2: RECURSOS VINCULADOS A LA ACTIVIDAD */}
                              <div className="mt-2 ml-6 p-3 bg-emerald-50/50 rounded-xl border border-emerald-100 space-y-2">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center space-x-1.5 text-xs font-bold text-emerald-900">
                                    <Briefcase className="w-3.5 h-3.5 text-emerald-600" />
                                    <span>Recursos Vinculados a esta Actividad ({act.assignments?.length || 0}):</span>
                                  </div>
                                  {currentRole === 'admin' && (
                                    <button
                                      onClick={() => {
                                        setAssignTargetActivityId(act.id);
                                        setSelectedResourceId(resources[0]?.id || '');
                                        setShowAssignModal(true);
                                      }}
                                      className="text-[11px] font-bold text-emerald-700 hover:text-emerald-900 underline flex items-center space-x-1"
                                    >
                                      <UserPlus className="w-3 h-3" />
                                      <span>+ Vincular Recurso</span>
                                    </button>
                                  )}
                                </div>

                                {act.assignments && act.assignments.length > 0 ? (
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                                    {act.assignments.map((asg) => {
                                      const res = resources.find(r => r.id === asg.resourceId);
                                      const isProf = res?.type === 'Profesional';
                                      return (
                                        <div
                                          key={asg.id}
                                          className="flex items-center justify-between bg-white p-2 rounded-lg border border-emerald-200 shadow-xs"
                                        >
                                          <div>
                                            <div className="font-bold text-slate-800 flex items-center space-x-1.5">
                                              <span className="px-1.5 py-0.2 text-[9px] font-semibold bg-emerald-100 text-emerald-800 rounded">
                                                {res?.type}
                                              </span>
                                              <span>{res?.name}</span>
                                            </div>
                                            <div className="text-[11px] text-slate-500 mt-0.5">
                                              {isProf ? (
                                                <>
                                                  <strong>{asg.assignedHours} hrs</strong> asignadas a {formatCurrency(res?.hourlyRate || 0)}/h
                                                </>
                                              ) : (
                                                <>
                                                  <strong>{asg.quantity || 1} {res?.unit || 'un'}</strong> a {formatCurrency(res?.unitCost || 0)} c/u
                                                </>
                                              )}
                                              <span className="text-emerald-700 font-bold ml-1">
                                                (Subtotal: {formatCurrency(asg.plannedCost)})
                                              </span>
                                            </div>
                                          </div>

                                          {currentRole === 'admin' && (
                                            <button
                                              onClick={() => onRemoveResourceAssignment(act.id, asg.id)}
                                              className="text-slate-300 hover:text-rose-600 p-1 rounded"
                                              title="Desvincular recurso"
                                            >
                                              <X className="w-3.5 h-3.5" />
                                            </button>
                                          )}
                                        </div>
                                      );
                                    })}
                                  </div>
                                ) : (
                                  <div className="text-[11px] text-slate-400 italic">
                                    No hay recursos vinculados a esta actividad. Usa el botón "+ Vincular Recurso" para asociar profesionales o materiales.
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Control interactivo de % de Avance y Duración */}
                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pl-6 lg:pl-0 flex-shrink-0">
                              {/* Modificar duración (si admin) */}
                              {currentRole === 'admin' && !hasSubactivities && (
                                <div className="flex items-center space-x-1.5 bg-slate-50 border border-slate-200 p-1.5 rounded-lg text-xs">
                                  <span className="text-slate-500 font-medium">Duración:</span>
                                  <input
                                    type="number"
                                    min="1"
                                    max="60"
                                    value={act.duration}
                                    onChange={(e) => onUpdateActivityDuration(act.id, parseInt(e.target.value, 10) || 1)}
                                    className="w-12 text-center font-bold bg-white border border-slate-300 rounded px-1 py-0.5 text-slate-800 focus:outline-blue-500"
                                  />
                                  <span className="text-slate-400 text-[10px]">días</span>
                                </div>
                              )}

                              {/* Barra y Control Deslizante de Avance */}
                              <div className="w-full sm:w-48 space-y-1">
                                <div className="flex justify-between items-center text-xs font-semibold">
                                  <span className="text-slate-600 flex items-center space-x-1">
                                    <Percent className="w-3 h-3 text-slate-400" />
                                    <span>Avance</span>
                                  </span>
                                  <span className={act.progress === 100 ? 'text-emerald-600 font-bold' : 'text-blue-600 font-bold'}>
                                    {act.progress}%
                                  </span>
                                </div>

                                {hasSubactivities ? (
                                  <div className="text-[10px] text-slate-400 italic">
                                    Consolidado automáticamente desde {actSubactivities.length} subactividades
                                  </div>
                                ) : (
                                  <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    step="5"
                                    value={act.progress}
                                    onChange={(e) => onUpdateActivityProgress(act.id, parseInt(e.target.value, 10))}
                                    className="w-full accent-blue-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
                                    title="Desliza para actualizar el avance porcentual"
                                  />
                                )}
                              </div>

                              {/* Acciones de actividad */}
                              <div className="flex items-center space-x-1">
                                {currentRole === 'admin' && (
                                  <>
                                    <button
                                      onClick={() => {
                                        setSelectedActivityId(act.id);
                                        setShowAddSubactivityModal(true);
                                      }}
                                      className="p-1.5 text-xs text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                                      title="Agregar subactividad"
                                    >
                                      <Plus className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => {
                                        if (window.confirm(`¿Eliminar la actividad ${act.name}?`)) {
                                          onDeleteActivity(act.id);
                                        }
                                      }}
                                      className="p-1.5 text-xs text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                                      title="Eliminar actividad"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Lista anidada de subactividades */}
                          {hasSubactivities && isActOpen && (
                            <div className="mt-4 ml-6 pl-4 border-l-2 border-indigo-100 space-y-3">
                              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                                Subactividades ({actSubactivities.length})
                              </div>
                              {actSubactivities.map((sub) => (
                                <div
                                  key={sub.id}
                                  className="bg-slate-50/80 p-3 rounded-xl border border-slate-200/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                                >
                                  <div className="space-y-0.5">
                                    <div className="flex items-center space-x-2">
                                      <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-indigo-100 text-indigo-800">
                                        {sub.code}
                                      </span>
                                      <span className="text-xs font-bold text-slate-800">{sub.name}</span>
                                      <span
                                        className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full ${
                                          sub.progress === 100
                                            ? 'bg-emerald-100 text-emerald-800'
                                            : sub.progress > 0
                                            ? 'bg-amber-100 text-amber-800'
                                            : 'bg-slate-200 text-slate-600'
                                        }`}
                                      >
                                        {sub.status}
                                      </span>
                                    </div>
                                    <div className="text-[11px] text-slate-500 flex items-center space-x-3">
                                      <span>Resp: {sub.responsible}</span>
                                      <span>•</span>
                                      <span>{sub.duration} días hábiles</span>
                                      <span>•</span>
                                      <span>{formatDisplayDate(sub.startDate)} al {formatDisplayDate(sub.endDate)}</span>
                                    </div>
                                  </div>

                                  <div className="flex items-center space-x-3">
                                    <div className="w-32 space-y-0.5">
                                      <div className="flex justify-between text-[11px] font-semibold">
                                        <span className="text-slate-500">Avance</span>
                                        <span className={sub.progress === 100 ? 'text-emerald-600' : 'text-blue-600'}>
                                          {sub.progress}%
                                        </span>
                                      </div>
                                      <input
                                        type="range"
                                        min="0"
                                        max="100"
                                        step="5"
                                        value={sub.progress}
                                        onChange={(e) => onUpdateSubactivityProgress(sub.id, parseInt(e.target.value, 10))}
                                        className="w-full accent-indigo-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
                                      />
                                    </div>

                                    {currentRole === 'admin' && (
                                      <button
                                        onClick={() => {
                                          if (window.confirm(`¿Eliminar la subactividad ${sub.name}?`)) {
                                            onDeleteSubactivity(sub.id);
                                          }
                                        }}
                                        className="text-slate-400 hover:text-rose-600 p-1"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Modal: Crear Nueva Etapa */}
      {showAddStageModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center space-x-2">
              <Layers className="w-5 h-5 text-blue-600" />
              <span>Registrar Nueva Etapa del Proyecto</span>
            </h3>
            <form onSubmit={handleCreateStage} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Código de Etapa</label>
                <input
                  type="text"
                  required
                  placeholder="ej: ET-05"
                  value={newStageCode}
                  onChange={(e) => setNewStageCode(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Nombre de la Etapa</label>
                <input
                  type="text"
                  required
                  placeholder="ej: Auditoría y Cierre Financiero"
                  value={newStageName}
                  onChange={(e) => setNewStageName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Descripción</label>
                <textarea
                  rows={2}
                  placeholder="Objetivo y alcance de la etapa..."
                  value={newStageDesc}
                  onChange={(e) => setNewStageDesc(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddStageModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm"
                >
                  Guardar Etapa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Crear Nueva Actividad */}
      {showAddActivityModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center space-x-2">
              <Plus className="w-5 h-5 text-blue-600" />
              <span>Registrar Nueva Actividad</span>
            </h3>
            <form onSubmit={handleCreateActivity} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Código</label>
                  <input
                    type="text"
                    required
                    placeholder="ej: 1.4"
                    value={newActCode}
                    onChange={(e) => setNewActCode(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Responsable</label>
                  <input
                    type="text"
                    required
                    value={newActResp}
                    onChange={(e) => setNewActResp(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Nombre</label>
                <input
                  type="text"
                  required
                  placeholder="Nombre descriptivo de la actividad..."
                  value={newActName}
                  onChange={(e) => setNewActName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Fecha de Inicio</label>
                  <input
                    type="date"
                    required
                    value={newActStart}
                    onChange={(e) => setNewActStart(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Duración (Días Hábiles)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newActDuration}
                    onChange={(e) => setNewActDuration(parseInt(e.target.value, 10) || 1)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Descripción</label>
                <textarea
                  rows={2}
                  placeholder="Detalle de entregable y alcance..."
                  value={newActDesc}
                  onChange={(e) => setNewActDesc(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddActivityModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm"
                >
                  Crear Actividad
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Crear Nueva Subactividad */}
      {showAddSubactivityModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center space-x-2">
              <Plus className="w-5 h-5 text-indigo-600" />
              <span>Registrar Subactividad (Nivel 3)</span>
            </h3>
            <form onSubmit={handleCreateSubactivity} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Código</label>
                  <input
                    type="text"
                    required
                    placeholder="ej: 1.1.3"
                    value={newSubCode}
                    onChange={(e) => setNewSubCode(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Responsable</label>
                  <input
                    type="text"
                    required
                    value={newSubResp}
                    onChange={(e) => setNewSubResp(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Nombre</label>
                <input
                  type="text"
                  required
                  placeholder="Detalle de la tarea específica..."
                  value={newSubName}
                  onChange={(e) => setNewSubName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Fecha de Inicio</label>
                  <input
                    type="date"
                    required
                    value={newSubStart}
                    onChange={(e) => setNewSubStart(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Duración (Días Hábiles)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newSubDuration}
                    onChange={(e) => setNewSubDuration(parseInt(e.target.value, 10) || 1)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Descripción</label>
                <textarea
                  rows={2}
                  value={newSubDesc}
                  onChange={(e) => setNewSubDesc(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddSubactivityModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm"
                >
                  Crear Subactividad
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Asignar Recurso a Actividad */}
      {showAssignModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-1 flex items-center space-x-2">
              <UserPlus className="w-5 h-5 text-emerald-600" />
              <span>Vincular Recurso a la Actividad</span>
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Actividad seleccionada: <strong>{activities.find(a => a.id === assignTargetActivityId)?.code} - {activities.find(a => a.id === assignTargetActivityId)?.name}</strong>
            </p>

            <form onSubmit={handleAssignResource} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Seleccionar Recurso</label>
                <select
                  value={selectedResourceId}
                  onChange={(e) => setSelectedResourceId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  {resources.map((res) => (
                    <option key={res.id} value={res.id}>
                      [{res.type}] {res.name} {res.hourlyRate ? `— $${res.hourlyRate.toLocaleString()}/h` : `— $${(res.unitCost || 0).toLocaleString()}`}
                    </option>
                  ))}
                </select>
              </div>

              {/* Si es profesional, pedir horas */}
              {resources.find(r => r.id === selectedResourceId)?.type === 'Profesional' ? (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Horas Asignadas</label>
                  <input
                    type="number"
                    min="1"
                    max="160"
                    value={assignHours}
                    onChange={(e) => setAssignHours(parseInt(e.target.value, 10) || 1)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    Costo calculado: <strong>{formatCurrency(assignHours * (resources.find(r => r.id === selectedResourceId)?.hourlyRate || 0))}</strong>
                  </p>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Cantidad de Unidades / Meses</label>
                  <input
                    type="number"
                    min="1"
                    value={assignQuantity}
                    onChange={(e) => setAssignQuantity(parseInt(e.target.value, 10) || 1)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    Costo calculado: <strong>{formatCurrency(assignQuantity * (resources.find(r => r.id === selectedResourceId)?.unitCost || 0))}</strong>
                  </p>
                </div>
              )}

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAssignModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm"
                >
                  Confirmar Vinculación
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Administrador de Dependencias Precedentes */}
      {showPrecedenceModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-2 flex items-center space-x-2">
              <Link2 className="w-5 h-5 text-indigo-600" />
              <span>Vincular Relación entre Actividades</span>
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Configura dependencias <strong>FS, SS, FF o SF</strong> con desfase (lag en días). El motor recalcula automáticamente las sucesoras y bloquea ciclos prohibidos.
            </p>

            {precedenceError && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                <span>{precedenceError}</span>
              </div>
            )}

            <form onSubmit={handleAddPrecedenceSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Actividad Predecesora (Se ejecuta primero / base)
                </label>
                <select
                  required
                  value={predId}
                  onChange={(e) => setPredId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  <option value="">-- Seleccionar Predecesora --</option>
                  {activities.map((act) => (
                    <option key={act.id} value={act.id}>
                      [{act.code}] {act.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Actividad Sucesora (Depende de la predecesora)
                </label>
                <select
                  required
                  value={succId}
                  onChange={(e) => setSuccId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  <option value="">-- Seleccionar Sucesora --</option>
                  {activities.map((act) => (
                    <option key={act.id} value={act.id} disabled={act.id === predId}>
                      [{act.code}] {act.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Tipo de Relación</label>
                  <select
                    value={depType}
                    onChange={(e) => setDepType(e.target.value as DependencyType)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  >
                    <option value="FS">FS (Fin a Inicio - Clásica)</option>
                    <option value="SS">SS (Inicio a Inicio)</option>
                    <option value="FF">FF (Fin a Fin)</option>
                    <option value="SF">SF (Inicio a Fin)</option>
                  </select>
                  <p className="text-[10px] text-slate-400 mt-1">
                    {depType === 'FS' && 'Sucesora inicia tras terminar predecesora.'}
                    {depType === 'SS' && 'Sucesora inicia tras iniciar predecesora.'}
                    {depType === 'FF' && 'Sucesora termina tras terminar predecesora.'}
                    {depType === 'SF' && 'Sucesora termina tras iniciar predecesora.'}
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Desfase (Lag en días)</label>
                  <input
                    type="number"
                    value={lagDays}
                    onChange={(e) => setLagDays(parseInt(e.target.value, 10) || 0)}
                    placeholder="0"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">
                    Positivo (+ días de espera) o Negativo (- días de adelanto).
                  </p>
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPrecedenceModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cerrar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm"
                >
                  Vincular y Recalcular Cronograma
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
