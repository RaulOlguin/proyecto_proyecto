# 📘 Manual de Usuario y Operación del Sistema
## Sistema Integrado de Planificación, Carta Gantt (CPM), Recursos y Gestión del Cambio Organizacional

**Proyecto:** Plataforma Integral Impacto Eventos (Grupo 10)  
**Asignatura:** Gestión de Proyectos de Software — Proyecto Integrador 2  
**Destinatarios:** Equipo de desarrollo, usuarios y evaluación docente.

---

## 📑 Tabla de Contenidos
1. [Visión General y Arquitectura](#1-visión-general-y-arquitectura)
2. [Requisitos Previos y Cómo Ejecutar el Sistema](#2-requisitos-previos-y-cómo-ejecutar-el-sistema)
3. [Estructura del Proyecto y Archivos Clave](#3-estructura-del-proyecto-y-archivos-clave)
4. [Guía de Módulos y Paneles del Sistema](#4-guía-de-módulos-y-paneles-del-sistema)
   - 4.1 [Resumen del Proyecto (Overview)](#41-resumen-del-proyecto-overview)
   - 4.2 [Etapas y Actividades (EDT y Dependencias)](#42-etapas-y-actividades-edt-y-dependencias)
   - 4.3 [Carta Gantt con Ruta Crítica CPM](#43-carta-gantt-con-ruta-crítica-cpm)
   - 4.4 [Recursos y Alerta de Sobreasignación](#44-recursos-y-alerta-de-sobreasignación)
   - 4.5 [Tablero de Hitos y Vinculación de Tareas](#45-tablero-de-hitos-y-vinculación-de-tareas)
   - 4.6 [Tablero de Gestión del Cambio Organizacional](#46-tablero-de-gestión-del-cambio-organizacional)
   - 4.7 [Tableros de Control y KPIs](#47-tableros-de-control-y-kpis)
5. [Importación y Exportación en Excel (.xlsx) y CSV](#5-importación-y-exportación-en-excel-xlsx-y-csv)
6. [Asistente de Demostración para la Rúbrica Docente](#6-asistente-de-demostración-para-la-rúbrica-docente)
7. [Preguntas Frecuentes y Resolución de Problemas (FAQ)](#7-preguntas-frecuentes-y-resolución-de-problemas-faq)

---

## 1. Visión General y Arquitectura

El sistema es una solución empresarial moderna diseñada para responder a la totalidad de exigencias de la **Guía y Rúbrica del Proyecto Integrador 2**, subsanando las observaciones docentes:
- **Relaciones formales entre actividades:** Dependencias Fin a Inicio (FS), Inicio a Inicio (SS), Fin a Fin (FF) e Inicio a Fin (SF), con desfases (*lags*) y prevención algorítmica de dependencias circulares (ciclos DFS).
- **Vinculación bidireccional de recursos:** Recursos asignados con tarifas/horas dentro de cada actividad, y vista inversa de tareas asignadas en cada ficha de recurso con alerta de sobreasignación semanal (>40 horas).
- **Tablero de Hitos:** Cada hito exige el 100% de cumplimiento de sus actividades asociadas antes de poder certificarse.
- **Hito de Gestión del Cambio (`HIT-06`):** Hito formal dedicado a la adopción operativa, capacitación y mitigación de resistencia.
- **Tablero de Gestión del Cambio:** Flujo Kanban interactivo de 5 columnas, Matriz de Riesgo 3x3, las 10 etapas del cambio y 12 KPIs específicos.
- **Ruta Crítica CPM:** Cálculo matemático en tiempo real de *Early/Late dates*, holgura total (*slack*) y resaltado carmesí de actividades críticas en la Carta Gantt.
- **Backend Dockerizado:** API REST en FastAPI + Base de Datos PostgreSQL 16 persistente + Carga/Descarga en Excel (.xlsx) y CSV.

```
┌─────────────────────────────────┐
│     Frontend Web (Vite + React) │  ──> http://localhost:5173
│     - TypeScript, Tailwind CSS  │
│     - Motor CPM en TypeScript   │
│     - Sincronización en vivo    │
└────────────────┬────────────────┘
                 │ REST API / JSON / Multipart File
                 ▼
┌─────────────────────────────────┐
│     Backend FastAPI (Docker)    │  ──> http://localhost:8000
│     - Python 3.12, SQLAlchemy   │
│     - Motor Excel openpyxl      │
│     - Swagger Docs (/docs)      │
└────────────────┬────────────────┘
                 │ PostgreSQL Driver (psycopg2)
                 ▼
┌─────────────────────────────────┐
│     PostgreSQL 16 (Docker)      │  ──> localhost:5432
│     - BD: gestion_proyectos     │
│     - Volumen persistente pgdata│
└─────────────────────────────────┘
```

---

## 2. Requisitos Previos y Cómo Ejecutar el Sistema

### Requisitos en la Máquina:
1. **Docker Desktop** (para la base de datos PostgreSQL y la API FastAPI).
2. **Node.js** v18+ (instalado en el equipo para el frontend).
3. **Navegador web** moderno (Chrome, Edge, Firefox).

---

### Pasos para Ejecutar (Puesta en Marcha Rápida):

#### Paso 1: Levantar los contenedores de Docker (Base de Datos + Backend)
Abre una terminal PowerShell en la raíz del proyecto (`c:\Raul\gestion_proy`):
```powershell
docker-compose up -d
```
> **¿Qué hace esto?**  
> Inicia el contenedor de base de datos PostgreSQL en el puerto `5432` y el backend en FastAPI en el puerto `8000`. Si la base de datos está vacía, siembra automáticamente los datos iniciales del proyecto.

Para verificar que están corriendo correctamente:
```powershell
docker-compose ps
```
Ambos contenedores (`gestion_proy_db` y `gestion_proy_backend`) deben figurar en estado **`Up`**.

#### Paso 2: Iniciar la aplicación Frontend
En la misma terminal o en una nueva ventana:
```powershell
npm run dev
```
La terminal mostrará:
```text
  VITE v6.x.x  ready in 300 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

#### Paso 3: Abrir la Aplicación en el Navegador
- **Aplicación Web:** Abre [http://localhost:5173](http://localhost:5173).  
  *En la esquina superior izquierda verás el badge verde:* `🟢 PostgreSQL Docker`, lo que indica que el frontend está conectado a la base de datos.
- **Documentación Swagger de la API (opcional para el profesor):** Abre [http://localhost:8000/docs](http://localhost:8000/docs).

---

### ¿Y si no se dispone de Docker en algún momento?
El sistema cuenta con **Modo Local Offline Automático**: si Docker no está encendido, el frontend lo detecta, conmuta al almacenamiento local del navegador (`localStorage`) y muestra el indicador `🟠 Modo Local`. Todas las funciones interactivas, cálculos de CPM, KPIs y paneles siguen funcionando al 100%.

---

## 3. Estructura del Proyecto y Archivos Clave

```text
gestion_proy/
├── backend/                        # Backend FastAPI + Python
│   ├── app/
│   │   ├── main.py                 # Configuración de FastAPI y CORS
│   │   ├── database.py             # Conexión SQLAlchemy a PostgreSQL (con fallback SQLite)
│   │   ├── models.py               # Modelos de base de datos relacionales
│   │   ├── schemas.py              # Esquemas de validación Pydantic
│   │   ├── excel_service.py        # Motor de parseo y generación Excel (.xlsx) y CSV
│   │   ├── seed_data.json          # Datos base de la rúbrica
│   │   └── routers/
│   │       ├── project.py          # Endpoints CRUD de proyecto (/api/project)
│   │       └── excel.py            # Endpoints de Excel (/api/excel/import, export, template)
│   ├── Dockerfile                  # Imagen Docker de Python 3.12
│   └── requirements.txt            # Dependencias Python
├── src/                            # Frontend React + TypeScript
│   ├── components/                 # Componentes visuales
│   │   ├── Header.tsx              # Barra superior con selector de rol, Excel y estado
│   │   ├── GanttChart.tsx          # Carta Gantt interactiva con botón CPM y holguras
│   │   ├── StagesActivitiesView.tsx# Vista de etapas, precedencias y recursos
│   │   ├── ResourcesView.tsx       # Recursos, costos y alerta de sobreasignación
│   │   ├── MilestonesView.tsx      # Tablero de Hitos y verificación de bloqueo
│   │   ├── ChangeManagementView.tsx# Tablero Kanban, Matriz 3x3 y 10 etapas del cambio
│   │   ├── ExcelModal.tsx          # Ventana modal de carga/descarga Excel y CSV
│   │   └── DemoModal.tsx           # Asistente interactivo de demostración de rúbrica
│   ├── utils/
│   │   ├── ganttEngine.ts          # Motor algorítmico CPM (Ruta Crítica) y ciclos DFS
│   │   ├── costEngine.ts           # Cálculo de costos y sobreasignación semanal
│   │   └── kpiEngine.ts            # Motor de evaluación de los 20 KPIs en tiempo real
│   ├── services/
│   │   └── api.ts                  # Cliente HTTP para comunicación con el backend
│   └── App.tsx                     # Componente raíz y consolidación del estado
├── docker-compose.yml              # Orquestador Docker (PostgreSQL + Backend)
├── Carga_Impacto_Eventos_Grupo_10.xlsx # Planilla oficial formateada para carga directa
└── package.json                    # Dependencias de Node.js
```

---

## 4. Guía de Módulos y Paneles del Sistema

### 4.1 Resumen del Proyecto (Overview)
- **Ruta de acceso:** Pestaña **"Resumen"**.
- Muestra los datos de la ficha técnica: Código, Nombre del Proyecto, Gerente Responsable, Fechas de Inicio y Fin comprometidas, y Presupuesto Total.
- Gráficos de estado general:
  * Avance Físico Ponderado (%).
  * Costo Planificado vs. Costo Real Devengado.
  * Resumen de Hitos y Solicitudes de Cambio activas.

---

### 4.2 Etapas y Actividades (EDT y Dependencias)
- **Ruta de acceso:** Pestaña **"Etapas y Actividades"**.
- Desglosa las fases del proyecto con una jerarquía de 3 niveles: **Etapa ➔ Actividades ➔ Subactividades**.
- **Control de Avance (%):** Cada actividad posee un control deslizante o numérico para modificar su porcentaje de ejecución (0% = No iniciada, 1-99% = En progreso, 100% = Completada).
- **Gestión de Precedencias (Predecesoras y Sucesoras):**
  * Cada actividad muestra claramente las actividades de las cuales depende y a cuáles habilita.
  * Permite seleccionar el tipo de relación:
    - **FS (Fin a Inicio):** La sucesora inicia al terminar la predecesora.
    - **SS (Inicio a Inicio):** Ambas inician simultáneamente.
    - **FF (Fin a Fin):** Ambas terminan simultáneamente.
    - **SF (Inicio a Fin):** La sucesora no termina hasta que inicia la predecesora.
  * Campo **Lag (Desfase):** Días hábiles de anticipación o retraso.
  * **Prevención de Ciclos:** Si intentas crear una relación circular (ej. A depende de B y B depende de A), el motor topológico la bloquea con un aviso de advertencia.
- **Asignación de Recursos:** Botón `+ Vincular Recurso` para asignar profesionales (con horas estimadas) o licencias/equipos (con cantidades), calculando el costo subtotal en vivo.

---

### 4.3 Carta Gantt con Ruta Crítica CPM
- **Ruta de acceso:** Pestaña **"Carta Gantt (Ruta Crítica)"**.
- Despliega el cronograma visual con escala temporal día por día, saltando fines de semana y feriados.
- **Botón `[⚡ Mostrar Ruta Crítica (CPM)]`:**
  * Al activarlo, el algoritmo del Método de la Ruta Crítica (*Critical Path Method*) evalúa el cronograma hacia adelante (*Forward Pass*) y hacia atrás (*Backward Pass*).
  * Las actividades con **Holgura Total = 0** se iluminan en **Rojo Carmesí (#dc2626)** con borde vibrante.
  * Las flechas de precedencia críticas se tiñen de color rojo con mayor grosor.
  * La tabla izquierda despliega la columna **Holgura**: indica cuántos días de margen tiene una tarea antes de retrasar el proyecto (`0d (Crítica)` vs `5d holgura`).
  * Los **rombos amarillos** representan hitos de control en la línea temporal.

---

### 4.4 Recursos y Alerta de Sobreasignación
- **Ruta de acceso:** Pestaña **"Recursos y Asignaciones"**.
- Fichas individuales para cada recurso: Profesionales (tarifas por hora y horas semanales contratadas), Licencias, Materiales y Servicios.
- **Desglose de Tareas Asignadas:** Al hacer clic sobre cualquier recurso, se expande la lista de actividades en las que participa, indicando horas asignadas, fechas y costo devengado.
- **Alerta de Sobreasignación Semanal (>40 horas):**
  * Si a un profesional se le asignan tareas concurrentes que superan su jornada semanal máxima (ej. 40 horas semanales), el sistema emite una **Alerta Roja de Sobreasignación** indicando el exceso de horas y sugiriendo nivelación de recursos.

---

### 4.5 Tablero de Hitos y Vinculación de Tareas
- **Ruta de acceso:** Pestaña **"Tablero de Hitos"**.
- Contiene los hitos clave comprometidos con el cliente y el Directorio.
- **Actividades Vinculadas Requeridas:**
  * Cada tarjeta de hito contiene una tabla detallada con las actividades obligatorias para liberarlo.
  * Si alguna de las actividades asociadas no está al 100%, el hito muestra un semáforo ámbar: `⚠ Pendiente (Bloqueado por actividades incompletas)`.
  * Cuando todas las actividades alcanzan el 100%, el hito se desbloquea para certificación.
- **Hito de Gestión del Cambio (`HIT-06`):**
  * Destacado con badge púrpura especial.
  * Certifica la adopción del sistema en terreno, la capacitación del 100% de los productores y la mitigación del riesgo de resistencia operativa.

---

### 4.6 Tablero de Gestión del Cambio Organizacional
- **Ruta de acceso:** Pestaña **"Tablero Gestión del Cambio"**.
- Diseñado para responder a la gobernanza y control de cambios en la producción:
  1. **Tablero Kanban Interactivo (5 Columnas):**
     - `Registro / Abierto` ➔ `En Evaluación Técnica` ➔ `Aprobado por Comité CCB` ➔ `En Implementación` ➔ `Cerrado / Rechazado`.
     - Permite avanzar tarjetas entre etapas, ingresar justificaciones y aprobar cambios con un solo clic.
  2. **Matriz de Riesgo e Impacto 3x3:**
     - Cuadrícula visual de Probabilidad vs. Impacto donde se ubican las solicitudes para priorizar su atención.
  3. **Stepper de las 10 Etapas de Gestión del Cambio:**
     - Guía estructurada del ciclo de vida del cambio (Identificación, Evaluación de Impacto, Análisis Financiero, Decisión CCB, Comunicación, Capacitación, Implementación, Verificación UAT, Cierre y Lecciones Aprendidas).
  4. **Panel de los 12 KPIs de Cambio:**
     - Adopción de la App en Terreno, Reducción de Pérdidas de Inventario, Asistencia a Capacitaciones, Tiempo de Cotización, etc., con semáforos verde, amarillo y rojo.

---

### 4.7 Tableros de Control y KPIs
- **Tablero Seguimiento Proyecto:** Visión ejecutiva con gráficos de barras y líneas para el Directorio (avance real vs. planificado, curvas de costo SPI/CPI).
- **Gestión de KPIs:** Catálogo completo de los 20 indicadores del proyecto con fórmulas explicadas, periodicidad, umbrales de alerta y responsable.

---

## 5. Importación y Exportación en Excel (.xlsx) y CSV

El sistema cuenta con un modal de sincronización accesible desde el botón superior **`📊 Excel / CSV`**:

### A. Para Cargar un Proyecto (Importar):
1. Haz clic en **`📊 Excel / CSV`** en la cabecera.
2. En la pestaña **"📥 Importar Archivo"**, arrastra el archivo [`Carga_Impacto_Eventos_Grupo_10.xlsx`](file:///c:/Raul/gestion_proy/Carga_Impacto_Eventos_Grupo_10.xlsx) (o cualquier CSV de actividades).
3. Haz clic en **"Cargar y Sincronizar Proyecto"**.
4. El servidor procesará las etapas, actividades, dependencias, recursos e hitos, y actualizará la base de datos de inmediato.

### B. Para Descargar el Proyecto Actual (Exportar):
1. Abre el modal **`📊 Excel / CSV`** y ve a la pestaña **"📤 Exportar Proyecto"**.
2. **Descargar Excel (.xlsx):** Genera un libro Excel con 9 pestañas completas y las celdas de la ruta crítica coloreadas en rojo suave.
3. **Descargar CSV (.csv):** Genera la matriz de actividades delimitada por punto y coma con codificación UTF-8 BOM, lista para abrirse en Microsoft Excel sin problemas de tildes o caracteres especiales.

### C. Descargar Plantilla Oficial para el Profesor:
En la pestaña **"📄 Plantilla para el Profesor"** se puede descargar `Plantilla_Gestion_Proyecto.xlsx` limpia y documentada para que el docente pueda ingresar nuevos casos de prueba.

---

## 6. Asistente de Demostración para la Rúbrica Docente

Para defender el proyecto ante el profesor con éxito (representa el 50% de la evaluación presencial), se incluyó el botón dorado **`✨ Demostración Rúbrica`** en la barra superior.

Al hacer clic, se abre un asistente guiado con tres pruebas en vivo:
1. **Prueba 1 — Modificación de Duración y Ruta Crítica:**
   - Haz clic en *"Ejecutar Caso 1"*.
   - El sistema modifica la duración de una actividad en el camino crítico, recalcula las holguras en tiempo real y te redirige a la Carta Gantt para mostrar cómo se actualizan las fechas de término y la ruta crítica de inmediato.
2. **Prueba 2 — Asignación de Recursos y Alerta de Sobreasignación:**
   - Haz clic en *"Ejecutar Caso 2"*.
   - Asigna horas adicionales a un profesional hasta superar las 40 horas semanales y te lleva a la vista de Recursos para evidenciar la **Alerta Roja de Sobreasignación Semanal**.
3. **Prueba 3 — Aprobación de Cambio y Gobernanza:**
   - Haz clic en *"Ejecutar Caso 3"*.
   - Aprueba la solicitud `CR-003`, impacta el presupuesto en vivo y te muestra cómo el Tablero de Gestión del Cambio refleja el avance en el Kanban y en el Hito de Cambio `HIT-06`.

---

## 7. Preguntas Frecuentes y Resolución de Problemas (FAQ)

### ¿Qué comando inicia todo desde cero?
```powershell
# 1. En una terminal (inicia BD y Backend):
docker-compose up -d

# 2. En otra terminal (inicia Frontend):
npm run dev
```

### ¿Cómo sé si la base de datos PostgreSQL está conectada?
En la esquina superior izquierda del frontend aparecerá el badge verde **`🟢 PostgreSQL Docker`**. Si dice `🟠 Modo Local`, verifica que Docker Desktop esté encendido y ejecuta `docker-compose up -d`.

### ¿Dónde puedo ver la documentación interactiva de la API?
Ingresa a [http://localhost:8000/docs](http://localhost:8000/docs) en tu navegador para interactuar con Swagger UI y probar los endpoints en vivo.

### ¿Cómo restauro los datos si cometo un error en la presentación?
En la esquina superior derecha de la cabecera, haz clic en el botón circular **Restablecer datos** (`RotateCcw`). Esto reiniciará el proyecto al caso de prueba oficial de la rúbrica.

---

*Manual elaborado para el Grupo 10 — Proyecto Integrador 2.*

