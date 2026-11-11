# Sistema de Planificación, Seguimiento, Gestión del Cambio y Backend Docker

**Asignatura:** Gestión de Proyectos de Software  
**Modalidad:** Proyecto Práctico Integrador 2  
**Tecnología Frontend:** React 18, TypeScript, Tailwind CSS, Vite, Motor CPM de Ruta Crítica y Persistencia Sincronizada.  
**Tecnología Backend:** Python 3.12, FastAPI, PostgreSQL 16 (en contenedores Docker), SQLAlchemy 2.0, pandas, openpyxl, Swagger UI interactivo.

---

## 1. Arquitectura del Backend y Contenedores Docker

El backend ha sido diseñado e implementado como un servicio modular empaquetado en contenedores Docker mediante `docker-compose`:

```
┌─────────────────────────────────┐
│     Frontend Web (Vite + React) │  ──> http://localhost:5173
│     - Panel Gantt CPM           │
│     - Recursos y Asignaciones   │
│     - Tablero Hitos             │
│     - Tablero Gestión Cambio    │
│     - Modal Carga/Descarga Excel│
└────────────────┬────────────────┘
                 │ REST API / JSON / Multipart File Upload
                 ▼
┌─────────────────────────────────┐
│     Backend FastAPI (Docker)    │  ──> http://localhost:8000
│     - Swagger UI (/docs)        │
│     - Endpoints de Proyecto     │
│     - Motor Excel/CSV openpyxl  │
│     - Recálculo de Consolidación│
└────────────────┬────────────────┘
                 │ SQLAlchemy (pool pre-ping)
                 ▼
┌─────────────────────────────────┐
│     PostgreSQL 16 (Docker)      │  ──> localhost:5432
│     - Base: gestion_proyectos   │
│     - Tablas relacionales       │
│     - Snapshot de estado íntegro│
│     - Volumen persistente pgdata│
└─────────────────────────────────┘
```

---

## 2. Importación y Exportación de Archivos (Excel / CSV)

Tal como solicitó el profesor, la plataforma cuenta con soporte integral para carga y descarga de proyectos:

1. **📥 Importar Archivo (Excel .xlsx o CSV):**
   - **Botón `Excel / CSV`** en la barra superior.
   - Permite arrastrar o seleccionar archivos `.xlsx` estructurados en pestañas o archivos `.csv` con la lista de actividades.
   - Parsea etapas, códigos de actividad, responsables, fechas, duraciones, progreso %, precedencias y recursos.
   - Actualiza automáticamente la base de datos PostgreSQL y refresca todos los paneles (Gantt, CPM, Recursos, Hitos y Cambio) en tiempo real.

2. **📤 Exportar Proyecto Completo:**
   - **Libro Excel Completo (.xlsx):** Genera un archivo con 9 hojas de cálculo profesionales:
     1. `1_Proyecto`: Datos generales, línea base y presupuesto.
     2. `2_Etapas`: Desglose de fases del proyecto.
     3. `3_Actividades`: Cronograma con columna de Ruta Crítica y celdas críticas resaltadas en rojo suave.
     4. `4_Subactividades`: Desglose de tercer nivel.
     5. `5_Recursos`: Tarifas horarias, horas semanales y costos unitarios.
     6. `6_Asignaciones`: Matriz de horas asignadas a cada actividad.
     7. `7_Hitos`: Fechas de entrega y bandera de certificación de cambio.
     8. `8_Gestión_Cambio`: Registro de solicitudes, etapas 1 a 10 y costos.
     9. `9_Precedencias`: Matriz de dependencias FS, SS, FF, SF con lag.
   - **Lista de Actividades (.csv):** Compatible con Microsoft Excel en español (punto y coma y BOM UTF-8).

3. **📄 Plantilla Oficial para el Profesor:**
   - Descarga directa de `Plantilla_Gestion_Proyecto.xlsx` con instrucciones, nombres de columnas estandarizados y ejemplos listos para ser completados por el docente o evaluador.

---

## 3. Instrucciones de Ejecución Rápida

### Opción A: Con Docker (Recomendada con PostgreSQL)

1. **Levantar la base de datos PostgreSQL y la API FastAPI:**
   ```bash
   docker-compose up -d
   ```
   *Esto iniciará la base de datos en el puerto `5432` y la API en el puerto `8000` con recarga en caliente.*

2. **Verificar documentación interactiva de la API:**
   - Swagger UI: [http://localhost:8000/docs](http://localhost:8000/docs)
   - Verificación de Salud: [http://localhost:8000/api/health](http://localhost:8000/api/health)

3. **Iniciar el Frontend:**
   ```bash
   npm run dev
   ```
   *Abre la aplicación en [http://localhost:5173](http://localhost:5173).*
   *El indicador superior mostrará: `🟢 PostgreSQL Docker`.*

### Opción B: Modo Local Offline (Sin Docker)
Si Docker no está activo, la aplicación detecta automáticamente la desconexión y conmuta a **Modo Local (Offline)** utilizando el almacenamiento local del navegador, permitiendo operar y exportar de forma transparente.

---

## 4. Endpoints Principales de la API REST

| Método | Endpoint | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Estado del backend y tipo de base de datos activa (PostgreSQL) |
| `GET` | `/api/project` | Obtiene el estado consolidado del proyecto desde PostgreSQL |
| `PUT` | `/api/project` | Guarda los cambios realizados en los paneles en PostgreSQL |
| `POST` | `/api/project/reset` | Restablece los datos al caso de prueba oficial de la rúbrica |
| `POST` | `/api/excel/import` | Sube un archivo Excel (.xlsx) o CSV y actualiza la base de datos |
| `GET` | `/api/excel/export` | Descarga el proyecto en formato Excel (.xlsx) con 9 hojas |
| `GET` | `/api/excel/export/csv` | Descarga la lista de actividades en formato CSV |
| `GET` | `/api/excel/template` | Descarga la plantilla oficial en blanco con instrucciones |

---

## 5. Resumen de Respuestas a Observaciones Docentes

1. **Relaciones entre Actividades:** Dependencias FS, SS, FF y SF con lag en días hábiles y prevención de ciclos en tiempo real.
2. **Vinculación de Recursos:** Recursos asignados con horas/costos en cada actividad y vista inversa de tareas asignadas en cada recurso con alerta de sobreasignación semanal (>40h).
3. **Tablero de Hitos:** Vinculación estricta con actividades requeridas e indicador de bloqueo de certificación.
4. **Hito de Gestión del Cambio:** Formalización del hito `HIT-06` vinculado al plan de adopción y solicitudes de cambio.
5. **Tablero de Gestión del Cambio:** Kanban de 5 columnas, Matriz de Riesgo 3x3 y 12 KPIs de Cambio.
6. **Ruta Crítica (CPM) en Gantt:** Cálculo algorítmico de holgura total y resaltado en rojo carmesí de actividades y flechas críticas.
7. **Backend y Carga Excel/CSV:** Arquitectura en contenedores Docker (FastAPI + PostgreSQL) con botones interactivos de importación, exportación y plantilla oficial.
