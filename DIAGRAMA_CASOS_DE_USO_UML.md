# 📋 Especificación del Diagrama de Casos de Uso UML
## Sistema Integrado de Planificación, Carta Gantt (CPM), Recursos y Gestión del Cambio Organizacional

**Proyecto:** Plataforma Integral Impacto Eventos (Grupo 10)  
**Asignatura:** Gestión de Proyectos de Software — Proyecto Integrador 2

---

## 1. Diagrama de Casos de Uso (UML)

```mermaid
flowchart LR
    classDef actorStyle fill:#1E3A8A,stroke:#1D4ED8,stroke-width:2px,color:#FFFFFF,font-weight:bold;
    classDef ucStyle fill:#EFF6FF,stroke:#2563EB,stroke-width:1.5px,color:#1E3A8A;
    classDef sysUcStyle fill:#F5F3FF,stroke:#7C3AED,stroke-width:1.5px,color:#5B21B6;
    classDef extUcStyle fill:#FEF3C7,stroke:#D97706,stroke-width:1.5px,color:#78350F;

    %% Actores del Negocio
    subgraph Actores["Actores del Negocio"]
        direction TB
        Admin["👤 Administrador<br/>(Project Manager)"]:::actorStyle
        User["👤 Usuario de Proyecto<br/>(Equipo / Operaciones)"]:::actorStyle
    end

    %% Límite del Sistema
    subgraph Sistema["«Sistema» Plataforma Integral de Gestión de Proyectos y Gestión del Cambio"]
        direction TB
        
        %% Módulo 1: Cronograma y EDT
        subgraph ModCronograma["1. Gestión de Cronograma, EDT y Ruta Crítica"]
            CU01(["CU-01: Planificar Etapas y Actividades (EDT)"]):::ucStyle
            CU02(["CU-02: Definir Dependencias (FS, SS, FF, SF + Lag)"]):::ucStyle
            CU03(["CU-03: Visualizar Carta Gantt Interactiva"]):::ucStyle
            CU04(["CU-04: Calcular y Visualizar Ruta Crítica (CPM)"]):::ucStyle
            CU05(["CU-05: Validar y Prevenir Ciclos Circulares"]):::sysUcStyle
            CU06(["CU-06: Actualizar Avance Físico (%) de Actividad"]):::ucStyle
        end

        %% Módulo 2: Recursos
        subgraph ModRecursos["2. Gestión y Nivelación de Recursos"]
            CU07(["CU-07: Gestionar Catálogo de Recursos y Tarifas"]):::ucStyle
            CU08(["CU-08: Asignar Recursos a Actividades con Horas/Costos"]):::ucStyle
            CU09(["CU-09: Monitorear Alerta de Sobreasignación (>40h/sem)"]):::sysUcStyle
            CU10(["CU-10: Consultar Actividades y Horas Asignadas"]):::ucStyle
        end

        %% Módulo 3: Hitos y Gobernanza del Cambio
        subgraph ModHitosCambio["3. Hitos y Gobernanza del Cambio Organizacional"]
            CU11(["CU-11: Gestionar y Certificar Hitos"]):::ucStyle
            CU12(["CU-12: Certificar Hito de Gestión del Cambio (HIT-06)"]):::ucStyle
            CU13(["CU-13: Registrar Solicitud de Cambio (In-situ / Terreno)"]):::ucStyle
            CU14(["CU-14: Evaluar y Aprobar Cambios en Tablero Kanban (CCB)"]):::ucStyle
            CU15(["CU-15: Analizar Riesgo e Impacto en Matriz 3x3"]):::ucStyle
            CU16(["CU-16: Monitorear Cuadro de Mando (20 KPIs Proyecto y Cambio)"]):::ucStyle
        end

        %% Módulo 4: Persistencia e Intercambio de Archivos
        subgraph ModArchivos["4. Intercambio de Datos (Excel / CSV)"]
            CU17(["CU-17: Importar Proyecto desde Excel (.xlsx) o CSV"]):::extUcStyle
            CU18(["CU-18: Exportar Proyecto a Libro Excel (9 Hojas con CPM)"]):::extUcStyle
            CU19(["CU-19: Descargar Plantilla Oficial de Carga"]):::extUcStyle
            CU20(["CU-20: Sincronizar Cambios con Base de Datos PostgreSQL"]):::sysUcStyle
        end
    end

    %% Relaciones Administrador (Project Manager)
    Admin --> CU01
    Admin --> CU02
    Admin --> CU03
    Admin --> CU04
    Admin --> CU07
    Admin --> CU08
    Admin --> CU11
    Admin --> CU12
    Admin --> CU14
    Admin --> CU15
    Admin --> CU16
    Admin --> CU17
    Admin --> CU18
    Admin --> CU19

    %% Relaciones Usuario de Proyecto (Equipo / Operaciones)
    User --> CU03
    User --> CU06
    User --> CU10
    User --> CU13
    User --> CU16
    User --> CU18

    %% Relaciones include / extend del sistema
    CU02 -.->|«include»| CU05
    CU04 -.->|«include»| CU03
    CU08 -.->|«include»| CU09
    CU12 -.->|«include»| CU11
    CU14 -.->|«extend»| CU15
    CU17 -.->|«include»| CU20
    CU01 -.->|«include»| CU20
    CU08 -.->|«include»| CU20
    CU14 -.->|«include»| CU20
```

---

## 2. Descripción de Actores del Negocio

| Actor | Tipo | Rol y Responsabilidad en el Sistema |
| :--- | :--- | :--- |
| **Administrador (Project Manager)** | Primario (Humano) | Líder y director del proyecto con privilegios de gestión total: estructura las fases y actividades (EDT), define la lógica de precedencias, asigna recursos humanos y técnicos, preside el Comité de Control de Cambios (CCB), certifica hitos contractuales y administra la importación/exportación de archivos oficiales. |
| **Usuario de Proyecto (Equipo / Operaciones)** | Primario (Humano) | Integrante del equipo de trabajo (desarrolladores, analistas, líderes de bodega, productores en terreno): actualiza el avance porcentual de sus actividades, consulta el cronograma en la Carta Gantt, revisa horas asignadas y registra requerimientos o solicitudes de cambio in-situ. |
| **Motor Topológico y CPM (Sistema)** | Secundario (Automático) | Subsistema algorítmico interno que calcula automáticamente las fechas tempranas/tardías, identifica la Ruta Crítica ($Holgura = 0$), detecta ciclos circulares y valida la jornada laboral semanal (>40 horas). |

---

## 3. Matriz Detallada de Casos de Uso por Módulo

### Módulo 1: Gestión de Cronograma, EDT y Ruta Crítica
- **CU-01: Planificar Etapas y Actividades (EDT):** Permite al Administrador crear, modificar, jerarquizar y ordenar las etapas y actividades del proyecto.
- **CU-02: Definir Dependencias (FS, SS, FF, SF + Lag):** Configuración de relaciones de precedencia entre tareas con días hábiles de desfase (*lag*).
- **CU-03: Visualizar Carta Gantt Interactiva:** Despliegue temporal de barras, saltando fines de semana y feriados legales, accesible para todos los roles.
- **CU-04: Calcular y Visualizar Ruta Crítica (CPM):** Ejecución del algoritmo CPM (*Forward/Backward pass*) que destaca en rojo carmesí las tareas con holgura cero.
- **CU-05: Validar y Prevenir Ciclos Circulares («include» de CU-02):** Algoritmo DFS que detecta y bloquea cualquier dependencia cíclica antes de registrarla.
- **CU-06: Actualizar Avance Físico (%) de Actividad:** Permite al Usuario de Proyecto reportar el avance porcentual (0% a 100%) de las actividades bajo su responsabilidad.

### Módulo 2: Gestión y Nivelación de Recursos
- **CU-07: Gestionar Catálogo de Recursos y Tarifas:** Registro de profesionales (tarifas/hora y disponibilidad semanal), licencias, hardware y servicios externos.
- **CU-08: Asignar Recursos a Actividades con Horas/Costos:** Vinculación de recursos a tareas específicas calculando los costos devengados.
- **CU-09: Monitorear Alerta de Sobreasignación (>40h/sem) («include» de CU-08):** Supervisión algorítmica de la carga semanal; dispara alerta si un profesional supera las 40 horas en tareas concurrentes.
- **CU-10: Consultar Actividades y Horas Asignadas:** Vista personalizada para el Usuario de Proyecto donde inspecciona sus tareas y horas presupuestadas.

### Módulo 3: Hitos y Gobernanza del Cambio Organizacional
- **CU-11: Gestionar y Certificar Hitos:** Seguimiento a metas contractuales con verificación de actividades vinculadas (bloqueo si están incompletas).
- **CU-12: Certificar Hito de Gestión del Cambio (HIT-06) («include» de CU-11):** Certificación formal de la adopción del sistema, capacitación del 100% de usuarios y mitigación de resistencia.
- **CU-13: Registrar Solicitud de Cambio (In-situ / Terreno):** Registro de nuevos requerimientos de clientes o ajustes operativos con justificación y prioridad.
- **CU-14: Evaluar y Aprobar Cambios en Tablero Kanban (CCB):** Flujo de 5 columnas del Comité de Control de Cambios para autorizar e impactar cronograma y presupuesto.
- **CU-15: Analizar Riesgo e Impacto en Matriz 3x3 («extend» de CU-14):** Evaluación visual de Probabilidad vs. Impacto para priorizar solicitudes de cambio.
- **CU-16: Monitorear Cuadro de Mando (20 KPIs):** Consulta de indicadores de gestión operativa, financiera (SPI, CPI) y de adopción del cambio.

### Módulo 4: Persistencia e Intercambio de Archivos
- **CU-17: Importar Proyecto desde Excel (.xlsx) o CSV:** Carga de datos estructurados hacia el backend en FastAPI y la base de datos PostgreSQL en Docker.
- **CU-18: Exportar Proyecto a Libro Excel (9 Hojas con CPM):** Generación de reporte completo en formato Excel profesional y CSV delimitado.
- **CU-19: Descargar Plantilla Oficial de Carga:** Obtención de la plantilla preconfigurada con instrucciones y ejemplos.
- **CU-20: Sincronizar Cambios con Base de Datos PostgreSQL («include»):** Persistencia automática y transaccional en el contenedor Docker `gestion_proy_db`.
