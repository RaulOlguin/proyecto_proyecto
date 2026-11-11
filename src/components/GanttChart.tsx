import React, { useState, useMemo } from 'react';
import { Stage, Activity, Subactivity, Milestone, Precedence } from '../types';
import { parseISODate, formatISODate, formatDisplayDate, isDateOverdue } from '../utils/dateUtils';
import { computeCriticalPath } from '../utils/ganttEngine';
import {
  CalendarDays,
  ZoomIn,
  ZoomOut,
  Sliders,
  AlertTriangle,
  Flag,
  ArrowRight,
  Layers,
  ChevronDown,
  ChevronRight,
  Zap,
  Users,
  Clock,
  Sparkles
} from 'lucide-react';

interface GanttChartProps {
  stages: Stage[];
  activities: Activity[];
  subactivities: Subactivity[];
  milestones: Milestone[];
  precedences: Precedence[];
  onUpdateActivityProgress?: (id: string, progress: number) => void;
  onUpdateActivityDuration?: (id: string, duration: number) => void;
}

export const GanttChart: React.FC<GanttChartProps> = ({
  stages,
  activities,
  subactivities,
  milestones,
  precedences,
  onUpdateActivityProgress,
  onUpdateActivityDuration
}) => {
  const [scale, setScale] = useState<'day' | 'week' | 'month'>('day');
  const [showCriticalPath, setShowCriticalPath] = useState<boolean>(true);
  const [selectedItem, setSelectedItem] = useState<Activity | null>(null);

  // Calcular la Ruta Crítica (CPM)
  const {
    activitiesWithCPM,
    criticalActivityIds,
    criticalPrecedenceIds,
    criticalPathDuration
  } = useMemo(() => {
    return computeCriticalPath(activities, precedences);
  }, [activities, precedences]);

  // Usar activitiesWithCPM para tener el cálculo de holgura y estado crítico
  const activitiesToRender = activitiesWithCPM;

  // Determinar rango global de fechas
  const { minDate, maxDate, totalDays, datesList } = useMemo(() => {
    let minD = new Date(2026, 9, 1); // 1 Oct 2026
    let maxD = new Date(2026, 11, 31); // 31 Dec 2026

    activitiesToRender.forEach(a => {
      const s = parseISODate(a.startDate);
      const e = parseISODate(a.endDate);
      if (s < minD) minD = new Date(s);
      if (e > maxD) maxD = new Date(e);
    });

    // Añadir margen
    const start = new Date(minD);
    start.setDate(start.getDate() - 3);
    const end = new Date(maxD);
    end.setDate(end.getDate() + 5);

    const diffTime = Math.abs(end.getTime() - start.getTime());
    const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    const list: Date[] = [];
    const cur = new Date(start);
    for (let i = 0; i < days; i++) {
      list.push(new Date(cur));
      cur.setDate(cur.getDate() + 1);
    }

    return { minDate: start, maxDate: end, totalDays: days, datesList: list };
  }, [activitiesToRender]);

  const dayWidth = scale === 'day' ? 36 : scale === 'week' ? 16 : 6;
  const rowHeight = 44;
  const headerHeight = 56;
  const leftColWidth = 380; // Ampliado para mostrar holgura y predecesoras

  // Función para obtener la posición X dado un string YYYY-MM-DD
  const getX = (dateStr: string) => {
    const d = parseISODate(dateStr);
    const diffTime = d.getTime() - minDate.getTime();
    const days = diffTime / (1000 * 60 * 60 * 24);
    return Math.max(0, days * dayWidth);
  };

  // Crear filas jerárquicas planas para el renderizado
  const rows = useMemo(() => {
    const list: {
      type: 'stage' | 'activity' | 'subactivity';
      item: any;
      stageId: string;
      activityId?: string;
      rowIndex: number;
    }[] = [];

    let rIdx = 0;
    stages.forEach(st => {
      list.push({ type: 'stage', item: st, stageId: st.id, rowIndex: rIdx++ });
      const stActs = activitiesToRender.filter(a => a.stageId === st.id);
      stActs.forEach(act => {
        list.push({ type: 'activity', item: act, stageId: st.id, activityId: act.id, rowIndex: rIdx++ });
        const actSubs = subactivities.filter(s => s.activityId === act.id);
        actSubs.forEach(sub => {
          list.push({ type: 'subactivity', item: sub, stageId: st.id, activityId: act.id, rowIndex: rIdx++ });
        });
      });
    });

    return list;
  }, [stages, activitiesToRender, subactivities]);

  // Mapa de posición Y para cada actividad (para flechas)
  const actYMap = useMemo(() => {
    const map = new Map<string, number>();
    rows.forEach((r) => {
      if (r.type === 'activity') {
        map.set(r.item.id, r.rowIndex * rowHeight + rowHeight / 2);
      }
    });
    return map;
  }, [rows, rowHeight]);

  // Mapa de posición X final e inicial para actividades
  const actXMap = useMemo(() => {
    const map = new Map<string, { startX: number; endX: number }>();
    activitiesToRender.forEach(a => {
      const sX = getX(a.startDate);
      const eX = getX(a.endDate) + dayWidth;
      map.set(a.id, { startX: sX, endX: eX });
    });
    return map;
  }, [activitiesToRender, dayWidth, minDate]);

  return (
    <div className="space-y-4">
      {/* Barra de herramientas de la Carta Gantt */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <CalendarDays className="w-5 h-5 text-blue-600" />
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Carta Gantt Interactiva con Ruta Crítica (CPM)
            </h2>
            {showCriticalPath && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-black uppercase bg-rose-100 text-rose-800 border border-rose-300 animate-pulse flex items-center space-x-1">
                <Zap className="w-3.5 h-3.5 text-rose-600 fill-rose-600" />
                <span>Ruta Crítica Activa</span>
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">
            Cálculo de fechas tempranas/tardías (ES/EF/LS/LF), <strong>Holgura (Slack)</strong>, flechas de precedencia (FS, SS, FF, SF), hitos romboidales y recursos asignados.
          </p>
        </div>

        {/* Controles: Ruta Crítica y Escala */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Botón Switch Ruta Crítica */}
          <button
            onClick={() => setShowCriticalPath(!showCriticalPath)}
            className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition shadow-sm ${
              showCriticalPath
                ? 'bg-rose-600 hover:bg-rose-700 text-white ring-2 ring-rose-400'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
            title="Activar/desactivar resaltado visual de la Ruta Crítica"
          >
            <Zap className={`w-3.5 h-3.5 ${showCriticalPath ? 'text-white fill-white' : 'text-slate-500'}`} />
            <span>{showCriticalPath ? 'Ocultar Ruta Crítica' : 'Mostrar Ruta Crítica (CPM)'}</span>
          </button>

          {/* Escala de visualización */}
          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold text-slate-500">Escala:</span>
            <div className="bg-slate-100 p-1 rounded-lg flex space-x-1 border border-slate-200">
              <button
                onClick={() => setScale('day')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition ${
                  scale === 'day' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Días
              </button>
              <button
                onClick={() => setScale('week')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition ${
                  scale === 'week' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Semanas
              </button>
              <button
                onClick={() => setScale('month')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition ${
                  scale === 'month' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Meses
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Banner Informativo de la Ruta Crítica (Exigencia del Profesor) */}
      {showCriticalPath && (
        <div className="bg-gradient-to-r from-rose-50 via-red-50 to-amber-50 p-3.5 rounded-xl border border-rose-200 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
          <div className="flex items-center space-x-2.5">
            <span className="p-2 bg-rose-600 text-white rounded-lg shadow-sm">
              <Zap className="w-4 h-4 fill-white" />
            </span>
            <div>
              <span className="font-black text-rose-950 uppercase tracking-wider block">
                Método de la Ruta Crítica (CPM): {criticalPathDuration} días hábiles de duración total
              </span>
              <span className="text-rose-800">
                Las actividades resaltadas en <strong>Rojo Carmesí</strong> tienen <strong>Holgura = 0 días</strong>. Cualquier atraso en ellas desplazará la fecha final del proyecto.
              </span>
            </div>
          </div>

          <div className="text-right flex-shrink-0">
            <span className="text-rose-900 font-bold bg-white px-2.5 py-1 rounded-md border border-rose-300">
              {criticalActivityIds.size} de {activities.length} actividades son Críticas
            </span>
          </div>
        </div>
      )}

      {/* Contenedor principal del Gantt */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        <div className="flex overflow-x-auto scrollbar-thin">
          {/* Columna Izquierda: Nombres, Códigos, Holgura y Predecesoras (Fija) */}
          <div
            className="flex-shrink-0 bg-slate-50/95 border-r border-slate-200 z-10 select-none"
            style={{ width: `${leftColWidth}px` }}
          >
            {/* Header columna izquierda */}
            <div
              className="px-4 py-3 border-b border-slate-200 font-bold text-xs uppercase tracking-wider text-slate-600 grid grid-cols-12 items-center"
              style={{ height: `${headerHeight}px` }}
            >
              <span className="col-span-6">Elemento / Tarea</span>
              <span className="col-span-3 text-center">Holgura</span>
              <span className="col-span-3 text-right">Avance</span>
            </div>

            {/* Filas izquierda */}
            {rows.map((row) => {
              if (row.type === 'stage') {
                const st = row.item as Stage;
                return (
                  <div
                    key={`left-stg-${st.id}`}
                    className="px-4 flex items-center justify-between bg-slate-100/90 border-b border-slate-200 font-bold text-xs text-slate-800"
                    style={{ height: `${rowHeight}px` }}
                  >
                    <div className="flex items-center space-x-2 truncate">
                      <span className="px-1.5 py-0.5 bg-blue-100 text-blue-800 rounded text-[10px] font-black">
                        {st.code}
                      </span>
                      <span className="truncate">{st.name}</span>
                    </div>
                  </div>
                );
              } else if (row.type === 'activity') {
                const act = row.item as Activity;
                const isOverdue = isDateOverdue(act.endDate, act.progress);
                const isCrit = showCriticalPath && act.isCritical;
                const actPreds = precedences.filter(p => p.successorId === act.id);

                return (
                  <div
                    key={`left-act-${act.id}`}
                    onClick={() => setSelectedItem(act)}
                    className={`px-4 pl-6 grid grid-cols-12 items-center hover:bg-blue-50/70 cursor-pointer border-b border-slate-100 text-xs transition ${
                      isCrit ? 'bg-rose-50/40 font-semibold' : 'text-slate-700'
                    }`}
                    style={{ height: `${rowHeight}px` }}
                  >
                    {/* Código y Nombre */}
                    <div className="col-span-6 flex items-center space-x-1.5 truncate">
                      <span className={`font-bold ${isCrit ? 'text-rose-700' : 'text-slate-900'}`}>
                        {act.code}
                      </span>
                      <span className="truncate" title={act.name}>{act.name}</span>
                      {isOverdue && (
                        <span className="p-0.5 bg-rose-100 text-rose-700 rounded text-[9px] font-bold" title="Atrasada">
                          Atraso
                        </span>
                      )}
                    </div>

                    {/* Columna de Holgura (Slack - Observación del profesor) */}
                    <div className="col-span-3 text-center">
                      {isCrit ? (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-black bg-rose-100 text-rose-800 border border-rose-300">
                          0d (Crítica)
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-500 font-medium">
                          {act.slack || 0}d holgura
                        </span>
                      )}
                    </div>

                    {/* Avance */}
                    <div className="col-span-3 text-right">
                      <span className={`font-bold text-[11px] ${isCrit ? 'text-rose-700' : 'text-blue-600'}`}>
                        {act.progress}%
                      </span>
                    </div>
                  </div>
                );
              } else {
                const sub = row.item as Subactivity;
                return (
                  <div
                    key={`left-sub-${sub.id}`}
                    className="px-4 pl-10 flex items-center justify-between bg-slate-50/40 border-b border-slate-100 text-[11px] text-slate-500"
                    style={{ height: `${rowHeight}px` }}
                  >
                    <div className="flex items-center space-x-1.5 truncate">
                      <span className="font-semibold text-slate-600">{sub.code}</span>
                      <span className="truncate">{sub.name}</span>
                    </div>
                    <span className="font-semibold text-slate-600 ml-2 flex-shrink-0">
                      {sub.progress}%
                    </span>
                  </div>
                );
              }
            })}
          </div>

          {/* Área Gráfica del Gantt (Lienzo SVG interactivo) */}
          <div className="flex-1 overflow-x-auto relative">
            <div
              style={{
                width: `${totalDays * dayWidth}px`,
                height: `${rows.length * rowHeight + headerHeight}px`
              }}
              className="relative"
            >
              {/* Encabezado del calendario temporal */}
              <div
                className="sticky top-0 bg-white border-b border-slate-200 z-10 flex"
                style={{ height: `${headerHeight}px` }}
              >
                {datesList.map((d, i) => {
                  const isSun = d.getDay() === 0;
                  const isSat = d.getDay() === 6;
                  const isWeekendDay = isSun || isSat;
                  const dayNum = d.getDate();
                  const monthName = d.toLocaleDateString('es-CL', { month: 'short' });

                  return (
                    <div
                      key={i}
                      className={`flex-shrink-0 border-r border-slate-100 flex flex-col items-center justify-center text-[10px] ${
                        isWeekendDay ? 'bg-slate-100/60 text-slate-400 font-medium' : 'text-slate-600'
                      }`}
                      style={{ width: `${dayWidth}px` }}
                    >
                      {scale === 'day' && (
                        <>
                          <span className="font-bold">{dayNum}</span>
                          <span className="text-[9px] uppercase">{monthName}</span>
                        </>
                      )}
                      {scale === 'week' && i % 7 === 0 && (
                        <span className="font-bold text-[9px]">{dayNum} {monthName}</span>
                      )}
                      {scale === 'month' && dayNum === 1 && (
                        <span className="font-bold text-[10px] text-blue-700 uppercase">{monthName}</span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Cuadrícula de fondo */}
              <div className="absolute inset-0 top-[56px] pointer-events-none">
                {datesList.map((d, i) => {
                  const isWeekendDay = d.getDay() === 0 || d.getDay() === 6;
                  return (
                    <div
                      key={`grid-${i}`}
                      className={`absolute top-0 bottom-0 border-r border-slate-100 ${
                        isWeekendDay ? 'bg-slate-100/40' : ''
                      }`}
                      style={{
                        left: `${i * dayWidth}px`,
                        width: `${dayWidth}px`
                      }}
                    />
                  );
                })}
              </div>

              {/* Capa de Flechas de Precedencia (SVG) con Ruta Crítica */}
              <svg
                className="absolute inset-0 top-[56px] pointer-events-none z-20"
                style={{
                  width: `${totalDays * dayWidth}px`,
                  height: `${rows.length * rowHeight}px`
                }}
              >
                <defs>
                  {/* Flecha estándar índigo */}
                  <marker
                    id="gantt-arrow-normal"
                    viewBox="0 0 10 10"
                    refX="6"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#6366f1" />
                  </marker>
                  {/* Flecha de Ruta Crítica (Rojo brillante) */}
                  <marker
                    id="gantt-arrow-critical"
                    viewBox="0 0 10 10"
                    refX="6"
                    refY="5"
                    markerWidth="7"
                    markerHeight="7"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#dc2626" />
                  </marker>
                </defs>

                {precedences.map((p) => {
                  const y1 = actYMap.get(p.predecessorId);
                  const y2 = actYMap.get(p.successorId);
                  const predCoord = actXMap.get(p.predecessorId);
                  const succCoord = actXMap.get(p.successorId);

                  if (y1 === undefined || y2 === undefined || !predCoord || !succCoord) return null;

                  const isCritEdge = showCriticalPath && criticalPrecedenceIds.has(p.id);

                  let x1 = predCoord.endX;
                  let x2 = succCoord.startX;

                  if (p.type === 'SS') {
                    x1 = predCoord.startX;
                    x2 = succCoord.startX;
                  } else if (p.type === 'FF') {
                    x1 = predCoord.endX;
                    x2 = succCoord.endX;
                  } else if (p.type === 'SF') {
                    x1 = predCoord.startX;
                    x2 = succCoord.endX;
                  }

                  const midX = x1 + Math.max(12, (x2 - x1) / 2);
                  const pathD = `M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`;

                  return (
                    <g key={`arrow-${p.id}`}>
                      <path
                        d={pathD}
                        fill="none"
                        stroke={isCritEdge ? '#dc2626' : '#6366f1'}
                        strokeWidth={isCritEdge ? '3.5' : '1.8'}
                        strokeDasharray={p.type !== 'FS' ? '4,3' : 'none'}
                        markerEnd={isCritEdge ? 'url(#gantt-arrow-critical)' : 'url(#gantt-arrow-normal)'}
                        opacity={isCritEdge ? '1' : showCriticalPath ? '0.4' : '0.8'}
                      />
                    </g>
                  );
                })}
              </svg>

              {/* Render de Barras en Filas */}
              {rows.map((row) => {
                const topY = headerHeight + row.rowIndex * rowHeight;

                if (row.type === 'stage') {
                  const st = row.item as Stage;
                  const stActs = activitiesToRender.filter(a => a.stageId === st.id);
                  if (stActs.length === 0) return null;

                  let minS = stActs[0].startDate;
                  let maxE = stActs[0].endDate;
                  let dur = 0;
                  let progW = 0;
                  stActs.forEach(a => {
                    if (parseISODate(a.startDate) < parseISODate(minS)) minS = a.startDate;
                    if (parseISODate(a.endDate) > parseISODate(maxE)) maxE = a.endDate;
                    dur += a.duration;
                    progW += (a.progress * a.duration);
                  });
                  const stProg = dur > 0 ? Math.round(progW / dur) : 0;
                  const leftX = getX(minS);
                  const width = Math.max(dayWidth * 2, getX(maxE) + dayWidth - leftX);

                  return (
                    <div
                      key={`bar-stg-${st.id}`}
                      className="absolute flex items-center z-10"
                      style={{ top: `${topY}px`, left: `${leftX}px`, height: `${rowHeight}px`, width: `${width}px` }}
                    >
                      <div className="relative w-full h-4 bg-slate-700 rounded-sm shadow">
                        {/* Progreso de etapa */}
                        <div
                          className="h-full bg-blue-500 rounded-sm opacity-90"
                          style={{ width: `${stProg}%` }}
                        />
                        {/* Brackets decorativos de etapa */}
                        <div className="absolute -left-1 -top-1 w-2 h-6 border-l-2 border-t-2 border-b-2 border-slate-800" />
                        <div className="absolute -right-1 -top-1 w-2 h-6 border-r-2 border-t-2 border-b-2 border-slate-800" />
                      </div>
                    </div>
                  );
                } else if (row.type === 'activity') {
                  const act = row.item as Activity;
                  const leftX = getX(act.startDate);
                  const width = Math.max(dayWidth, getX(act.endDate) + dayWidth - leftX);
                  const isOverdue = isDateOverdue(act.endDate, act.progress);
                  const isCrit = showCriticalPath && act.isCritical;

                  return (
                    <div
                      key={`bar-act-${act.id}`}
                      onClick={() => setSelectedItem(act)}
                      className="absolute flex items-center z-10 cursor-pointer group"
                      style={{ top: `${topY}px`, left: `${leftX}px`, height: `${rowHeight}px`, width: `${width}px` }}
                    >
                      {/* Barra de la actividad */}
                      <div
                        className={`relative w-full h-6 rounded-md shadow-sm border transition overflow-hidden ${
                          isCrit
                            ? 'bg-rose-200 border-rose-500 ring-2 ring-rose-500/50'
                            : isOverdue
                            ? 'bg-amber-200 border-amber-400'
                            : act.progress === 100
                            ? 'bg-emerald-200 border-emerald-400'
                            : 'bg-blue-200 border-blue-400'
                        } ${showCriticalPath && !isCrit ? 'opacity-50' : 'opacity-100'}`}
                      >
                        {/* Relleno de avance real */}
                        <div
                          className={`h-full transition-all duration-300 ${
                            isCrit
                              ? 'bg-rose-600'
                              : isOverdue
                              ? 'bg-amber-600'
                              : act.progress === 100
                              ? 'bg-emerald-600'
                              : 'bg-blue-600'
                          }`}
                          style={{ width: `${act.progress}%` }}
                        />

                        {/* Texto sobre la barra */}
                        <span className="absolute inset-0 flex items-center justify-between text-[10px] font-bold text-white drop-shadow-sm px-2 truncate select-none">
                          <span className="truncate">
                            {isCrit ? '⚡ ' : ''}{act.code} · {act.name}
                          </span>
                          <span className="ml-1 text-[9px] font-black">{act.progress}%</span>
                        </span>
                      </div>

                      {/* Etiqueta de responsable y recursos a la derecha de la barra */}
                      <div className="absolute left-full ml-2 flex items-center space-x-1.5 whitespace-nowrap text-[10px] text-slate-500 font-medium pointer-events-none">
                        <span className="text-slate-700 font-bold">{act.responsible}</span>
                        {act.assignments && act.assignments.length > 0 && (
                          <span className="bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded border border-slate-200">
                            {act.assignments.length} rec.
                          </span>
                        )}
                      </div>
                    </div>
                  );
                } else {
                  const sub = row.item as Subactivity;
                  const leftX = getX(sub.startDate);
                  const width = Math.max(dayWidth, getX(sub.endDate) + dayWidth - leftX);

                  return (
                    <div
                      key={`bar-sub-${sub.id}`}
                      className="absolute flex items-center z-10"
                      style={{ top: `${topY}px`, left: `${leftX}px`, height: `${rowHeight}px`, width: `${width}px` }}
                    >
                      <div className="relative w-full h-3.5 bg-indigo-200 border border-indigo-300 rounded overflow-hidden">
                        <div
                          className="h-full bg-indigo-600"
                          style={{ width: `${sub.progress}%` }}
                        />
                      </div>
                    </div>
                  );
                }
              })}

              {/* Capa de Hitos Clave (Rombos / Diamantes - Duración 0) */}
              {milestones.map((mls) => {
                const posX = getX(mls.committedDate) + dayWidth / 2;
                return (
                  <div
                    key={`gantt-mls-${mls.id}`}
                    className="absolute top-[56px] bottom-0 z-30 pointer-events-none flex flex-col items-center"
                    style={{ left: `${posX}px` }}
                  >
                    {/* Línea vertical punteada del hito */}
                    <div
                      className={`w-0.5 h-full border-r border-dashed ${
                        mls.isChangeManagement ? 'border-purple-600' : 'border-amber-500'
                      } opacity-70`}
                    />

                    {/* Rombo en la parte superior */}
                    <div
                      className={`absolute top-2 w-5 h-5 border-2 border-white shadow-md transform rotate-45 flex items-center justify-center pointer-events-auto cursor-pointer ${
                        mls.isChangeManagement ? 'bg-purple-600' : 'bg-amber-500'
                      }`}
                      title={`Hito: ${mls.name} (${formatDisplayDate(mls.committedDate)})${mls.isChangeManagement ? ' [Gestión del Cambio]' : ''}`}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Leyenda de la Carta Gantt */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between text-xs text-slate-600 gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center space-x-1.5">
            <div className="w-4 h-4 bg-rose-600 rounded"></div>
            <span className="font-bold text-rose-700">Actividad Crítica (Holgura = 0)</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <div className="w-4 h-4 bg-blue-600 rounded"></div>
            <span>Actividad Regular (Con Holgura)</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <div className="w-4 h-4 bg-emerald-600 rounded"></div>
            <span>Actividad Completada (100%)</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <div className="w-3.5 h-3.5 bg-amber-500 transform rotate-45 border border-white"></div>
            <span>Hito de Proyecto</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <div className="w-3.5 h-3.5 bg-purple-600 transform rotate-45 border border-white"></div>
            <span className="font-bold text-purple-700">Hito Gestión del Cambio</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <ArrowRight className="w-4 h-4 text-rose-600" />
            <span className="font-bold text-rose-700">Dependencia Crítica</span>
          </div>
        </div>

        <div className="text-[11px] text-slate-400 italic">
          * Holgura calculada según Late Start - Early Start (CPM). Modificar cualquier duración recalcula la ruta crítica en vivo.
        </div>
      </div>

      {/* Modal / Panel de detalle de actividad al hacer clic */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center space-x-2">
                <span className="px-2 py-0.5 text-xs font-bold rounded bg-blue-100 text-blue-800">
                  {selectedItem.code}
                </span>
                <h3 className="text-sm font-bold text-slate-900">{selectedItem.name}</h3>
              </div>
              <button
                onClick={() => setSelectedItem(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2 text-xs text-slate-600">
              <p><strong>Descripción:</strong> {selectedItem.description}</p>
              <p><strong>Responsable:</strong> {selectedItem.responsible}</p>
              <p><strong>Fechas:</strong> {formatDisplayDate(selectedItem.startDate)} al {formatDisplayDate(selectedItem.endDate)}</p>
              <p><strong>Duración Estimada:</strong> {selectedItem.duration} días hábiles</p>
              
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-700">Holgura Total (Slack):</span>
                  <span className={`font-black ${selectedItem.isCritical ? 'text-rose-600' : 'text-slate-800'}`}>
                    {selectedItem.slack || 0} días {selectedItem.isCritical ? '(Ruta Crítica)' : ''}
                  </span>
                </div>
              </div>
            </div>

            {/* Ajuste de avance directo desde Gantt */}
            {onUpdateActivityProgress && (
              <div className="space-y-1.5 pt-2 border-t">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Actualizar Avance (%):</span>
                  <span className="text-blue-600 font-bold">{selectedItem.progress}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={selectedItem.progress}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    onUpdateActivityProgress(selectedItem.id, val);
                    setSelectedItem(prev => prev ? { ...prev, progress: val } : null);
                  }}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedItem(null)}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm"
              >
                Listo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
