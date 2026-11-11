import { AppState } from '../types';
import { initialAppState } from '../data/initialData';

const STORAGE_KEY = 'SISTEMA_GESTION_PROYECTOS_V1';

export function loadAppState(): AppState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      // Validar integridad mínima
      if (parsed.projects && parsed.stages && parsed.activities) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Error al cargar datos de localStorage:', err);
  }
  return initialAppState;
}

export function saveAppState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('Error al guardar datos en localStorage:', err);
  }
}

export function resetAppState(): AppState {
  localStorage.removeItem(STORAGE_KEY);
  return initialAppState;
}

export function exportStateToJSON(state: AppState, filename = 'proyecto_gestion_backup.json'): void {
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(state, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute('download', filename);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

