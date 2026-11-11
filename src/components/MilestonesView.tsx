import React, { useState } from 'react';
import { Milestone, Activity, KPI, UserRole, ChangeRequest } from '../types';
import { formatDisplayDate } from '../utils/dateUtils';
import {
  Flag,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileText,
  Plus,
  CalendarCheck,
  GitPullRequest,
  Sparkles,
  Layers,
  ArrowRight,
  ShieldCheck,
  Lock,
  Unlock
} from 'lucide-react';

interface MilestonesViewProps {
  milestones: Milestone[];
  activities: Activity[];
  kpis: KPI[];
  changeRequests?: ChangeRequest[];
  currentRole: UserRole;
  onUpdateMilestoneStatus: (id: string, status: 'Pendiente' | 'Cumplido' | 'Atrasado', actualDate?: string) => void;
  onAddMilestone: (milestone: Omit<Milestone, 'id'>) => void;
}

export const MilestonesView: React.FC<MilestonesViewProps> = ({
  milestones,
  activities,
  kpis,
  changeRequests = [],
  currentRole,
  onUpdateMilestoneStatus,
  onAddMilestone
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [completeModalId, setCompleteModalId] = useState<string | null>(null);
  const [completionDate, setCompletionDate] = useState('2026-11-09');

  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newResp, setNewResp] = useState('');
  const [newDate, setNewDate] = useState('2026-12-01');
  const [newCriteria, setNewCriteria] = useState('');
  const [newEvidence, setNewEvidence] = useState('');
  const [isChangeManagementMilestone, setIsChangeManagementMilestone] = useState(false);

  const completedCount = milestones.filter(m => m.status === 'Cumplido').length;
  const pendingCount = milestones.filter(m => m.status === 'Pendiente').length;
  const overdueCount = milestones.filter(m => m.status === 'Atrasado').length;

  const handleCreateMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode || !newName) return;
    onAddMilestone({
      projectId: milestones[0]?.projectId || 'PRJ-2026-001',
      code: newCode,
      name: newName,
      description: newDesc,
      responsible: newResp,
      committedDate: newDate,
      status: 'Pendiente',
      acceptanceCriteria: newCriteria,
      evidence: newEvidence,
      activityIds: [],
      isChangeManagement: isChangeManagementMilestone
    });
    setNewCode('');
    setNewName('');
    setNewDesc('');
    setIsChangeManagementMilestone(false);
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Encabezado del Tablero de Hitos */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-2 bg-amber-100 text-amber-700 rounded-lg">
              <Flag className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Tablero de Control de Hitos y Entregables del Proyecto</h2>
              <p className="text-xs text-slate-500">
                Puntos de control clave de <strong>duración cero</strong> con detalle de <strong>actividades vinculadas requeridas</strong>, evidencias formales y el <strong>Hito de Gestión del Cambio Organizacional</strong>.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="text-xs text-slate-700 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg flex items-center space-x-2">
            <span>Cumplimiento:</span>
            <strong className="text-emerald-700 font-bold">{completedCount} cumplidos</strong>
            <span>•</span>
            <span className="text-amber-700">{pendingCount} pendientes</span>
            {overdueCount > 0 && (
              <>
                <span>•</span>
                <span className="text-rose-700 font-bold">{overdueCount} atrasados</span>
              </>
            )}
          </div>

          {currentRole === 'admin' && (
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-amber-600 hover:bg-amber-700 text-white transition shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Hito</span>
            </button>
          )}
        </div>
      </div>

      {/* Grid de Hitos con Actividades Vinculadas Detalladas */}
      <div className="space-y-5">
        {milestones.map((mls) => {
          const isDone = mls.status === 'Cumplido';
          const isOverdue = mls.status === 'Atrasado';
          const linkedActs = activities.filter(a => mls.activityIds?.includes(a.id));
          const allActsCompleted = linkedActs.length > 0 && linkedActs.every(a => a.progress === 100);

          // Solicitudes de cambio vinculadas si aplica
          const linkedChanges = changeRequests.filter(c => mls.changeRequestIds?.includes(c.id));

          return (
            <div
              key={mls.id}
              className={`bg-white rounded-2xl p-6 border shadow-sm transition hover:shadow-md ${
                mls.isChangeManagement
                  ? 'border-purple-300 ring-2 ring-purple-500/20 bg-purple-50/10'
                  : isDone
                  ? 'border-emerald-200 bg-emerald-50/10'
                  : isOverdue
                  ? 'border-rose-200 bg-rose-50/10'
                  : 'border-slate-200'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                {/* Cabecera del Hito */}
                <div className="space-y-2 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-amber-100 text-amber-800">
                      <Flag className="w-4 h-4" />
                    </span>
                    <span className="px-2.5 py-0.5 text-xs font-black rounded bg-slate-100 text-slate-800">
                      {mls.code}
                    </span>

                    {/* Badge destacado si es el Hito de Gestión del Cambio */}
                    {mls.isChangeManagement && (
                      <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 text-xs font-black uppercase rounded-full bg-purple-100 text-purple-900 border border-purple-300 animate-pulse">
                        <Sparkles className="w-3.5 h-3.5 text-purple-700" />
                        <span>Hito Asociado a Gestión del Cambio Organizacional</span>
                      </span>
                    )}

                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        isDone
                          ? 'bg-emerald-100 text-emerald-800'
                          : isOverdue
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {mls.status}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900">{mls.name}</h3>
                  <p className="text-xs text-slate-600">{mls.description}</p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 pt-1">
                    <span>Responsable: <strong className="text-slate-800">{mls.responsible}</strong></span>
                    <span>•</span>
                    <span>Fecha Comprometida: <strong className="text-slate-800">{formatDisplayDate(mls.committedDate)}</strong></span>
                    {mls.actualDate && (
                      <>
                        <span>•</span>
                        <span>Fecha Cumplida: <strong className="text-emerald-700">{formatDisplayDate(mls.actualDate)}</strong></span>
                      </>
                    )}
                  </div>
                </div>

                {/* Acción de Certificación */}
                <div className="flex flex-col items-start lg:items-end space-y-2 flex-shrink-0">
                  {!isDone ? (
                    <button
                      onClick={() => setCompleteModalId(mls.id)}
                      className="inline-flex items-center space-x-1.5 py-2 px-4 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm transition"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Certificar Cumplimiento de Hito</span>
                    </button>
                  ) : (
                    <div className="inline-flex items-center space-x-1.5 py-1.5 px-3 text-xs font-bold text-emerald-800 bg-emerald-100 rounded-xl border border-emerald-300">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      <span>Hito Formalmente Cumplido ({formatDisplayDate(mls.actualDate)})</span>
                    </div>
                  )}

                  {/* Indicador de si las actividades vinculadas están al 100% */}
                  <div className="text-[11px]">
                    {allActsCompleted ? (
                      <span className="text-emerald-700 font-semibold flex items-center space-x-1">
                        <Unlock className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Todas las actividades vinculadas al 100%</span>
                      </span>
                    ) : linkedActs.length > 0 ? (
                      <span className="text-amber-700 font-semibold flex items-center space-x-1">
                        <Lock className="w-3.5 h-3.5 text-amber-600" />
                        <span>Tiene actividades vinculadas en curso o pendientes</span>
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>

              {/* TABLA DE ACTIVIDADES VINCULADAS AL HITO (OBSERVACIÓN 3 DEL PROFESOR) */}
              <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center space-x-1.5">
                    <Layers className="w-3.5 h-3.5 text-blue-600" />
                    <span>Actividades Vinculadas Requeridas para Liberar este Hito ({linkedActs.length}):</span>
                  </h4>
                  <span className="text-[11px] text-slate-400">
                    {linkedActs.filter(a => a.progress === 100).length} de {linkedActs.length} actividades completadas
                  </span>
                </div>

                {linkedActs.length > 0 ? (
                  <div className="bg-slate-50 rounded-xl border border-slate-200 overflow-hidden">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-100/80 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase">
                          <th className="py-2.5 px-3">Código</th>
                          <th className="py-2.5 px-3">Nombre de la Actividad</th>
                          <th className="py-2.5 px-3">Responsable</th>
                          <th className="py-2.5 px-3">Periodo Planificado</th>
                          <th className="py-2.5 px-3 text-center">Duración</th>
                          <th className="py-2.5 px-3 text-center w-36">Avance</th>
                          <th className="py-2.5 px-3">Estado para el Hito</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {linkedActs.map((act) => {
                          const isActDone = act.progress === 100;
                          return (
                            <tr key={act.id} className="hover:bg-white transition">
                              <td className="py-2 px-3 font-bold text-slate-800">{act.code}</td>
                              <td className="py-2 px-3 font-semibold text-slate-900">{act.name}</td>
                              <td className="py-2 px-3 text-slate-600">{act.responsible}</td>
                              <td className="py-2 px-3 text-slate-500">
                                {formatDisplayDate(act.startDate)} al {formatDisplayDate(act.endDate)}
                              </td>
                              <td className="py-2 px-3 text-center font-bold text-slate-700">{act.duration}d</td>
                              <td className="py-2 px-3 text-center">
                                <div className="space-y-0.5">
                                  <div className="flex justify-between text-[10px] font-bold">
                                    <span className={isActDone ? 'text-emerald-700' : 'text-blue-700'}>
                                      {act.progress}%
                                    </span>
                                  </div>
                                  <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                                    <div
                                      className={`h-full ${isActDone ? 'bg-emerald-500' : 'bg-blue-600'}`}
                                      style={{ width: `${act.progress}%` }}
                                    />
                                  </div>
                                </div>
                              </td>
                              <td className="py-2 px-3">
                                {isActDone ? (
                                  <span className="inline-flex items-center space-x-1 text-emerald-700 font-bold text-[10px] bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                    <span>Completada</span>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center space-x-1 text-amber-700 font-bold text-[10px] bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                                    <AlertTriangle className="w-3 h-3 text-amber-600" />
                                    <span>Pendiente (Bloquea Hito)</span>
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">No tiene actividades vinculadas directamente.</p>
                )}
              </div>

              {/* Si es el Hito de Gestión del Cambio, mostrar solicitudes de cambio vinculadas */}
              {mls.isChangeManagement && linkedChanges.length > 0 && (
                <div className="mt-3 p-3 bg-purple-50/80 rounded-xl border border-purple-200 space-y-2">
                  <div className="flex items-center space-x-1.5 text-xs font-bold text-purple-900">
                    <GitPullRequest className="w-4 h-4 text-purple-700" />
                    <span>Solicitudes de Cambio Evaluadas en este Hito de Control:</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {linkedChanges.map((cr) => (
                      <div key={cr.id} className="bg-white p-2 rounded-lg border border-purple-100 flex items-center justify-between">
                        <div>
                          <span className="font-bold text-purple-800">[{cr.code}] {cr.title}</span>
                          <div className="text-[11px] text-slate-500">
                            Tipo: {cr.type} • Prioridad: {cr.priority}
                          </div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            cr.status === 'Aprobado' || cr.status === 'En implementación'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {cr.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Criterios de Aceptación y Evidencia Documentada */}
              <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600">
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <strong className="text-slate-800">Criterio Formal de Aceptación:</strong>
                  <p className="text-slate-500 text-[11px] mt-0.5">{mls.acceptanceCriteria}</p>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <strong className="text-slate-800">Evidencia Verificable:</strong>
                  <p className="text-indigo-600 font-medium text-[11px] mt-0.5 flex items-center space-x-1">
                    <FileText className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />
                    <span className="truncate">{mls.evidence}</span>
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal: Certificar Cumplimiento de Hito */}
      {completeModalId && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
              <CalendarCheck className="w-5 h-5 text-emerald-600" />
              <span>Certificar Cumplimiento de Hito</span>
            </h3>
            <p className="text-xs text-slate-500">
              Registra la fecha real de validación de este entregable. Se actualizará la Carta Gantt y el KPI de Cumplimiento de Hitos.
            </p>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Fecha Real de Cumplimiento</label>
              <input
                type="date"
                required
                value={completionDate}
                onChange={(e) => setCompletionDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setCompleteModalId(null)}
                className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  onUpdateMilestoneStatus(completeModalId, 'Cumplido', completionDate);
                  setCompleteModalId(null);
                }}
                className="px-4 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm"
              >
                Confirmar Cumplimiento
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Crear Hito */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center space-x-2">
              <Plus className="w-5 h-5 text-amber-600" />
              <span>Registrar Nuevo Hito Clave</span>
            </h3>
            <form onSubmit={handleCreateMilestone} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Código</label>
                  <input
                    type="text"
                    required
                    placeholder="ej: HIT-07"
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Fecha Comprometida</label>
                  <input
                    type="date"
                    required
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Nombre del Hito</label>
                <input
                  type="text"
                  required
                  placeholder="ej: Firma de Aceptación Definitiva"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Responsable</label>
                <input
                  type="text"
                  required
                  placeholder="ej: Ing. Carlos Mendoza"
                  value={newResp}
                  onChange={(e) => setNewResp(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Criterio de Aceptación</label>
                <textarea
                  rows={2}
                  placeholder="Condiciones formales para certificar el hito..."
                  value={newCriteria}
                  onChange={(e) => setNewCriteria(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>
              <div className="flex items-center space-x-2 pt-1">
                <input
                  type="checkbox"
                  id="chk-gc"
                  checked={isChangeManagementMilestone}
                  onChange={(e) => setIsChangeManagementMilestone(e.target.checked)}
                  className="rounded text-purple-600 focus:ring-purple-500 h-4 w-4"
                />
                <label htmlFor="chk-gc" className="text-xs font-bold text-purple-900 cursor-pointer">
                  Este hito certifica la Gestión del Cambio Organizacional
                </label>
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
                  className="px-4 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg shadow-sm"
                >
                  Guardar Hito
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
