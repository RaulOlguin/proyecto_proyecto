import React, { useState } from 'react';
import { Resource, Activity, Subactivity, UserRole, ResourceType } from '../types';
import { checkProfessionalOverAllocation } from '../utils/costEngine';
import { formatDisplayDate } from '../utils/dateUtils';
import {
  Users,
  Plus,
  AlertTriangle,
  DollarSign,
  Briefcase,
  ShieldAlert,
  CheckCircle2,
  Package,
  Layers,
  Calendar,
  ChevronDown,
  ChevronRight,
  ExternalLink
} from 'lucide-react';

interface ResourcesViewProps {
  resources: Resource[];
  activities: Activity[];
  subactivities: Subactivity[];
  currentRole: UserRole;
  onAddResource: (resource: Omit<Resource, 'id'>) => void;
  onAssignResource?: (activityId: string, resourceId: string, assignedHours: number, quantity: number) => void;
}

export const ResourcesView: React.FC<ResourcesViewProps> = ({
  resources,
  activities,
  subactivities,
  currentRole,
  onAddResource,
  onAssignResource
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [expandedResourceIds, setExpandedResourceIds] = useState<Record<string, boolean>>({
    'RES-01': true,
    'RES-02': true,
    'RES-03': true,
    'RES-04': true,
    'RES-05': true,
    'RES-06': true
  });

  const [newType, setNewType] = useState<ResourceType>('Profesional');
  const [newName, setNewName] = useState('');
  const [newSpecialty, setNewSpecialty] = useState('');
  const [newHourlyRate, setNewHourlyRate] = useState(45000);
  const [newWeeklyHours, setNewWeeklyHours] = useState(40);
  const [newWeeks, setNewWeeks] = useState(10);
  const [newUnitCost, setNewUnitCost] = useState(500000);
  const [newUnit, setNewUnit] = useState('mes');
  const [newQuantity, setNewQuantity] = useState(1);
  const [newNotes, setNewNotes] = useState('');

  // Analizar alertas de sobreasignación
  const allocationAlerts = checkProfessionalOverAllocation(resources, activities, subactivities);
  const hasOverallocated = allocationAlerts.some(a => a.isOverallocated);

  const toggleResourceExpand = (resId: string) => {
    setExpandedResourceIds(prev => ({ ...prev, [resId]: !prev[resId] }));
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(val);
  };

  const handleCreateResource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName) return;
    onAddResource({
      projectId: resources[0]?.projectId || 'PRJ-2026-001',
      type: newType,
      name: newName,
      specialty: newSpecialty,
      hourlyRate: newType === 'Profesional' ? newHourlyRate : undefined,
      weeklyHours: newType === 'Profesional' ? newWeeklyHours : undefined,
      weeks: newType === 'Profesional' ? newWeeks : undefined,
      unitCost: newType !== 'Profesional' ? newUnitCost : undefined,
      unit: newType !== 'Profesional' ? newUnit : undefined,
      quantity: newType !== 'Profesional' ? newQuantity : undefined,
      notes: newNotes
    });
    setNewName('');
    setNewSpecialty('');
    setNewNotes('');
    setShowAddModal(false);
  };

  // Función para obtener actividades vinculadas a un recurso
  const getLinkedActivities = (resourceId: string) => {
    const list: {
      activity: Activity;
      assignedHours?: number;
      quantity?: number;
      plannedCost: number;
      actualCost: number;
    }[] = [];

    activities.forEach(act => {
      const asg = act.assignments?.find(a => a.resourceId === resourceId);
      if (asg) {
        list.push({
          activity: act,
          assignedHours: asg.assignedHours,
          quantity: asg.quantity,
          plannedCost: asg.plannedCost,
          actualCost: asg.actualCost
        });
      }
    });

    return list;
  };

  const professionals = resources.filter(r => r.type === 'Profesional');
  const otherResources = resources.filter(r => r.type !== 'Profesional');

  return (
    <div className="space-y-6">
      {/* Encabezado y alertas */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-2 bg-indigo-100 text-indigo-700 rounded-lg">
              <Users className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Gestión de Recursos y Vinculación a Actividades</h2>
              <p className="text-xs text-slate-500">
                Catálogo de <strong>5 profesionales</strong> y <strong>4 tipos de recursos</strong> (Licencias, Materiales, Equipamiento, Otros) con cálculo de tarifas, <strong>desglose de actividades vinculadas</strong> y control de sobreasignación.
              </p>
            </div>
          </div>
        </div>

        {currentRole === 'admin' && (
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo Recurso</span>
          </button>
        )}
      </div>

      {/* Alerta de sobredisponibilidad semanal de profesionales (Exigido en Módulo 5) */}
      {hasOverallocated ? (
        <div className="bg-rose-50 border-l-4 border-rose-500 p-4 rounded-xl shadow-sm flex items-start space-x-3">
          <ShieldAlert className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-rose-900 uppercase">
              ¡Alerta de Sobreasignación Semanal de Profesionales Detectada!
            </h4>
            <p className="text-xs text-rose-700">
              Uno o más profesionales superan la capacidad máxima semanal de 40 horas contratadas. Ajusta la asignación o reprograma actividades dependientes.
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 rounded-xl shadow-sm flex items-center space-x-3 text-xs text-emerald-800">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>
            <strong>Capacidad Balanceada:</strong> La carga horaria de todos los profesionales se encuentra dentro del rango semanal contratado (≤ 40h/semana).
          </span>
        </div>
      )}

      {/* Sección 1: Profesionales del Proyecto y sus Actividades Vinculadas */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Briefcase className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900">Equipo de Profesionales y Actividades Vinculadas</h3>
          </div>
          <span className="text-xs font-semibold text-slate-500">{professionals.length} profesionales asignados</span>
        </div>

        <div className="divide-y divide-slate-100">
          {professionals.map((prof) => {
            const alertInfo = allocationAlerts.find(a => a.resourceId === prof.id);
            const isOver = alertInfo?.isOverallocated || false;
            const pct = alertInfo?.percentage || 0;
            const linkedActs = getLinkedActivities(prof.id);
            const isExpanded = !!expandedResourceIds[prof.id];
            const totalAssignedHours = linkedActs.reduce((acc, item) => acc + (item.assignedHours || 0), 0);
            const totalPlannedCost = linkedActs.reduce((acc, item) => acc + item.plannedCost, 0);

            return (
              <div key={prof.id} className="p-5 hover:bg-slate-50/50 transition">
                {/* Cabecera del profesional */}
                <div
                  onClick={() => toggleResourceExpand(prof.id)}
                  className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 cursor-pointer"
                >
                  <div className="flex items-center space-x-3">
                    <button className="text-slate-400 hover:text-slate-600">
                      {isExpanded ? <ChevronDown className="w-5 h-5 text-blue-600" /> : <ChevronRight className="w-5 h-5" />}
                    </button>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-bold text-slate-900">{prof.name}</span>
                        <span className="text-[10px] font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
                          {prof.specialty}
                        </span>
                      </div>
                      <div className="flex items-center space-x-3 text-xs text-slate-500 mt-1">
                        <span>Tarifa: <strong className="text-slate-800">{formatCurrency(prof.hourlyRate || 0)}/hora</strong></span>
                        <span>•</span>
                        <span>Disponibilidad: {prof.weeklyHours || 40} hrs/semana</span>
                        <span>•</span>
                        <span>Horas Totales Asignadas: <strong className="text-indigo-700">{totalAssignedHours} hrs</strong></span>
                        <span>•</span>
                        <span>Costo Comprometido: <strong className="text-emerald-700">{formatCurrency(totalPlannedCost)}</strong></span>
                      </div>
                    </div>
                  </div>

                  {/* Barra de ocupación semanal */}
                  <div className="flex items-center space-x-4 pl-8 lg:pl-0">
                    <div className="w-44 space-y-1">
                      <div className="flex justify-between items-center text-[11px] font-bold">
                        <span className="text-slate-500">Carga Semanal: {alertInfo?.assignedWeeklyHours || 0}h/sem</span>
                        <span className={isOver ? 'text-rose-600' : 'text-slate-700'}>{pct}%</span>
                      </div>
                      <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${isOver ? 'bg-rose-500' : pct > 85 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                          style={{ width: `${Math.min(100, pct)}%` }}
                        />
                      </div>
                    </div>

                    <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200">
                      {linkedActs.length} {linkedActs.length === 1 ? 'actividad vinculada' : 'actividades vinculadas'}
                    </span>
                  </div>
                </div>

                {/* Tabla de Actividades Vinculadas a este Profesional */}
                {isExpanded && (
                  <div className="mt-4 ml-8 pl-4 border-l-2 border-indigo-100 space-y-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2">
                      Detalle de Actividades Donde Participa:
                    </span>

                    {linkedActs.length > 0 ? (
                      <div className="bg-slate-50 rounded-xl border border-slate-200 overflow-hidden">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-slate-100/70 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase">
                              <th className="py-2.5 px-3">Código</th>
                              <th className="py-2.5 px-3">Nombre de la Actividad</th>
                              <th className="py-2.5 px-3">Periodo (Fechas)</th>
                              <th className="py-2.5 px-3 text-center">Horas Asignadas</th>
                              <th className="py-2.5 px-3 text-right">Costo Subtotal</th>
                              <th className="py-2.5 px-3 text-center">Avance</th>
                              <th className="py-2.5 px-3">Estado</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {linkedActs.map(({ activity: act, assignedHours, plannedCost }) => (
                              <tr key={act.id} className="hover:bg-white transition">
                                <td className="py-2 px-3 font-bold text-slate-800">{act.code}</td>
                                <td className="py-2 px-3 font-semibold text-slate-900">{act.name}</td>
                                <td className="py-2 px-3 text-slate-500">
                                  {formatDisplayDate(act.startDate)} al {formatDisplayDate(act.endDate)}
                                </td>
                                <td className="py-2 px-3 text-center font-bold text-indigo-700">
                                  {assignedHours} hrs
                                </td>
                                <td className="py-2 px-3 text-right font-black text-slate-800">
                                  {formatCurrency(plannedCost)}
                                </td>
                                <td className="py-2 px-3 text-center font-bold text-blue-600">
                                  {act.progress}%
                                </td>
                                <td className="py-2 px-3">
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                                      act.progress === 100
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : act.progress > 0
                                        ? 'bg-amber-100 text-amber-800'
                                        : 'bg-slate-200 text-slate-600'
                                    }`}
                                  >
                                    {act.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">Este recurso no tiene actividades asignadas en este momento.</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Sección 2: Otros Recursos y sus Actividades Vinculadas */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Package className="w-4 h-4 text-indigo-600" />
            <h3 className="text-sm font-bold text-slate-900">Catálogo de Licencias, Materiales y Equipamiento</h3>
          </div>
          <span className="text-xs font-semibold text-slate-500">{otherResources.length} recursos materiales/cloud</span>
        </div>

        <div className="divide-y divide-slate-100">
          {otherResources.map((res) => {
            const linkedActs = getLinkedActivities(res.id);
            const isExpanded = !!expandedResourceIds[res.id];
            const totalPlannedCost = (res.unitCost || 0) * (res.quantity || 1);

            return (
              <div key={res.id} className="p-5 hover:bg-slate-50/50 transition">
                <div
                  onClick={() => toggleResourceExpand(res.id)}
                  className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 cursor-pointer"
                >
                  <div className="flex items-center space-x-3">
                    <button className="text-slate-400 hover:text-slate-600">
                      {isExpanded ? <ChevronDown className="w-5 h-5 text-indigo-600" /> : <ChevronRight className="w-5 h-5" />}
                    </button>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                          {res.type}
                        </span>
                        <span className="text-sm font-bold text-slate-900">{res.name}</span>
                      </div>
                      <div className="flex items-center space-x-3 text-xs text-slate-500 mt-1">
                        <span>Valor: <strong>{formatCurrency(res.unitCost || 0)} / {res.unit || 'unidad'}</strong></span>
                        <span>•</span>
                        <span>Cantidad Adquirida: {res.quantity || 1} {res.unit}</span>
                        <span>•</span>
                        <span>Costo Total: <strong className="text-indigo-700 font-bold">{formatCurrency(totalPlannedCost)}</strong></span>
                      </div>
                    </div>
                  </div>

                  <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-200">
                    {linkedActs.length} {linkedActs.length === 1 ? 'actividad vinculada' : 'actividades vinculadas'}
                  </span>
                </div>

                {/* Actividades vinculadas */}
                {isExpanded && (
                  <div className="mt-4 ml-8 pl-4 border-l-2 border-indigo-100 space-y-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2">
                      Actividades donde se consume este recurso:
                    </span>
                    {linkedActs.length > 0 ? (
                      <div className="bg-slate-50 rounded-xl border border-slate-200 overflow-hidden">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-slate-100/70 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase">
                              <th className="py-2.5 px-3">Código</th>
                              <th className="py-2.5 px-3">Nombre de la Actividad</th>
                              <th className="py-2.5 px-3">Periodo</th>
                              <th className="py-2.5 px-3 text-center">Cantidad Asignada</th>
                              <th className="py-2.5 px-3 text-right">Costo Subtotal</th>
                              <th className="py-2.5 px-3 text-center">Avance</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {linkedActs.map(({ activity: act, quantity, plannedCost }) => (
                              <tr key={act.id} className="hover:bg-white transition">
                                <td className="py-2 px-3 font-bold text-slate-800">{act.code}</td>
                                <td className="py-2 px-3 font-semibold text-slate-900">{act.name}</td>
                                <td className="py-2 px-3 text-slate-500">
                                  {formatDisplayDate(act.startDate)} al {formatDisplayDate(act.endDate)}
                                </td>
                                <td className="py-2 px-3 text-center font-bold text-indigo-700">
                                  {quantity || 1} {res.unit}
                                </td>
                                <td className="py-2 px-3 text-right font-black text-slate-800">
                                  {formatCurrency(plannedCost)}
                                </td>
                                <td className="py-2 px-3 text-center font-bold text-blue-600">
                                  {act.progress}%
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">No asignado a actividades específicas aún.</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal: Crear Recurso */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center space-x-2">
              <Plus className="w-5 h-5 text-indigo-600" />
              <span>Registrar Nuevo Recurso</span>
            </h3>
            <form onSubmit={handleCreateResource} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Tipo de Recurso</label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as ResourceType)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  <option value="Profesional">Profesional (Recurso Humano)</option>
                  <option value="Licencia">Licencia de Software</option>
                  <option value="Material">Material</option>
                  <option value="Equipamiento">Equipamiento / Servidor</option>
                  <option value="Otro">Otro (Servicio / Consultoría)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Nombre / Título</label>
                <input
                  type="text"
                  required
                  placeholder="ej: Lic. Sofía Vega / Instancia BD AWS"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              {newType === 'Profesional' ? (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Especialidad</label>
                    <input
                      type="text"
                      placeholder="ej: Ingeniera DevOps / Diseñador UX"
                      value={newSpecialty}
                      onChange={(e) => setNewSpecialty(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Tarifa Valor Hora ($)</label>
                      <input
                        type="number"
                        min="1000"
                        value={newHourlyRate}
                        onChange={(e) => setNewHourlyRate(parseInt(e.target.value, 10) || 0)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Horas/Semana</label>
                      <input
                        type="number"
                        min="1"
                        max="60"
                        value={newWeeklyHours}
                        onChange={(e) => setNewWeeklyHours(parseInt(e.target.value, 10) || 40)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Unidad</label>
                    <input
                      type="text"
                      placeholder="mes, pack, un"
                      value={newUnit}
                      onChange={(e) => setNewUnit(e.target.value)}
                      className="w-full px-2 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Valor Unitario ($)</label>
                    <input
                      type="number"
                      min="1"
                      value={newUnitCost}
                      onChange={(e) => setNewUnitCost(parseInt(e.target.value, 10) || 0)}
                      className="w-full px-2 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Cantidad</label>
                    <input
                      type="number"
                      min="1"
                      value={newQuantity}
                      onChange={(e) => setNewQuantity(parseInt(e.target.value, 10) || 1)}
                      className="w-full px-2 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>
              )}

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
                  className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm"
                >
                  Guardar Recurso
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
