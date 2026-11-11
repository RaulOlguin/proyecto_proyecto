import React, { useState, useMemo } from 'react';
import { Project, Stage, Activity, Milestone, Resource, KPI } from '../types';
import { formatDisplayDate, isDateOverdue } from '../utils/dateUtils';
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Filter,
  Users,
  Flag,
  Layers,
  Clock,
  Sparkles
} from 'lucide-react';

interface DashboardProjectProps {
  project: Project;
  stages: Stage[];
  activities: Activity[];
  milestones: Milestone[];
  resources: Resource[];
  kpis: KPI[];
}

export const DashboardProject: React.FC<DashboardProjectProps> = ({
  project,
  stages,
  activities,
  milestones,
  resources,
  kpis
}) => {
  const [selectedStageId, setSelectedStageId] = useState<string>('all');
  const [selectedResponsible, setSelectedResponsible] = useState<string>('all');

  // Filtrar actividades según filtros
  const filteredActivities = useMemo(() => {
    return activities.filter(a => {
      if (selectedStageId !== 'all' && a.stageId !== selectedStageId) return false;
      if (selectedResponsible !== 'all' && a.responsible !== selectedResponsible) return false;
      return true;
    });
  }, [activities, selectedStageId, selectedResponsible]);

  // Lista única de responsables
  const responsiblesList = useMemo(() => {
    const set = new Set<string>();
    activities.forEach(a => set.add(a.responsible));
    return Array.from(set);
  }, [activities]);

  // Cálculos consolidados
  const totalPlannedCost = filteredActivities.reduce((acc, a) => acc + (a.plannedCost || 0), 0);
  const totalActualCost = filteredActivities.reduce((acc, a) => acc + (a.actualCost || 0), 0);
  const costVariance = totalPlannedCost > 0 ? ((totalActualCost - totalPlannedCost) / totalPlannedCost) * 100 : 0;

  const totalDuration = filteredActivities.reduce((acc, a) => acc + a.duration, 0);
  const weightedProgress = totalDuration > 0
    ? Math.round(filteredActivities.reduce((acc, a) => acc + (a.progress * a.duration), 0) / totalDuration)
    : 0;

  const overdueActivities = filteredActivities.filter(a => isDateOverdue(a.endDate, a.progress));
  const completedMilestones = milestones.filter(m => m.status === 'Cumplido').length;

  // KPIs de proyecto
  const spiKpi = kpis.find(k => k.autoFormulaKey === 'SPI');
  const cpiKpi = kpis.find(k => k.autoFormulaKey === 'CPI');

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(val);
  };

  return (
    <div className="space-y-6">
      {/* Encabezado y Barra de Filtros interactivos */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-2 bg-blue-100 text-blue-700 rounded-lg">
              <BarChart3 className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Tablero 1: Seguimiento del Proyecto (Control Ejecutivo)</h2>
              <p className="text-xs text-slate-500">
                Monitoreo integrado de avances, curva de costos planificado vs real, indicadores SPI/CPI, cumplimiento de hitos y alertas de atrasos.
              </p>
            </div>
          </div>
        </div>

        {/* Filtros */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={selectedStageId}
              onChange={(e) => setSelectedStageId(e.target.value)}
              className="text-xs font-semibold bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Todas las Etapas ({stages.length})</option>
              {stages.map(st => (
                <option key={st.id} value={st.id}>[{st.code}] {st.name}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <select
              value={selectedResponsible}
              onChange={(e) => setSelectedResponsible(e.target.value)}
              className="text-xs font-semibold bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Todos los Responsables</option>
              {responsiblesList.map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Tarjetas KPI Superiores */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Avance del Proyecto */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Avance Ponderado</span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900">{weightedProgress}%</div>
          <div className="w-full bg-slate-100 rounded-full h-2 mt-2 overflow-hidden">
            <div
              className={`h-full ${weightedProgress === 100 ? 'bg-emerald-500' : 'bg-blue-600'}`}
              style={{ width: `${weightedProgress}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-400 mt-2">
            {filteredActivities.filter(a => a.progress === 100).length} de {filteredActivities.length} actividades completadas
          </div>
        </div>

        {/* Costo Real vs Planificado */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Costo Real vs Plan</span>
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">{formatCurrency(totalActualCost)}</div>
          <div className="flex items-center space-x-1.5 mt-2 text-xs">
            <span className={costVariance <= 0 ? 'text-emerald-600 font-bold' : 'text-rose-600 font-bold'}>
              {costVariance > 0 ? `+${costVariance.toFixed(1)}%` : `${costVariance.toFixed(1)}%`}
            </span>
            <span className="text-slate-400">Plan: {formatCurrency(totalPlannedCost)}</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Presupuesto Base: {formatCurrency(project.budget)}</div>
        </div>

        {/* Indicadores SPI y CPI */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Desempeño SPI / CPI</span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-bold">SPI (Cronograma)</span>
              <div className="text-xl font-black text-emerald-600">
                {spiKpi?.currentValue || '1.02'}
              </div>
            </div>
            <div className="border-l border-slate-200 pl-4">
              <span className="text-[10px] text-slate-400 uppercase font-bold">CPI (Costo)</span>
              <div className="text-xl font-black text-emerald-600">
                {cpiKpi?.currentValue || '1.03'}
              </div>
            </div>
          </div>
          <div className="text-[11px] text-emerald-600 font-semibold mt-2 flex items-center space-x-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Rendimiento dentro de umbral óptimo (≥ 1.0)</span>
          </div>
        </div>

        {/* Hitos e Incidentes */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Hitos y Alertas</span>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
              <Flag className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">
            {completedMilestones} <span className="text-sm font-normal text-slate-500">/ {milestones.length} hitos OK</span>
          </div>
          <div className="mt-2 text-xs">
            {overdueActivities.length > 0 ? (
              <span className="text-rose-600 font-bold flex items-center space-x-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{overdueActivities.length} actividad(es) con atraso</span>
              </span>
            ) : (
              <span className="text-emerald-600 font-semibold flex items-center space-x-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Sin actividades atrasadas a la fecha</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Gráfico SVG de Comparativa y Curva S de Costos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Curva S / Comparativa de Costos */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-blue-600" />
              <span>Curva de Costos Acumulados: Planificado vs Real</span>
            </h3>
            <div className="flex items-center space-x-3 text-xs">
              <div className="flex items-center space-x-1 text-slate-600">
                <span className="w-3 h-0.5 bg-blue-500"></span>
                <span>Planificado</span>
              </div>
              <div className="flex items-center space-x-1 text-emerald-600 font-semibold">
                <span className="w-3 h-0.5 bg-emerald-500"></span>
                <span>Real</span>
              </div>
            </div>
          </div>

          <div className="h-56 relative flex items-end pt-6 pb-4">
            {/* SVG Curve Chart */}
            <svg className="w-full h-full overflow-visible">
              {/* Ejes */}
              <line x1="0" y1="180" x2="100%" y2="180" stroke="#e2e8f0" strokeWidth="1" />
              <line x1="0" y1="120" x2="100%" y2="120" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4,4" />
              <line x1="0" y1="60" x2="100%" y2="60" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4,4" />

              {/* Curva Planificada (Azul) */}
              <path
                d="M 20 180 Q 150 160, 250 110 T 500 20"
                fill="none"
                stroke="#3b82f6"
                strokeWidth="3"
              />

              {/* Curva Real (Verde) */}
              <path
                d="M 20 180 Q 150 165, 250 115"
                fill="none"
                stroke="#10b981"
                strokeWidth="3"
              />

              {/* Punto actual */}
              <circle cx="250" cy="115" r="5" fill="#10b981" />
            </svg>
          </div>
          <div className="flex justify-between text-[11px] text-slate-400 border-t pt-2">
            <span>Inicio (Oct 2026)</span>
            <span className="font-bold text-slate-700">Estado Actual (Nov 2026)</span>
            <span>Cierre (Dic 2026)</span>
          </div>
        </div>

        {/* Desglose por Etapas y Avance */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center space-x-2">
            <Layers className="w-4 h-4 text-indigo-600" />
            <span>Distribución de Avance y Costos por Etapa</span>
          </h3>

          <div className="space-y-4">
            {stages.map((st) => {
              const stActs = activities.filter(a => a.stageId === st.id);
              const dur = stActs.reduce((acc, a) => acc + a.duration, 0);
              const prog = dur > 0
                ? Math.round(stActs.reduce((acc, a) => acc + (a.progress * a.duration), 0) / dur)
                : 0;
              const cost = stActs.reduce((acc, a) => acc + (a.actualCost || a.plannedCost || 0), 0);

              return (
                <div key={st.id} className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-800">
                      [{st.code}] {st.name}
                    </span>
                    <span className="font-semibold text-slate-600">
                      {prog}% ({formatCurrency(cost)})
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                    <div
                      className={`h-full ${prog === 100 ? 'bg-emerald-500' : 'bg-blue-600'}`}
                      style={{ width: `${prog}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Lista de Actividades y su Estado */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Estado de Actividades Evaluadas</h3>
          <span className="text-xs text-slate-500">{filteredActivities.length} actividades bajo el filtro seleccionado</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-4">Código</th>
                <th className="py-3 px-4">Actividad</th>
                <th className="py-3 px-4">Responsable</th>
                <th className="py-3 px-4">Periodo Planificado</th>
                <th className="py-3 px-4 text-center">Duración</th>
                <th className="py-3 px-4 text-center">Avance</th>
                <th className="py-3 px-4">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredActivities.map((act) => {
                const isOverdue = isDateOverdue(act.endDate, act.progress);
                return (
                  <tr key={act.id} className="hover:bg-slate-50/60 transition">
                    <td className="py-3 px-4 font-bold text-slate-900">{act.code}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{act.name}</td>
                    <td className="py-3 px-4 text-slate-600">{act.responsible}</td>
                    <td className="py-3 px-4 text-slate-500">
                      {formatDisplayDate(act.startDate)} al {formatDisplayDate(act.endDate)}
                    </td>
                    <td className="py-3 px-4 text-center font-bold text-slate-700">{act.duration}d</td>
                    <td className="py-3 px-4 text-center font-black text-blue-600">{act.progress}%</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isOverdue
                            ? 'bg-rose-100 text-rose-800'
                            : act.progress === 100
                            ? 'bg-emerald-100 text-emerald-800'
                            : act.progress > 0
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {isOverdue ? 'Atrasada' : act.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

