import React from 'react';
import { UserRole, Project } from '../types';
import {
  FolderKanban,
  Users,
  CalendarDays,
  Shield,
  Layers,
  Flag,
  Gauge,
  GitPullRequest,
  BarChart3,
  Sparkles,
  Download,
  RotateCcw,
  FileSpreadsheet,
  Database
} from 'lucide-react';

interface HeaderProps {
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  activeTab: string;
  onTabChange: (tab: string) => void;
  project: Project;
  onOpenDemo: () => void;
  onExport: () => void;
  onReset: () => void;
  onOpenExcelModal: () => void;
  backendOnline: boolean;
  databaseType: string;
}

export const Header: React.FC<HeaderProps> = ({
  currentRole,
  onRoleChange,
  activeTab,
  onTabChange,
  project,
  onOpenDemo,
  onExport,
  onReset,
  onOpenExcelModal,
  backendOnline,
  databaseType
}) => {
  const tabs = [
    { id: 'overview', label: 'Resumen', icon: FolderKanban },
    { id: 'stages', label: 'Etapas y Actividades', icon: Layers },
    { id: 'gantt', label: 'Carta Gantt (Ruta Crítica)', icon: CalendarDays },
    { id: 'resources', label: 'Recursos y Asignaciones', icon: Users },
    { id: 'milestones', label: 'Tablero de Hitos', icon: Flag },
    { id: 'changes', label: 'Tablero Gestión del Cambio', icon: GitPullRequest },
    { id: 'dash-project', label: 'Tablero Seguimiento Proyecto', icon: BarChart3 },
    { id: 'kpis', label: 'Gestión de KPIs', icon: Gauge },
  ];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
      {/* Barra superior con título, rol y botones de acción rápida */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo y título */}
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-tr from-blue-700 to-indigo-600 p-2.5 rounded-xl shadow-md text-white">
              <FolderKanban className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold uppercase tracking-wider bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
                  {project.code}
                </span>
                <span className="text-xs text-slate-500 font-medium">Gestión de Proyectos de Software</span>
                {/* Indicador de estado del Backend Docker / PostgreSQL */}
                <div
                  className={`hidden sm:inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-xs font-medium border ${
                    backendOnline
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}
                  title={
                    backendOnline
                      ? `Conectado a FastAPI Backend y base de datos ${databaseType} en Docker`
                      : 'Backend Docker desconectado. Modo offline local.'
                  }
                >
                  <span className={`w-2 h-2 rounded-full ${backendOnline ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                  <span>{backendOnline ? `${databaseType} Docker` : 'Modo Local'}</span>
                </div>
              </div>
              <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate max-w-md sm:max-w-xl">
                {project.name}
              </h1>
            </div>
          </div>

          {/* Acciones de la barra */}
          <div className="flex items-center space-x-2.5">
            {/* Botón Importar / Exportar Excel & CSV */}
            <button
              onClick={onOpenExcelModal}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition"
              title="Cargar o descargar datos en Excel (.xlsx) o CSV"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-200" />
              <span>Excel / CSV</span>
            </button>

            {/* Botón de Demostración Caso de Prueba (Rúbrica) */}
            <button
              onClick={onOpenDemo}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-sm transition"
              title="Guía interactiva para cumplir la demostración de la rúbrica"
            >
              <Sparkles className="w-4 h-4 text-amber-200 animate-pulse" />
              <span className="hidden sm:inline">Demostración Rúbrica</span>
              <span className="sm:hidden">Rúbrica</span>
            </button>

            {/* Selector de Rol */}
            <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200">
              <button
                onClick={() => onRoleChange('admin')}
                className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition ${
                  currentRole === 'admin'
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Shield className="w-3.5 h-3.5 text-blue-600" />
                <span>Admin</span>
              </button>
              <button
                onClick={() => onRoleChange('project_user')}
                className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition ${
                  currentRole === 'project_user'
                    ? 'bg-white text-emerald-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Users className="w-3.5 h-3.5 text-emerald-600" />
                <span>Usuario</span>
              </button>
            </div>

            {/* Exportar JSON */}
            <button
              onClick={onExport}
              className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
              title="Exportar respaldo de datos a JSON"
            >
              <Download className="w-4 h-4" />
            </button>

            {/* Restablecer datos */}
            <button
              onClick={() => {
                if (window.confirm('¿Desea restablecer todos los datos al caso de prueba inicial de la rúbrica?')) {
                  onReset();
                }
              }}
              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
              title="Restablecer caso de prueba oficial"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Barra de pestañas */}
        <div className="flex space-x-1 overflow-x-auto py-1 scrollbar-none border-t border-slate-100">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center space-x-2 py-2 px-3.5 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 font-semibold border-b-2 border-blue-600 rounded-b-none'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
