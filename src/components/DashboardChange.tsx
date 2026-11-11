import React, { useMemo } from 'react';
import { ChangeRequest, KPI, Project } from '../types';
import { formatDisplayDate } from '../utils/dateUtils';
import {
  GitPullRequest,
  AlertTriangle,
  CheckCircle2,
  Clock,
  DollarSign,
  TrendingUp,
  ShieldAlert,
  Users,
  GraduationCap,
  Smile,
  Activity
} from 'lucide-react';

interface DashboardChangeProps {
  changeRequests: ChangeRequest[];
  kpis: KPI[];
  project: Project;
}

export const DashboardChange: React.FC<DashboardChangeProps> = ({
  changeRequests,
  kpis,
  project
}) => {
  const changeKpis = kpis.filter(k => k.category === 'cambio');

  // Distribución por estado
  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {
      'Abierto': 0,
      'En evaluación': 0,
      'Aprobado': 0,
      'En implementación': 0,
      'Rechazado': 0,
      'Cerrado': 0
    };
    changeRequests.forEach(c => {
      counts[c.status] = (counts[c.status] || 0) + 1;
    });
    return counts;
  }, [changeRequests]);

  // Distribución por tipo
  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    changeRequests.forEach(c => {
      counts[c.type] = (counts[c.type] || 0) + 1;
    });
    return counts;
  }, [changeRequests]);

  // Solicitudes críticas
  const criticalRequests = changeRequests.filter(c => c.priority === 'Crítica');

  // Total de costos por cambios aprobados
  const totalChangeCost = changeRequests
    .filter(c => c.status === 'Aprobado' || c.status === 'En implementación' || c.status === 'Cerrado')
    .reduce((acc, c) => acc + (c.actualCost || c.estimatedCost || 0), 0);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(val);
  };

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-2 bg-purple-100 text-purple-700 rounded-lg">
              <GitPullRequest className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Tablero 2: Gestión del Cambio Organizacional</h2>
              <p className="text-xs text-slate-500">
                Monitoreo de solicitudes por estado, tiempos de implementación, impacto presupuestario, nivel de adopción, resistencia y alertas de riesgos críticos.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <div className="text-xs text-purple-700 bg-purple-50 border border-purple-200 px-3 py-1.5 rounded-lg font-bold">
            {changeRequests.length} Solicitudes de Cambio Registradas
          </div>
        </div>
      </div>

      {/* Tarjetas Superiores de Métricas de Cambio */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Tasa de Aprobación */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Tasa de Aprobación</span>
            <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900">60%</div>
          <div className="text-xs text-emerald-600 font-semibold mt-1">
            {statusCounts['Aprobado'] + statusCounts['En implementación']} solicitudes autorizadas por CCB
          </div>
        </div>

        {/* Impacto Presupuestario */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Costo Total de Cambios</span>
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">{formatCurrency(totalChangeCost)}</div>
          <div className="text-xs text-slate-500 mt-1">
            Representa un <strong>4.8%</strong> del presupuesto base ({formatCurrency(project.budget)})
          </div>
        </div>

        {/* Nivel de Adopción Organizacional */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Índice de Adopción</span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-emerald-600">82%</div>
          <div className="text-xs text-slate-500 mt-1">Meta esperada: ≥ 80% (Cumplida)</div>
        </div>

        {/* Resistencia al Cambio */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Resistencia al Cambio</span>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
              <Smile className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-amber-600">18%</div>
          <div className="text-xs text-amber-700 font-semibold mt-1">Fricción baja-moderada en usuarios</div>
        </div>
      </div>

      {/* Gráficos de Distribución */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Distribución por Estado */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center space-x-2">
            <Activity className="w-4 h-4 text-purple-600" />
            <span>Distribución de Solicitudes por Estado</span>
          </h3>

          <div className="space-y-3">
            {Object.entries(statusCounts).map(([statusName, count]) => {
              const total = changeRequests.length || 1;
              const pct = Math.round((count / total) * 100);

              return (
                <div key={statusName} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-700">{statusName}</span>
                    <span className="font-bold text-slate-900">{count} ({pct}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full ${
                        statusName === 'Aprobado' || statusName === 'En implementación'
                          ? 'bg-emerald-500'
                          : statusName === 'Rechazado'
                          ? 'bg-rose-500'
                          : 'bg-purple-600'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Distribución por Tipo de Cambio */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center space-x-2">
            <GitPullRequest className="w-4 h-4 text-indigo-600" />
            <span>Solicitudes por Tipo de Cambio</span>
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {Object.entries(typeCounts).map(([typeName, count]) => (
              <div key={typeName} className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 text-center">
                <span className="text-xs font-semibold text-slate-500">{typeName}</span>
                <div className="text-2xl font-black text-slate-900 mt-1">{count}</div>
                <span className="text-[10px] text-purple-600 font-bold">
                  {Math.round((count / (changeRequests.length || 1)) * 100)}%
                </span>
              </div>
            ))}
          </div>

          {/* Alertas de Riesgos Críticos */}
          {criticalRequests.length > 0 && (
            <div className="mt-4 p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start space-x-3 text-xs">
              <ShieldAlert className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="text-rose-900 uppercase">Atención: {criticalRequests.length} Solicitud Crítica Abierta</strong>
                <p className="text-rose-700 mt-0.5">
                  La solicitud <strong>{criticalRequests[0].code} - {criticalRequests[0].title}</strong> impacta en 10 días de plazo y requiere decisión de alta dirección.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Cuadrícula de los 12 KPIs de Gestión del Cambio */}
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
    </div>
  );
};

