import React from 'react';
import { Project, Stage, Activity, Milestone, KPI, ChangeRequest } from '../types';
import { formatDisplayDate } from '../utils/dateUtils';
import {
  Calendar,
  DollarSign,
  TrendingUp,
  Clock,
  Layers,
  Flag,
  GitPullRequest,
  CheckCircle2,
  AlertTriangle,
  UserCheck
} from 'lucide-react';

interface ProjectOverviewProps {
  project: Project;
  stages: Stage[];
  activities: Activity[];
  milestones: Milestone[];
  kpis: KPI[];
  changeRequests: ChangeRequest[];
  onNavigateTab: (tab: string) => void;
}

export const ProjectOverview: React.FC<ProjectOverviewProps> = ({
  project,
  stages,
  activities,
  milestones,
  kpis,
  changeRequests,
  onNavigateTab
}) => {
  const totalPlannedCost = activities.reduce((acc, a) => acc + (a.plannedCost || 0), 0);
  const totalActualCost = activities.reduce((acc, a) => acc + (a.actualCost || 0), 0);
  const costVariance = totalPlannedCost > 0 ? ((totalActualCost - totalPlannedCost) / totalPlannedCost) * 100 : 0;

  const completedActivities = activities.filter(a => a.progress === 100).length;
  const inProgressActivities = activities.filter(a => a.progress > 0 && a.progress < 100).length;
  const notStartedActivities = activities.filter(a => a.progress === 0).length;

  const completedMilestones = milestones.filter(m => m.status === 'Cumplido').length;
  const approvedChanges = changeRequests.filter(c => c.status === 'Aprobado' || c.status === 'En implementación' || c.status === 'Cerrado').length;

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(val);
  };

  return (
    <div className="space-y-6">
      {/* Tarjeta de bienvenida y estado del proyecto */}
      <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center space-x-3">
              <span className="bg-blue-600/60 backdrop-blur-sm border border-blue-400/30 text-white text-xs font-bold uppercase px-3 py-1 rounded-full">
                {project.code}
              </span>
              <span className="bg-emerald-500/80 text-white text-xs font-semibold px-2.5 py-0.5 rounded-full flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-white animate-ping"></span>
                <span>{project.status}</span>
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">{project.name}</h2>
            <p className="text-blue-100 text-sm leading-relaxed">{project.description}</p>
            <div className="flex flex-wrap items-center gap-4 text-xs text-blue-200 pt-2">
              <div className="flex items-center space-x-1.5">
                <UserCheck className="w-4 h-4 text-blue-300" />
                <span>Director: <strong className="text-white">{project.manager}</strong></span>
              </div>
              <div className="flex items-center space-x-1.5">
                <Calendar className="w-4 h-4 text-blue-300" />
                <span>Periodo: <strong className="text-white">{formatDisplayDate(project.startDate)} — {formatDisplayDate(project.endDate)}</strong></span>
              </div>
            </div>
          </div>

          {/* Círculo de avance general */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 flex items-center space-x-4 border border-white/20">
            <div className="relative w-20 h-20 flex items-center justify-center">
              <svg className="w-20 h-20 transform -rotate-90">
                <circle
                  cx="40"
                  cy="40"
                  r="34"
                  stroke="currentColor"
                  strokeWidth="8"
                  className="text-white/20"
                  fill="transparent"
                />
                <circle
                  cx="40"
                  cy="40"
                  r="34"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeDasharray={2 * Math.PI * 34}
                  strokeDashoffset={2 * Math.PI * 34 * (1 - project.progress / 100)}
                  strokeLinecap="round"
                  className="text-emerald-400 transition-all duration-1000 ease-out"
                  fill="transparent"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-xl font-black text-white">{project.progress}%</span>
                <span className="text-[10px] text-blue-200 font-semibold uppercase">Avance</span>
              </div>
            </div>
            <div className="text-xs space-y-1">
              <div className="text-blue-200 font-medium">Progreso Global</div>
              <div className="text-emerald-300 font-semibold">{completedActivities} de {activities.length} actividades OK</div>
              <div className="text-amber-200 font-semibold">{inProgressActivities} en ejecución</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tarjetas métricas ejecutivas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Presupuesto Autorizado */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Presupuesto Autorizado</span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">{formatCurrency(project.budget)}</div>
          <div className="text-xs text-slate-500 mt-1">Línea base autorizada del proyecto</div>
        </div>

        {/* Costo Real Devengado */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Costo Real Actual</span>
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">{formatCurrency(totalActualCost)}</div>
          <div className="flex items-center space-x-1.5 mt-1 text-xs">
            <span className={costVariance <= 0 ? 'text-emerald-600 font-semibold' : 'text-rose-600 font-semibold'}>
              {costVariance > 0 ? `+${costVariance.toFixed(1)}%` : `${costVariance.toFixed(1)}%`}
            </span>
            <span className="text-slate-400">vs plan ({formatCurrency(totalPlannedCost)})</span>
          </div>
        </div>

        {/* Hitos Cumplidos */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Hitos Clave</span>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
              <Flag className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">
            {completedMilestones} <span className="text-sm font-normal text-slate-500">/ {milestones.length}</span>
          </div>
          <div className="text-xs text-emerald-600 font-semibold mt-1 flex items-center space-x-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{Math.round((completedMilestones / (milestones.length || 1)) * 100)}% de cumplimiento en plazo</span>
          </div>
        </div>

        {/* Solicitudes de Cambio */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Gestión del Cambio</span>
            <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
              <GitPullRequest className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">
            {approvedChanges} <span className="text-sm font-normal text-slate-500">/ {changeRequests.length} aprobadas</span>
          </div>
          <div className="text-xs text-purple-600 font-semibold mt-1">
            {changeRequests.filter(c => c.priority === 'Crítica').length} solicitud(es) crítica(s)
          </div>
        </div>
      </div>

      {/* Desglose por Etapas del Proyecto */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Layers className="w-5 h-5 text-blue-600" />
            <h3 className="text-base font-bold text-slate-900">Etapas y Avance de la Planificación</h3>
          </div>
          <button
            onClick={() => onNavigateTab('stages')}
            className="text-xs font-semibold text-blue-600 hover:text-blue-800 transition"
          >
            Ver Actividades Detalladas →
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {stages.map((stg) => {
            const stgActs = activities.filter(a => a.stageId === stg.id);
            const totalDuration = stgActs.reduce((acc, a) => acc + a.duration, 0);
            const weightedProg = totalDuration > 0
              ? Math.round(stgActs.reduce((acc, a) => acc + (a.progress * a.duration), 0) / totalDuration)
              : 0;
            const stgPlannedCost = stgActs.reduce((acc, a) => acc + (a.plannedCost || 0), 0);
            const stgActualCost = stgActs.reduce((acc, a) => acc + (a.actualCost || 0), 0);

            return (
              <div key={stg.id} className="p-6 hover:bg-slate-50/70 transition">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold uppercase bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded">
                        {stg.code}
                      </span>
                      <h4 className="text-base font-bold text-slate-900">{stg.name}</h4>
                    </div>
                    <p className="text-xs text-slate-500">{stg.description}</p>
                    <div className="flex items-center space-x-4 text-xs text-slate-400 pt-1">
                      <span>{stgActs.length} actividades</span>
                      <span>•</span>
                      <span>Duración: {totalDuration} días hábiles</span>
                      <span>•</span>
                      <span>Costo Plan: {formatCurrency(stgPlannedCost)}</span>
                      <span>•</span>
                      <span>Costo Real: {formatCurrency(stgActualCost)}</span>
                    </div>
                  </div>

                  {/* Barra de progreso de la etapa */}
                  <div className="w-full sm:w-64 space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-600">Avance de etapa</span>
                      <span className={weightedProg === 100 ? 'text-emerald-600' : 'text-blue-600'}>
                        {weightedProg}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          weightedProg === 100
                            ? 'bg-emerald-500'
                            : weightedProg > 0
                            ? 'bg-blue-600'
                            : 'bg-slate-200'
                        }`}
                        style={{ width: `${weightedProg}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

