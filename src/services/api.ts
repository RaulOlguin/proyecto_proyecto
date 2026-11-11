import { AppState, Project } from '../types';

const API_BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:8000';

export interface HealthCheckResponse {
  status: string;
  database: string;
  version: string;
}

export interface ExcelImportResponse {
  success: boolean;
  message: string;
  importedStages: number;
  importedActivities: number;
  importedSubactivities: number;
  importedResources: number;
  importedMilestones: number;
  importedPrecedences: number;
  importedChanges: number;
  state?: AppState;
}

/**
 * Comprueba si el backend en FastAPI / Docker está disponible y qué motor de base de datos usa.
 */
export async function checkBackendHealth(): Promise<{ online: boolean; database: string }> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2500);

    const res = await fetch(`${API_BASE_URL}/api/health`, {
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data: HealthCheckResponse = await res.json();
      return { online: true, database: data.database || 'PostgreSQL' };
    }
    return { online: false, database: 'Local' };
  } catch (err) {
    return { online: false, database: 'Local' };
  }
}

/**
 * Obtiene el estado consolidado del proyecto desde la base de datos PostgreSQL.
 */
export async function fetchProjectFromBackend(): Promise<AppState | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/project`);
    if (!res.ok) {
      throw new Error(`Error en el servidor: ${res.statusText}`);
    }
    const data: AppState = await res.json();
    return data;
  } catch (err) {
    console.warn('No se pudo conectar al backend. Operando en modo local.', err);
    return null;
  }
}

/**
 * Guarda los cambios realizados en el proyecto en la base de datos PostgreSQL.
 */
export async function saveProjectToBackend(state: AppState): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/project`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(state)
    });
    return res.ok;
  } catch (err) {
    console.warn('Error al guardar en backend:', err);
    return false;
  }
}

/**
 * Sube un archivo Excel (.xlsx) o CSV para actualizar el proyecto en la base de datos.
 */
export async function uploadExcelOrCsv(file: File): Promise<ExcelImportResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${API_BASE_URL}/api/excel/import`, {
    method: 'POST',
    body: formData
  });

  if (!res.ok) {
    let errorMsg = 'Error al procesar el archivo en el servidor.';
    try {
      const errJson = await res.json();
      if (errJson.detail) errorMsg = errJson.detail;
    } catch (_) {}
    throw new Error(errorMsg);
  }

  const data: ExcelImportResponse = await res.json();
  return data;
}

/**
 * Retorna las URLs directas para descarga de archivos generados por el backend.
 */
export function getExportExcelUrl(): string {
  return `${API_BASE_URL}/api/excel/export`;
}

export function getExportCsvUrl(): string {
  return `${API_BASE_URL}/api/excel/export/csv`;
}

export function getTemplateExcelUrl(): string {
  return `${API_BASE_URL}/api/excel/template`;
}
