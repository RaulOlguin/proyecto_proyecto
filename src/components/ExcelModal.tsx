import React, { useState, useRef } from 'react';
import {
  X,
  Upload,
  FileSpreadsheet,
  FileText,
  Download,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Database,
  ArrowRight,
  Layers,
  Calendar,
  Users,
  Flag,
  GitPullRequest
} from 'lucide-react';
import {
  uploadExcelOrCsv,
  getExportExcelUrl,
  getExportCsvUrl,
  getTemplateExcelUrl,
  ExcelImportResponse
} from '../services/api';
import { AppState } from '../types';

interface ExcelModalProps {
  isOpen: boolean;
  onClose: () => void;
  backendOnline: boolean;
  databaseType: string;
  onImportSuccess: (importedState: AppState, message: string) => void;
  onManualSaveToBackend: () => void;
}

export const ExcelModal: React.FC<ExcelModalProps> = ({
  isOpen,
  onClose,
  backendOnline,
  databaseType,
  onImportSuccess,
  onManualSaveToBackend
}) => {
  const [activeTab, setActiveTab] = useState<'import' | 'export' | 'template'>('import');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [importSummary, setImportSummary] = useState<ExcelImportResponse | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const ext = file.name.split('.').pop()?.toLowerCase();
      if (ext === 'xlsx' || ext === 'csv') {
        setSelectedFile(file);
        setErrorMsg(null);
        setImportSummary(null);
      } else {
        setErrorMsg('Por favor seleccione un archivo con formato .xlsx (Excel) o .csv.');
        setSelectedFile(null);
      }
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const ext = file.name.split('.').pop()?.toLowerCase();
      if (ext === 'xlsx' || ext === 'csv') {
        setSelectedFile(file);
        setErrorMsg(null);
        setImportSummary(null);
      } else {
        setErrorMsg('Por favor arrastre un archivo .xlsx o .csv válido.');
      }
    }
  };

  const handleUploadSubmit = async () => {
    if (!selectedFile) return;
    setIsUploading(true);
    setErrorMsg(null);
    try {
      const result = await uploadExcelOrCsv(selectedFile);
      setImportSummary(result);
      if (result.state) {
        onImportSuccess(result.state, result.message);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al comunicarse con el servidor.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Cabecera del Modal */}
        <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-white/10 rounded-xl backdrop-blur-md">
              <FileSpreadsheet className="w-6 h-6 text-emerald-300" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Importar y Exportar Proyecto (Excel / CSV)</h2>
              <div className="flex items-center space-x-2 mt-0.5">
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                  backendOnline ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30' : 'bg-amber-500/20 text-amber-200 border border-amber-400/30'
                }`}>
                  <Database className="w-3 h-3 mr-1" />
                  {backendOnline ? `Backend Docker Activo (${databaseType})` : 'Modo Navegador Local'}
                </span>
                <span className="text-xs text-blue-200">FastAPI REST + PostgreSQL</span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Pestañas internas */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6 pt-3 space-x-2">
          <button
            onClick={() => setActiveTab('import')}
            className={`flex items-center space-x-2 py-2.5 px-4 font-semibold text-sm rounded-t-xl transition ${
              activeTab === 'import'
                ? 'bg-white text-blue-700 border-t-2 border-blue-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Upload className="w-4 h-4" />
            <span>📥 Importar Archivo</span>
          </button>
          <button
            onClick={() => setActiveTab('export')}
            className={`flex items-center space-x-2 py-2.5 px-4 font-semibold text-sm rounded-t-xl transition ${
              activeTab === 'export'
                ? 'bg-white text-blue-700 border-t-2 border-blue-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Download className="w-4 h-4" />
            <span>📤 Exportar Proyecto</span>
          </button>
          <button
            onClick={() => setActiveTab('template')}
            className={`flex items-center space-x-2 py-2.5 px-4 font-semibold text-sm rounded-t-xl transition ${
              activeTab === 'template'
                ? 'bg-white text-blue-700 border-t-2 border-blue-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>📄 Plantilla para el Profesor</span>
          </button>
        </div>

        {/* Contenido de la pestaña activa */}
        <div className="p-6">
          {/* TAB 1: IMPORTAR */}
          {activeTab === 'import' && (
            <div className="space-y-5">
              {!backendOnline && (
                <div className="bg-amber-50 border border-amber-200 text-amber-800 p-3.5 rounded-xl flex items-start space-x-3 text-xs sm:text-sm">
                  <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Aviso de Backend:</span> El contenedor Docker en FastAPI (puerto 8000) no responde en este momento. Para importar archivos Excel o CSV en el servidor, asegúrese de ejecutar <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono">docker-compose up -d</code>.
                  </div>
                </div>
              )}

              {/* Zona de Drag & Drop */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition ${
                  selectedFile
                    ? 'border-emerald-500 bg-emerald-50/50'
                    : 'border-slate-300 hover:border-blue-500 hover:bg-slate-50'
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".xlsx, .csv"
                  className="hidden"
                />
                <div className="flex flex-col items-center">
                  <div className={`p-4 rounded-2xl mb-3 ${selectedFile ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-50 text-blue-600'}`}>
                    <Upload className="w-8 h-8" />
                  </div>
                  {selectedFile ? (
                    <div>
                      <p className="font-bold text-slate-800 text-base">{selectedFile.name}</p>
                      <p className="text-xs text-slate-500 mt-1">
                        {(selectedFile.size / 1024).toFixed(1)} KB — Listo para importar
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p className="font-bold text-slate-800 text-base">Haga clic o arrastre su archivo Excel (.xlsx) o CSV aquí</p>
                      <p className="text-xs text-slate-500 mt-1">Soporta libros multi-hoja (.xlsx) y listas planas de actividades (.csv)</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Error si ocurre */}
              {errorMsg && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3.5 rounded-xl flex items-center space-x-2 text-sm">
                  <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Resumen de importación exitosa */}
              {importSummary && importSummary.success && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 p-4 rounded-xl space-y-2">
                  <div className="flex items-center space-x-2 font-bold text-sm">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                    <span>{importSummary.message}</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-xs">
                    <div className="bg-white/80 p-2 rounded-lg border border-emerald-100">
                      <span className="text-slate-500 block">Actividades:</span>
                      <span className="font-bold text-slate-800 text-sm">{importSummary.importedActivities}</span>
                    </div>
                    <div className="bg-white/80 p-2 rounded-lg border border-emerald-100">
                      <span className="text-slate-500 block">Etapas:</span>
                      <span className="font-bold text-slate-800 text-sm">{importSummary.importedStages}</span>
                    </div>
                    <div className="bg-white/80 p-2 rounded-lg border border-emerald-100">
                      <span className="text-slate-500 block">Recursos:</span>
                      <span className="font-bold text-slate-800 text-sm">{importSummary.importedResources}</span>
                    </div>
                    <div className="bg-white/80 p-2 rounded-lg border border-emerald-100">
                      <span className="text-slate-500 block">Hitos:</span>
                      <span className="font-bold text-slate-800 text-sm">{importSummary.importedMilestones}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Acciones */}
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('template')}
                  className="text-xs text-blue-600 hover:text-blue-800 font-medium inline-flex items-center"
                >
                  <HelpCircle className="w-3.5 h-3.5 mr-1" />
                  ¿Cómo debe ser el formato del archivo? Ver plantilla
                </button>
                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 border border-slate-300 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 transition text-sm"
                  >
                    Cerrar
                  </button>
                  <button
                    type="button"
                    disabled={!selectedFile || isUploading || !backendOnline}
                    onClick={handleUploadSubmit}
                    className={`inline-flex items-center space-x-2 px-5 py-2 font-bold rounded-xl text-white shadow-sm transition text-sm ${
                      !selectedFile || isUploading || !backendOnline
                        ? 'bg-slate-300 cursor-not-allowed text-slate-500'
                        : 'bg-emerald-600 hover:bg-emerald-700'
                    }`}
                  >
                    {isUploading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-1" />
                        <span>Procesando...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Cargar y Sincronizar Proyecto</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: EXPORTAR */}
          {activeTab === 'export' && (
            <div className="space-y-4">
              <p className="text-sm text-slate-600">
                Seleccione el formato de exportación para guardar o compartir el proyecto con el profesor:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {/* Opción 1: Excel Completo */}
                <div className="border border-slate-200 rounded-2xl p-5 hover:border-emerald-500 hover:shadow-md transition bg-gradient-to-br from-white to-slate-50 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="p-2.5 bg-emerald-100 text-emerald-800 rounded-xl">
                        <FileSpreadsheet className="w-6 h-6" />
                      </div>
                      <span className="text-xs font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                        Recomendado
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-base">Libro Excel Completo (.xlsx)</h3>
                    <p className="text-xs text-slate-500 mt-1 mb-4 leading-relaxed">
                      Genera un archivo con 9 hojas estructuradas: Proyecto, Etapas, Actividades con Ruta Crítica CPM destacada en color rojo, Recursos, Asignaciones, Hitos, Gestión del Cambio y Precedencias.
                    </p>
                  </div>
                  <a
                    href={getExportExcelUrl()}
                    download
                    className="inline-flex items-center justify-center space-x-2 w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-sm transition text-sm"
                  >
                    <Download className="w-4 h-4" />
                    <span>Descargar Excel (.xlsx)</span>
                  </a>
                </div>

                {/* Opción 2: CSV Plano */}
                <div className="border border-slate-200 rounded-2xl p-5 hover:border-blue-500 hover:shadow-md transition bg-gradient-to-br from-white to-slate-50 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="p-2.5 bg-blue-100 text-blue-800 rounded-xl">
                        <FileText className="w-6 h-6" />
                      </div>
                      <span className="text-xs font-bold uppercase tracking-wider bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
                        CSV Delimitado
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-base">Lista de Actividades (.csv)</h3>
                    <p className="text-xs text-slate-500 mt-1 mb-4 leading-relaxed">
                      Exporta la matriz de actividades, responsables, fechas, duración, estado, holguras y costos en formato CSV delimitado por punto y coma con codificación UTF-8 BOM para Excel.
                    </p>
                  </div>
                  <a
                    href={getExportCsvUrl()}
                    download
                    className="inline-flex items-center justify-center space-x-2 w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-sm transition text-sm"
                  >
                    <Download className="w-4 h-4" />
                    <span>Descargar CSV (.csv)</span>
                  </a>
                </div>
              </div>

              {/* Botón para guardar cambios pendientes en la base de datos */}
              <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
                <div className="flex items-center space-x-2 text-xs text-slate-600">
                  <Database className="w-4 h-4 text-slate-400" />
                  <span>¿Hizo cambios en los paneles? Sincronícelos antes de exportar.</span>
                </div>
                <button
                  type="button"
                  onClick={onManualSaveToBackend}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl shadow-sm transition"
                >
                  Guardar Estado Actual en DB
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: PLANTILLA */}
          {activeTab === 'template' && (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 text-blue-900 p-4 rounded-xl flex items-start space-x-3">
                <FileSpreadsheet className="w-6 h-6 text-blue-700 flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="font-bold text-sm">Plantilla Oficial de Carga para el Profesor</h4>
                  <p className="text-xs text-blue-800 leading-relaxed">
                    Esta plantilla preconfigurada contiene los encabezados oficiales, ejemplos de actividades, asignación de costos y dependencias (FS, SS, FF, SF) para que cualquier proyecto pueda cargarse y evaluarse en segundos.
                  </p>
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-100 font-bold text-slate-700">
                    <tr>
                      <th className="py-2.5 px-3 text-left">Pestaña</th>
                      <th className="py-2.5 px-3 text-left">Contenido Obligatorio / Clave</th>
                      <th className="py-2.5 px-3 text-left">Ejemplo</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    <tr>
                      <td className="py-2 px-3 font-semibold text-blue-700">1_Proyecto</td>
                      <td className="py-2 px-3 text-slate-600">Código, Nombre, Presupuesto, Fechas</td>
                      <td className="py-2 px-3 text-slate-500 font-mono">PRJ-001 | 85.000.000</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 font-semibold text-blue-700">2_Etapas</td>
                      <td className="py-2 px-3 text-slate-600">Código (ET-01), Nombre, Orden</td>
                      <td className="py-2 px-3 text-slate-500 font-mono">ET-01 | Iniciación</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 font-semibold text-blue-700">3_Actividades</td>
                      <td className="py-2 px-3 text-slate-600">Código, Fechas, Duración, Progreso %, Predecesoras</td>
                      <td className="py-2 px-3 text-slate-500 font-mono">1.1 | 7 días | 100% | 1.0:FS:0</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 font-semibold text-blue-700">5_Recursos</td>
                      <td className="py-2 px-3 text-slate-600">Tipo, Nombre, Costo Hora, Horas Semanales</td>
                      <td className="py-2 px-3 text-slate-500 font-mono">Profesional | $50.000 | 40 hrs</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 font-semibold text-blue-700">7_Hitos</td>
                      <td className="py-2 px-3 text-slate-600">Código, Fecha, Es_Gestión_Cambio (SÍ/NO)</td>
                      <td className="py-2 px-3 text-slate-500 font-mono">HIT-06 | SÍ (Certificación)</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="pt-2 flex justify-end">
                <a
                  href={getTemplateExcelUrl()}
                  download
                  className="inline-flex items-center space-x-2 py-2.5 px-5 bg-gradient-to-r from-blue-700 to-indigo-700 hover:from-blue-800 hover:to-indigo-800 text-white font-bold rounded-xl shadow-md transition text-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>Descargar Plantilla Oficial (.xlsx)</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

