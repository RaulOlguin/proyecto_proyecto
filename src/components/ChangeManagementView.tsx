import React, { useState, useMemo } from 'react';
import { ChangeRequest, UserRole, ChangeType, ChangePriority, ChangeStatus, Milestone, KPI, Project } from '../types';
import { formatDisplayDate } from '../utils/dateUtils';
import {
  GitPullRequest,
  Plus,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  ArrowRight,
  ShieldAlert,
  Sparkles,
  Layers,
  FileCheck,
  Zap,
  Flag,
  TrendingUp,
  Smile,
  Users,
  Grid
} from 'lucide-react';

interface ChangeManagementViewProps {
  changeRequests: ChangeRequest[];
  milestones: Milestone[];
  kpis: KPI[];
  project: Project;
  currentRole: UserRole;
  onApproveAndApplyChange: (changeId: string) => void;
  onUpdateChangeStatus: (changeId: string, newStatus: ChangeStatus, newStage: number) => void;
  onAddChangeRequest: (newReq: Omit<ChangeRequest, 'id'>) => void;
}

export const ChangeManagementView: React.FC<ChangeManagementViewProps> = ({
  changeRequests,
  milestones,
  kpis,
  project,
  currentRole,
  onApproveAndApplyChange,
  onUpdateChangeStatus,
  onAddChangeRequest
}) => {
  const [viewMode, setViewMode] = useState<'kanban' | 'list' | 'matrix'>('kanban');
  const [filterType, setFilterType] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);

  // Form states
  const [newCode, setNewCode] = useState(`CR-00${changeRequests.length + 1}`);
  const [newTitle, setNewTitle] = useState('');
  const [newRequester, setNewRequester] = useState('');
  const [newType, setNewType] = useState<ChangeType>('Alcance');
  const [newPriority, setNewPriority] = useState<ChangePriority>('Media');
  const [newDesc, setNewDesc] = useState('');
  const [newJustif, setNewJustif] = useState('');
  const [newRisks, setNewRisks] = useState('');
  const [newImpact, setNewImpact] = useState('');
  const [newCost, setNewCost] = useState(2000000);
  const [newDays, setNewDays] = useState(3);
  const [newCommittedDate, setNewCommittedDate] = useState('2026-11-25');

  const STAGES_10 = [
    '1. Identificación y Registro',
    '2. Evaluación de Impacto y Riesgo',
    '3. Revisión Técnica y CCB',
    '4. Decisión Aprobación / Rechazo',
    '5. Planificación de Implementación',
    '6. Comunicación y Capacitación',
    '7. Ejecución del Cambio',
    '8. Verificación y Pruebas',
    '9. Medición de Adopción',
    '10. Cierre y Lecciones Aprendidas'
  ];

  // Identificar el Hito Asociado a Gestión del Cambio (HIT-06)
  const changeMilestone = milestones.find(m => m.isChangeManagement || m.code === 'HIT-06');

  // KPIs de cambio
  const changeKpis = kpis.filter(k => k.category === 'cambio');

  const filteredRequests = useMemo(() => {
    return changeRequests.filter(c => {
      if (filterType !== 'all' && c.type !== filterType) return false;
      return true;
    });
  }, [changeRequests, filterType]);

  // Columnas Kanban
  const kanbanColumns: { id: ChangeStatus; title: string; color: string; border: string }[] = [
    { id: 'Abierto', title: '1. Registro / Abierto', color: 'bg-slate-100 text-slate-800', border: 'border-slate-300' },
    { id: 'En evaluación', title: '2. Evaluación CCB', color: 'bg-amber-100 text-amber-800', border: 'border-amber-300' },
    { id: 'Aprobado', title: '3. Aprobado por Comité', color: 'bg-emerald-100 text-emerald-800', border: 'border-emerald-300' },
    { id: 'En implementación', title: '4. En Implementación', color: 'bg-purple-100 text-purple-800', border: 'border-purple-300' },
    { id: 'Cerrado', title: '5. Cerrado / Finalizado', color: 'bg-blue-100 text-blue-800', border: 'border-blue-300' },
  ];

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(val);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newRequester) return;
    onAddChangeRequest({
      projectId: changeRequests[0]?.projectId || 'PRJ-2026-001',
      code: newCode,
      requester: newRequester,
      requestDate: '2026-11-09',
      title: newTitle,
      description: newDesc,
      justification: newJustif,
      type: newType,
      priority: newPriority,
      risks: newRisks,
      impactDescription: newImpact,
      responsible: 'Ing. Carlos Mendoza',
      status: 'Abierto',
      currentStage: 1,
      committedDate: newCommittedDate,
      estimatedCost: newCost,
      actualCost: 0,
      estimatedDaysDelay: newDays,
      isApplied: false,
      impactAction: {
        addBudget: newCost,
        daysToAdd: newDays
      }
    });
    setNewTitle('');
    setNewDesc('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Encabezado del Tablero de Gestión del Cambio */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-2 bg-purple-100 text-purple-700 rounded-lg">
              <GitPullRequest className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Tablero de Control de Gestión del Cambio Organizacional
              </h2>
              <p className="text-xs text-slate-500">
                Gobernanza del cambio a través de las <strong>10 etapas</strong>, vinculación con el <strong>Hito de Cambio</strong>, trazabilidad con la línea base y control en tiempo real.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Switch de Vistas: Kanban vs Matriz vs Lista */}
          <div className="bg-slate-100 p-1 rounded-xl flex space-x-1 border border-slate-200 text-xs font-semibold">
            <button
              onClick={() => setViewMode('kanban')}
              className={`px-3 py-1.5 rounded-lg transition ${
                viewMode === 'kanban' ? 'bg-white text-purple-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tablero Kanban
            </button>
            <button
              onClick={() => setViewMode('matrix')}
              className={`px-3 py-1.5 rounded-lg transition ${
                viewMode === 'matrix' ? 'bg-white text-purple-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Matriz Riesgo 3x3
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 rounded-lg transition ${
                viewMode === 'list' ? 'bg-white text-purple-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Lista Detallada
            </button>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-purple-600 hover:bg-purple-700 text-white transition shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva Solicitud de Cambio</span>
          </button>
        </div>
      </div>

      {/* TARJETA DESTACADA: HITO ASOCIADO A LA GESTIÓN DEL CAMBIO (OBSERVACIÓN 4 DEL PROFESOR) */}
      {changeMilestone && (
        <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white p-5 rounded-2xl shadow-md border border-purple-400/30">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="space-y-1.5 max-w-3xl">
              <div className="flex items-center space-x-2">
                <span className="p-1.5 bg-amber-400 text-slate-900 rounded-lg shadow-sm">
                  <Flag className="w-4 h-4 fill-slate-900" />
                </span>
                <span className="px-2.5 py-0.5 text-xs font-black uppercase rounded-full bg-purple-400/30 text-purple-200 border border-purple-300/40">
                  {changeMilestone.code} · Hito Oficial de Gestión del Cambio Organizacional
                </span>
                <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-amber-400/20 text-amber-300">
                  {changeMilestone.status}
                </span>
              </div>
              <h3 className="text-base font-bold text-white">{changeMilestone.name}</h3>
              <p className="text-xs text-purple-100">{changeMilestone.description}</p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-purple-200 pt-1">
                <span>Fecha Comprometida: <strong>{formatDisplayDate(changeMilestone.committedDate)}</strong></span>
                <span>•</span>
                <span>Responsable: <strong>{changeMilestone.responsible}</strong></span>
                <span>•</span>
                <span>Criterio: <strong>{changeMilestone.acceptanceCriteria}</strong></span>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-md p-3.5 rounded-xl border border-white/20 text-xs space-y-1.5 flex-shrink-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-purple-200 block">
                Solicitudes de Cambio Evaluadas en este Hito:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {changeMilestone.changeRequestIds?.map((cId) => (
                  <span key={cId} className="px-2 py-0.5 rounded bg-purple-800/80 text-white font-bold text-[11px] border border-purple-500/40">
                    {cId}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MÉTRICAS EJECUTIVAS DE GESTIÓN DEL CAMBIO */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-xs font-bold uppercase text-slate-500 tracking-wider">Tasa de Aprobación</span>
          <div className="text-3xl font-black text-slate-900 mt-1">60%</div>
          <span className="text-xs text-emerald-600 font-semibold">3 de 5 solicitudes aprobadas</span>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-xs font-bold uppercase text-slate-500 tracking-wider">Índice de Adopción</span>
          <div className="text-3xl font-black text-emerald-600 mt-1">82%</div>
          <span className="text-xs text-slate-500">Supera la meta del 80%</span>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-xs font-bold uppercase text-slate-500 tracking-wider">Nivel de Resistencia</span>
          <div className="text-3xl font-black text-amber-600 mt-1">18%</div>
          <span className="text-xs text-amber-700 font-semibold">Fricción baja-moderada</span>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-xs font-bold uppercase text-slate-500 tracking-wider">Capacitación</span>
          <div className="text-3xl font-black text-purple-600 mt-1">88%</div>
          <span className="text-xs text-slate-500">Cobertura en usuarios clave</span>
        </div>
      </div>

      {/* VISTA 1: TABLERO KANBAN INTERACTIVO */}
      {viewMode === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {kanbanColumns.map((col) => {
            const colRequests = filteredRequests.filter(c => {
              if (col.id === 'Cerrado') return c.status === 'Cerrado' || c.status === 'Rechazado';
              return c.status === col.id;
            });

            return (
              <div key={col.id} className="bg-slate-100/70 p-3 rounded-2xl border border-slate-200 flex flex-col min-h-[420px]">
                {/* Cabecera de Columna */}
                <div className={`p-2 rounded-xl border ${col.border} ${col.color} mb-3 flex items-center justify-between`}>
                  <span className="font-bold text-xs">{col.title}</span>
                  <span className="bg-white/90 text-slate-800 text-[11px] font-black px-2 py-0.2 rounded-full shadow-xs">
                    {colRequests.length}
                  </span>
                </div>

                {/* Tarjetas Kanban */}
                <div className="space-y-3 flex-1 overflow-y-auto">
                  {colRequests.length === 0 ? (
                    <div className="h-24 flex items-center justify-center text-[11px] text-slate-400 italic text-center p-2 border-2 border-dashed border-slate-200 rounded-xl">
                      Sin solicitudes en esta etapa
                    </div>
                  ) : (
                    colRequests.map((req) => {
                      const isCritical = req.priority === 'Crítica';
                      return (
                        <div
                          key={req.id}
                          className={`bg-white p-3.5 rounded-xl border shadow-xs space-y-2 hover:shadow-md transition ${
                            isCritical ? 'border-rose-300 ring-1 ring-rose-400' : 'border-slate-200'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-black text-purple-800 bg-purple-50 px-1.5 py-0.5 rounded">
                              {req.code}
                            </span>
                            <span
                              className={`text-[9px] font-black uppercase px-2 py-0.2 rounded-full ${
                                isCritical
                                  ? 'bg-rose-100 text-rose-800'
                                  : req.priority === 'Alta'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {req.priority}
                            </span>
                          </div>

                          <h4 className="text-xs font-bold text-slate-900 leading-snug line-clamp-2">
                            {req.title}
                          </h4>

                          <p className="text-[11px] text-slate-500 line-clamp-2">{req.justification}</p>

                          <div className="text-[10px] text-slate-500 space-y-0.5 pt-1 border-t border-slate-100">
                            <div>Tipo: <strong>{req.type}</strong> • Días: <strong>+{req.estimatedDaysDelay}d</strong></div>
                            <div>Costo: <strong className="text-indigo-700">{formatCurrency(req.estimatedCost)}</strong></div>
                          </div>

                          {/* Acciones de Flujo */}
                          {currentRole === 'admin' && (
                            <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-1">
                              {req.status === 'Abierto' && (
                                <button
                                  onClick={() => onUpdateChangeStatus(req.id, 'En evaluación', 2)}
                                  className="w-full text-center text-[10px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 py-1 rounded"
                                >
                                  Pasar a Evaluación CCB →
                                </button>
                              )}
                              {req.status === 'En evaluación' && (
                                <>
                                  <button
                                    onClick={() => onUpdateChangeStatus(req.id, 'Aprobado', 4)}
                                    className="flex-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 py-1 rounded"
                                  >
                                    Aprobar
                                  </button>
                                  <button
                                    onClick={() => onUpdateChangeStatus(req.id, 'Rechazado', 4)}
                                    className="flex-1 text-[10px] font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 py-1 rounded"
                                  >
                                    Rechazar
                                  </button>
                                </>
                              )}
                              {(req.status === 'Aprobado' || req.status === 'En implementación') && !req.isApplied && (
                                <button
                                  onClick={() => onApproveAndApplyChange(req.id)}
                                  className="w-full text-center text-[10px] font-black text-white bg-emerald-600 hover:bg-emerald-700 py-1 rounded shadow-xs"
                                >
                                  ⚡ Aplicar Impacto a Gantt
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VISTA 2: MATRIZ DE RIESGO E IMPACTO (3x3 GRID) */}
      {viewMode === 'matrix' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <Grid className="w-4 h-4 text-purple-600" />
              <span>Matriz 3x3 de Riesgo e Impacto de Solicitudes de Cambio</span>
            </h3>
            <span className="text-xs text-slate-500">Mapeo de Impacto en Proyecto vs Nivel de Urgencia/Riesgo</span>
          </div>

          <div className="grid grid-cols-3 gap-3 text-xs">
            {/* Fila Alta */}
            <div className="p-4 rounded-xl border border-amber-300 bg-amber-50/50 min-h-[120px]">
              <span className="font-bold text-amber-900 block mb-1">Riesgo Alto / Impacto Bajo</span>
              {filteredRequests.filter(c => c.priority === 'Alta' && c.estimatedDaysDelay <= 3).map(c => (
                <span key={c.id} className="inline-block bg-white px-2 py-0.5 rounded text-[11px] font-bold text-amber-800 border border-amber-200 m-0.5">
                  [{c.code}] {c.title}
                </span>
              ))}
            </div>

            <div className="p-4 rounded-xl border border-rose-300 bg-rose-50/50 min-h-[120px]">
              <span className="font-bold text-rose-900 block mb-1">Riesgo Alto / Impacto Medio</span>
              {filteredRequests.filter(c => c.priority === 'Alta' && c.estimatedDaysDelay > 3 && c.estimatedDaysDelay <= 5).map(c => (
                <span key={c.id} className="inline-block bg-white px-2 py-0.5 rounded text-[11px] font-bold text-rose-800 border border-rose-200 m-0.5">
                  [{c.code}] {c.title}
                </span>
              ))}
            </div>

            <div className="p-4 rounded-xl border border-rose-500 bg-rose-100 min-h-[120px]">
              <span className="font-black text-rose-950 block mb-1">⚡ RIESGO CRÍTICO / ALTO IMPACTO</span>
              {filteredRequests.filter(c => c.priority === 'Crítica').map(c => (
                <div key={c.id} className="bg-white p-2 rounded text-[11px] font-black text-rose-900 border border-rose-300 shadow-xs mb-1">
                  [{c.code}] {c.title} (+{c.estimatedDaysDelay}d, {formatCurrency(c.estimatedCost)})
                </div>
              ))}
            </div>

            {/* Fila Media */}
            <div className="p-4 rounded-xl border border-emerald-300 bg-emerald-50/50 min-h-[120px]">
              <span className="font-bold text-emerald-900 block mb-1">Riesgo Medio / Impacto Bajo</span>
              {filteredRequests.filter(c => c.priority === 'Media' && c.estimatedDaysDelay <= 3).map(c => (
                <span key={c.id} className="inline-block bg-white px-2 py-0.5 rounded text-[11px] font-bold text-slate-800 border border-slate-200 m-0.5">
                  [{c.code}] {c.title}
                </span>
              ))}
            </div>

            <div className="p-4 rounded-xl border border-amber-300 bg-amber-50/50 min-h-[120px]">
              <span className="font-bold text-amber-900 block mb-1">Riesgo Medio / Impacto Medio</span>
              {filteredRequests.filter(c => c.priority === 'Media' && c.estimatedDaysDelay > 3).map(c => (
                <span key={c.id} className="inline-block bg-white px-2 py-0.5 rounded text-[11px] font-bold text-amber-800 border border-amber-200 m-0.5">
                  [{c.code}] {c.title}
                </span>
              ))}
            </div>

            <div className="p-4 rounded-xl border border-rose-300 bg-rose-50/50 min-h-[120px]">
              <span className="font-bold text-rose-900 block mb-1">Riesgo Medio / Impacto Alto</span>
              {filteredRequests.filter(c => c.priority === 'Media' && c.estimatedCost > 10000000).map(c => (
                <span key={c.id} className="inline-block bg-white px-2 py-0.5 rounded text-[11px] font-bold text-rose-800 border border-rose-200 m-0.5">
                  [{c.code}] {c.title}
                </span>
              ))}
            </div>

            {/* Fila Baja */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 min-h-[100px]">
              <span className="font-bold text-slate-700 block mb-1">Riesgo Bajo / Impacto Bajo</span>
              <span className="text-slate-400 italic text-[11px]">Sin solicitudes en este cuadrante</span>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 min-h-[100px]">
              <span className="font-bold text-slate-700 block mb-1">Riesgo Bajo / Impacto Medio</span>
              <span className="text-slate-400 italic text-[11px]">Sin solicitudes en este cuadrante</span>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 min-h-[100px]">
              <span className="font-bold text-slate-700 block mb-1">Riesgo Bajo / Impacto Alto</span>
              <span className="text-slate-400 italic text-[11px]">Sin solicitudes en este cuadrante</span>
            </div>
          </div>
        </div>
      )}

      {/* VISTA 3: LISTA DETALLADA CON LAS 10 ETAPAS */}
      {viewMode === 'list' && (
        <div className="space-y-4">
          {filteredRequests.map((req) => (
            <div key={req.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="flex items-center space-x-2">
                  <span className="px-2 py-0.5 text-xs font-black rounded bg-purple-100 text-purple-800">
                    {req.code}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900">{req.title}</h4>
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-slate-100 text-slate-700">
                    {req.type}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-bold text-purple-700">
                    Etapa: {STAGES_10[req.currentStage - 1]}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-600">{req.description}</p>
              <div className="text-xs text-slate-500 flex flex-wrap gap-x-4">
                <span>Solicitante: <strong>{req.requester}</strong></span>
                <span>•</span>
                <span>Plazo: <strong>+{req.estimatedDaysDelay} días</strong></span>
                <span>•</span>
                <span>Costo: <strong>{formatCurrency(req.estimatedCost)}</strong></span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* PANEL DE LOS 12 KPIS DE GESTIÓN DEL CAMBIO */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-6">
        <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center space-x-2">
          <TrendingUp className="w-4 h-4 text-purple-600" />
          <span>Matriz de los 12 Indicadores (KPIs) de Gestión del Cambio Organizacional</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {changeKpis.map((kpi) => {
            const isGreen = kpi.status === 'green';
            const isYellow = kpi.status === 'yellow';
            const isRed = kpi.status === 'red';

            return (
              <div
                key={kpi.id}
                className="bg-slate-50/70 p-4 rounded-xl border border-slate-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold text-purple-700 bg-purple-100 px-1.5 py-0.5 rounded">
                      {kpi.code}
                    </span>
                    <span
                      className={`w-3 h-3 rounded-full border border-white ${
                        isGreen ? 'bg-emerald-500' : isYellow ? 'bg-amber-500' : 'bg-rose-500'
                      }`}
                      title={kpi.status}
                    />
                  </div>
                  <h4 className="text-xs font-bold text-slate-800 line-clamp-1">{kpi.name}</h4>
                  <div className="text-xl font-black text-slate-900 mt-2">
                    {typeof kpi.currentValue === 'number'
                      ? kpi.currentValue.toLocaleString('es-CL')
                      : kpi.currentValue}{' '}
                    <span className="text-xs font-normal text-slate-500">{kpi.unit}</span>
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-200/60 text-[10px] text-slate-500 flex justify-between">
                  <span>Meta: {kpi.target} {kpi.unit}</span>
                  <span className="font-semibold text-slate-700">{kpi.responsible}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal: Crear Solicitud de Cambio */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center space-x-2">
              <Plus className="w-5 h-5 text-purple-600" />
              <span>Registrar Nueva Solicitud de Cambio</span>
            </h3>
            <form onSubmit={handleCreateSubmit} className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Código</label>
                  <input
                    type="text"
                    required
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    className="w-full px-2.5 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Tipo</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as ChangeType)}
                    className="w-full px-2.5 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  >
                    <option value="Alcance">Alcance</option>
                    <option value="Tiempo">Tiempo</option>
                    <option value="Costo">Costo</option>
                    <option value="Recurso">Recurso</option>
                    <option value="Tecnología">Tecnología</option>
                    <option value="Organización">Organización</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Prioridad</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as ChangePriority)}
                    className="w-full px-2.5 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  >
                    <option value="Baja">Baja</option>
                    <option value="Media">Media</option>
                    <option value="Alta">Alta</option>
                    <option value="Crítica">Crítica</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Título de la Solicitud</label>
                <input
                  type="text"
                  required
                  placeholder="ej: Ampliación de almacenamiento Cloud para Logs"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Solicitante</label>
                <input
                  type="text"
                  required
                  placeholder="ej: Jefatura de Operaciones / Sponsor"
                  value={newRequester}
                  onChange={(e) => setNewRequester(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Impacto en Costo ($)</label>
                  <input
                    type="number"
                    value={newCost}
                    onChange={(e) => setNewCost(parseInt(e.target.value, 10) || 0)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Días de Desfase</label>
                  <input
                    type="number"
                    value={newDays}
                    onChange={(e) => setNewDays(parseInt(e.target.value, 10) || 0)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Descripción y Justificación</label>
                <textarea
                  rows={2}
                  value={newJustif}
                  onChange={(e) => setNewJustif(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-lg shadow-sm"
                >
                  Registrar Solicitud
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
