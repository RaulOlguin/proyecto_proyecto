import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  Clock,
  Users,
  GitPullRequest,
  ArrowRight,
  ShieldAlert,
  Play,
  RotateCcw,
  Layers,
  Zap,
  Flag
} from 'lucide-react';

interface DemoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRunDemoDuration: () => void;
  onRunDemoResources: () => void;
  onRunDemoApproveChange: () => void;
  onReset: () => void;
}

export const DemoModal: React.FC<DemoModalProps> = ({
  isOpen,
  onClose,
  onRunDemoDuration,
  onRunDemoResources,
  onRunDemoApproveChange,
  onReset
}) => {
  const [activeStep, setActiveStep] = useState<number>(1);
  const [executedSteps, setExecutedSteps] = useState<Record<number, boolean>>({});

  if (!isOpen) return null;

  const handleStep1 = () => {
    onRunDemoDuration();
    setExecutedSteps(prev => ({ ...prev, 1: true }));
    setActiveStep(2);
  };

  const handleStep2 = () => {
    onRunDemoResources();
    setExecutedSteps(prev => ({ ...prev, 2: true }));
    setActiveStep(3);
  };

  const handleStep3 = () => {
    onRunDemoApproveChange();
    setExecutedSteps(prev => ({ ...prev, 3: true }));
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 max-h-[90vh] overflow-y-auto">
        {/* Encabezado */}
        <div className="flex items-start justify-between border-b pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-gradient-to-tr from-amber-500 to-amber-600 rounded-2xl text-white shadow-md">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-900">
                  Rúbrica · Indicador 8 (50% de la Nota)
                </span>
              </div>
              <h2 className="text-lg font-black text-slate-900 mt-0.5">
                Asistente de Demostración para Evaluación Docente
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 font-bold p-1 rounded-lg"
          >
            ✕
          </button>
        </div>

        {/* Resumen de evidencia mínima exigida por la rúbrica */}
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2 flex items-center space-x-1.5">
            <Layers className="w-4 h-4 text-blue-600" />
            <span>Evidencia Mínima Verificada (Caso de Prueba Oficial):</span>
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
            <div className="flex items-center space-x-1.5 text-emerald-700 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>4 Etapas</span>
            </div>
            <div className="flex items-center space-x-1.5 text-emerald-700 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>12 Actividades</span>
            </div>
            <div className="flex items-center space-x-1.5 text-emerald-700 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>20 Subactividades</span>
            </div>
            <div className="flex items-center space-x-1.5 text-emerald-700 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>4 Dependencias (FS, SS, FF, SF)</span>
            </div>
            <div className="flex items-center space-x-1.5 text-emerald-700 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>5 Profesionales</span>
            </div>
            <div className="flex items-center space-x-1.5 text-emerald-700 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>4 Tipos de Recursos</span>
            </div>
            <div className="flex items-center space-x-1.5 text-emerald-700 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>6 Hitos (incluye Hito Cambio)</span>
            </div>
            <div className="flex items-center space-x-1.5 text-emerald-700 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>8 KPIs de Proyecto</span>
            </div>
            <div className="flex items-center space-x-1.5 text-emerald-700 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>5 Solicitudes de Cambio</span>
            </div>
            <div className="flex items-center space-x-1.5 text-emerald-700 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>12 KPIs de Cambio</span>
            </div>
            <div className="flex items-center space-x-1.5 text-emerald-700 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Tablero Gestión del Cambio</span>
            </div>
            <div className="flex items-center space-x-1.5 text-emerald-700 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Ruta Crítica (CPM) en Gantt</span>
            </div>
          </div>
        </div>

        {/* Las 3 Demostraciones Exigidas en la Evaluación */}
        <div className="space-y-4">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Demostraciones interactivas obligatorias de la rúbrica:
          </div>

          {/* Demostración 1 */}
          <div
            className={`p-4 rounded-2xl border transition ${
              executedSteps[1]
                ? 'bg-emerald-50/50 border-emerald-300'
                : activeStep === 1
                ? 'bg-blue-50/50 border-blue-300 ring-2 ring-blue-500/20'
                : 'bg-white border-slate-200'
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
                    1
                  </span>
                  <h4 className="text-sm font-bold text-slate-900">
                    Cambiar Duración de Actividad Predecesora y Ver Ruta Crítica
                  </h4>
                  {executedSteps[1] && (
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                      ✓ Ejecutado
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600">
                  <strong>Efecto evaluado:</strong> Incrementa la duración de la actividad <strong>1.1</strong> de 7 a 10 días. El motor topológico recalcula las sucesoras <strong>1.2</strong> y <strong>1.3</strong> en la <strong>Carta Gantt</strong> y actualiza en tiempo real las actividades y aristas de la <strong>Ruta Crítica (CPM)</strong> resaltadas en color rojo con holgura cero.
                </p>
              </div>

              <button
                onClick={handleStep1}
                className="flex-shrink-0 inline-flex items-center space-x-1.5 px-3 py-2 text-xs font-bold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Ejecutar Prueba 1</span>
              </button>
            </div>
          </div>

          {/* Demostración 2 */}
          <div
            className={`p-4 rounded-2xl border transition ${
              executedSteps[2]
                ? 'bg-emerald-50/50 border-emerald-300'
                : activeStep === 2
                ? 'bg-indigo-50/50 border-indigo-300 ring-2 ring-indigo-500/20'
                : 'bg-white border-slate-200'
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">
                    2
                  </span>
                  <h4 className="text-sm font-bold text-slate-900">
                    Modificar Asignación de Recursos y Activar Alerta de Sobredisponibilidad
                  </h4>
                  {executedSteps[2] && (
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                      ✓ Ejecutado
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600">
                  <strong>Efecto evaluado:</strong> Asigna horas extraordinarias a un profesional superando las 40 hrs semanales. Se dispara en tiempo real la <strong>Alerta de Sobreasignación Semanal</strong> y se despliega el listado completo de actividades vinculadas con cálculo de costos planificados y devengados.
                </p>
              </div>

              <button
                onClick={handleStep2}
                className="flex-shrink-0 inline-flex items-center space-x-1.5 px-3 py-2 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Ejecutar Prueba 2</span>
              </button>
            </div>
          </div>

          {/* Demostración 3 */}
          <div
            className={`p-4 rounded-2xl border transition ${
              executedSteps[3]
                ? 'bg-emerald-50/50 border-emerald-300'
                : activeStep === 3
                ? 'bg-purple-50/50 border-purple-300 ring-2 ring-purple-500/20'
                : 'bg-white border-slate-200'
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="w-5 h-5 rounded-full bg-purple-600 text-white text-xs font-bold flex items-center justify-center">
                    3
                  </span>
                  <h4 className="text-sm font-bold text-slate-900">
                    Aprobar Solicitud de Cambio e Impactar Tablero y Hito de Cambio
                  </h4>
                  {executedSteps[3] && (
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                      ✓ Ejecutado
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600">
                  <strong>Efecto evaluado:</strong> Aprueba la solicitud <strong>CR-003</strong> e impacta el presupuesto en $1.600.000. Observa la trazabilidad en el <strong>Tablero de Gestión del Cambio</strong> (Kanban, matriz 3x3 y KPIs) y la vinculación con el <strong>Hito HIT-06</strong>.
                </p>
              </div>

              <button
                onClick={handleStep3}
                className="flex-shrink-0 inline-flex items-center space-x-1.5 px-3 py-2 text-xs font-bold rounded-xl bg-purple-600 hover:bg-purple-700 text-white shadow-sm transition"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Ejecutar Prueba 3</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t pt-4">
          <button
            onClick={() => {
              onReset();
              setExecutedSteps({});
              setActiveStep(1);
            }}
            className="inline-flex items-center space-x-1 text-xs font-semibold text-rose-600 hover:text-rose-800 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restablecer Datos de Demostración</span>
          </button>

          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
          >
            Cerrar Asistente
          </button>
        </div>
      </div>
    </div>
  );
};
