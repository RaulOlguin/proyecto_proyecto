import React, { useState } from 'react';
import { KPI, UserRole, KpiScope, KpiDirection } from '../types';
import {
  Gauge,
  Plus,
  Sliders,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  History,
  Activity as ActivityIcon,
  GitPullRequest,
  HelpCircle
} from 'lucide-react';

interface KpiManagementViewProps {
  kpis: KPI[];
  currentRole: UserRole;
  onUpdateKpi: (updatedKpi: KPI) => void;
  onAddKpi: (newKpi: Omit<KPI, 'id'>) => void;
}

export const KpiManagementView: React.FC<KpiManagementViewProps> = ({
  kpis,
  currentRole,
  onUpdateKpi,
  onAddKpi
}) => {
  const [filterCategory, setFilterCategory] = useState<'all' | 'proyecto' | 'cambio'>('all');
  const [editingKpi, setEditingKpi] = useState<KPI | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // Nuevo KPI form state
  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newScope, setNewScope] = useState<KpiScope>('Proyecto');
  const [newFormula, setNewFormula] = useState('');
  const [newUnit, setNewUnit] = useState('%');
  const [newTarget, setNewTarget] = useState(100);
  const [newWarn, setNewWarn] = useState(85);
  const [newDanger, setNewDanger] = useState(70);
  const [newDirection, setNewDirection] = useState<KpiDirection>('higher_is_better');
  const [newPeriodicity, setNewPeriodicity] = useState('Semanal');
  const [newDataSource, setNewDataSource] = useState('');
  const [newResp, setNewResp] = useState('');
  const [newCategory, setNewCategory] = useState<'proyecto' | 'cambio'>('proyecto');

  const filteredKpis = kpis.filter(k => filterCategory === 'all' || k.category === filterCategory);

  const projectKpiCount = kpis.filter(k => k.category === 'proyecto').length;
  const changeKpiCount = kpis.filter(k => k.category === 'cambio').length;

  const greenCount = kpis.filter(k => k.status === 'green').length;
  const yellowCount = kpis.filter(k => k.status === 'yellow').length;
  const redCount = kpis.filter(k => k.status === 'red').length;

  const handleCreateKpi = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode || !newName) return;
    onAddKpi({
      projectId: kpis[0]?.projectId || 'PRJ-2026-001',
      code: newCode,
      name: newName,
      description: newDesc,
      scope: newScope,
      formula: newFormula,
      unit: newUnit,
      target: newTarget,
      warningThreshold: newWarn,
      dangerThreshold: newDanger,
      direction: newDirection,
      periodicity: newPeriodicity,
      dataSource: newDataSource,
      responsible: newResp,
      currentValue: newTarget,
      status: 'green',
      history: [{ date: '2026-11-05', value: newTarget, status: 'green' }],
      category: newCategory,
      isAutoCalculated: false
    });
    setShowAddModal(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingKpi) return;
    onUpdateKpi(editingKpi);
    setEditingKpi(null);
  };

  return (
    <div className="space-y-6">
      {/* Encabezado y estadísticas */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-2 bg-emerald-100 text-emerald-700 rounded-lg">
              <Gauge className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Administrador Configurable de Indicadores (KPIs)</h2>
              <p className="text-xs text-slate-500">
                Fórmulas dinámicas, metas, umbrales de semáforo, periodicidad, históricos y alertas (<strong>8 de Proyecto/Hitos</strong> y <strong>12 de Gestión del Cambio</strong>).
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {/* Semáforos rápidos */}
          <div className="flex items-center space-x-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-bold">
            <span className="flex items-center space-x-1 text-emerald-700">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              <span>{greenCount}</span>
            </span>
            <span className="flex items-center space-x-1 text-amber-700">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
              <span>{yellowCount}</span>
            </span>
            <span className="flex items-center space-x-1 text-rose-700">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
              <span>{redCount}</span>
            </span>
          </div>

          {currentRole === 'admin' && (
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo KPI</span>
            </button>
          )}
        </div>
      </div>

      {/* Selector de categoría */}
      <div className="flex space-x-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setFilterCategory('all')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition ${
            filterCategory === 'all'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Todos los KPIs ({kpis.length})
        </button>
        <button
          onClick={() => setFilterCategory('proyecto')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center space-x-1.5 transition ${
            filterCategory === 'proyecto'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ActivityIcon className="w-3.5 h-3.5" />
          <span>KPIs de Proyecto e Hitos ({projectKpiCount})</span>
        </button>
        <button
          onClick={() => setFilterCategory('cambio')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center space-x-1.5 transition ${
            filterCategory === 'cambio'
              ? 'bg-purple-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <GitPullRequest className="w-3.5 h-3.5" />
          <span>KPIs de Gestión del Cambio ({changeKpiCount})</span>
        </button>
      </div>

      {/* Grid de KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredKpis.map((kpi) => {
          const isGreen = kpi.status === 'green';
          const isYellow = kpi.status === 'yellow';
          const isRed = kpi.status === 'red';

          return (
            <div
              key={kpi.id}
              className={`bg-white rounded-2xl p-5 border shadow-sm transition hover:shadow-md flex flex-col justify-between ${
                isGreen
                  ? 'border-emerald-200/80'
                  : isYellow
                  ? 'border-amber-200/80'
                  : 'border-rose-200/80'
              }`}
            >
              <div className="space-y-3">
                {/* Cabecera de tarjeta */}
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-slate-100 text-slate-700">
                        {kpi.code}
                      </span>
                      <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-slate-50 text-slate-500 border border-slate-200">
                        {kpi.scope}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 mt-1 leading-snug">{kpi.name}</h3>
                  </div>

                  {/* Semáforo indicador */}
                  <div
                    className={`w-4 h-4 rounded-full border-2 border-white shadow-sm flex-shrink-0 animate-pulse ${
                      isGreen ? 'bg-emerald-500' : isYellow ? 'bg-amber-500' : 'bg-rose-500'
                    }`}
                    title={`Estado: ${kpi.status.toUpperCase()}`}
                  />
                </div>

                <p className="text-xs text-slate-500 line-clamp-2">{kpi.description}</p>

                {/* Valor Actual y Meta */}
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Valor Actual</span>
                    <div className="text-2xl font-black text-slate-900">
                      {typeof kpi.currentValue === 'number'
                        ? kpi.currentValue.toLocaleString('es-CL')
                        : kpi.currentValue}{' '}
                      <span className="text-xs font-semibold text-slate-500">{kpi.unit}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Meta Esperada</span>
                    <div className="text-base font-bold text-slate-700">
                      {kpi.target} {kpi.unit}
                    </div>
                  </div>
                </div>

                {/* Fórmula e información */}
                <div className="text-[11px] text-slate-500 space-y-1">
                  <div>
                    <strong className="text-slate-700">Fórmula:</strong>{' '}
                    <span className="font-mono text-[10px] bg-slate-100 px-1 py-0.5 rounded text-slate-800">
                      {kpi.formula}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Frecuencia: {kpi.periodicity}</span>
                    <span>Resp: {kpi.responsible}</span>
                  </div>
                </div>

                {/* Histórico si existe */}
                {kpi.history && kpi.history.length > 1 && (
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="flex items-center space-x-1">
                      <History className="w-3.5 h-3.5" />
                      <span>{kpi.history.length} registros históricos</span>
                    </span>
                    <span className="text-slate-600 font-semibold">
                      Último: {kpi.history[kpi.history.length - 1].date}
                    </span>
                  </div>
                )}
              </div>

              {/* Botón de configuración si es admin */}
              {currentRole === 'admin' && (
                <div className="pt-3 mt-3 border-t border-slate-100 flex justify-end">
                  <button
                    onClick={() => setEditingKpi(kpi)}
                    className="inline-flex items-center space-x-1 text-xs font-semibold text-blue-600 hover:text-blue-800 transition"
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    <span>Configurar Umbrales y Fórmula</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Modal: Configurar KPI */}
      {editingKpi && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-2 flex items-center space-x-2">
              <Sliders className="w-5 h-5 text-blue-600" />
              <span>Configuración del Indicador: {editingKpi.code}</span>
            </h3>
            <p className="text-xs text-slate-500 mb-4">{editingKpi.name}</p>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Fórmula Matemática</label>
                <input
                  type="text"
                  required
                  value={editingKpi.formula}
                  onChange={(e) => setEditingKpi({ ...editingKpi, formula: e.target.value })}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Meta</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={editingKpi.target}
                    onChange={(e) => setEditingKpi({ ...editingKpi, target: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-amber-700 uppercase mb-1">Umbral Alerta</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={editingKpi.warningThreshold}
                    onChange={(e) => setEditingKpi({ ...editingKpi, warningThreshold: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 text-sm border border-amber-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-rose-700 uppercase mb-1">Umbral Peligro</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={editingKpi.dangerThreshold}
                    onChange={(e) => setEditingKpi({ ...editingKpi, dangerThreshold: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 text-sm border border-rose-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Sentido del Semáforo</label>
                  <select
                    value={editingKpi.direction}
                    onChange={(e) => setEditingKpi({ ...editingKpi, direction: e.target.value as KpiDirection })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    <option value="higher_is_better">Mayor es mejor (↑)</option>
                    <option value="lower_is_better">Menor es mejor (↓)</option>
                    <option value="target_range">Rango objetivo (≈)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Periodicidad</label>
                  <input
                    type="text"
                    value={editingKpi.periodicity}
                    onChange={(e) => setEditingKpi({ ...editingKpi, periodicity: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingKpi(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm"
                >
                  Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Crear Nuevo KPI */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center space-x-2">
              <Plus className="w-5 h-5 text-emerald-600" />
              <span>Crear Nuevo KPI Configurable</span>
            </h3>
            <form onSubmit={handleCreateKpi} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Código</label>
                  <input
                    type="text"
                    required
                    placeholder="ej: KPI-PRJ-09"
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Categoría</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  >
                    <option value="proyecto">Proyecto / Hitos</option>
                    <option value="cambio">Gestión del Cambio</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Nombre</label>
                <input
                  type="text"
                  required
                  placeholder="ej: Índice de Cobertura de Pruebas Automatizadas"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Ámbito</label>
                  <select
                    value={newScope}
                    onChange={(e) => setNewScope(e.target.value as KpiScope)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  >
                    <option value="Proyecto">Proyecto</option>
                    <option value="Etapa">Etapa</option>
                    <option value="Actividad">Actividad</option>
                    <option value="Hito">Hito</option>
                    <option value="Cambio">Cambio</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Unidad</label>
                  <input
                    type="text"
                    required
                    placeholder="%, $, días, hrs"
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Fórmula</label>
                <input
                  type="text"
                  required
                  placeholder="ej: Tests ejecutados / Total tests planificados * 100"
                  value={newFormula}
                  onChange={(e) => setNewFormula(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Meta</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={newTarget}
                    onChange={(e) => setNewTarget(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-amber-700 uppercase mb-1">Umbral Alerta</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={newWarn}
                    onChange={(e) => setNewWarn(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-sm border border-amber-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-rose-700 uppercase mb-1">Umbral Peligro</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={newDanger}
                    onChange={(e) => setNewDanger(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-sm border border-rose-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:outline-none"
                  />
                </div>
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
                  className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm"
                >
                  Crear Indicador
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

