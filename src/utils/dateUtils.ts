// Utilidades de fechas con calendario laboral (lunes a viernes)

export function parseISODate(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function formatISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isWeekend(date: Date): boolean {
  const day = date.getDay();
  return day === 0 || day === 6; // 0 domingo, 6 sábado
}

// Suma días hábiles a una fecha
export function addWorkingDays(startDateStr: string, days: number): string {
  if (days <= 0) return startDateStr;
  const current = parseISODate(startDateStr);
  let added = 0;

  // Si la fecha de inicio cae en fin de semana, avanzar al lunes más cercano
  while (isWeekend(current)) {
    current.setDate(current.getDate() + 1);
  }

  // Si la duración es 1 día, el mismo día hábil es el final
  let remaining = days - 1;
  while (remaining > 0) {
    current.setDate(current.getDate() + 1);
    if (!isWeekend(current)) {
      remaining--;
    }
  }

  return formatISODate(current);
}

// Cuenta la cantidad de días hábiles entre dos fechas (inclusivas)
export function getWorkingDaysCount(startDateStr: string, endDateStr: string): number {
  const start = parseISODate(startDateStr);
  const end = parseISODate(endDateStr);

  if (start > end) return 0;

  let count = 0;
  const current = new Date(start);

  while (current <= end) {
    if (!isWeekend(current)) {
      count++;
    }
    current.setDate(current.getDate() + 1);
  }

  return Math.max(1, count);
}

// Suma o resta desfase (lag) en días hábiles
export function applyLag(dateStr: string, lagDays: number): string {
  if (lagDays === 0) return dateStr;
  const current = parseISODate(dateStr);

  let remaining = Math.abs(lagDays);
  const step = lagDays > 0 ? 1 : -1;

  while (remaining > 0) {
    current.setDate(current.getDate() + step);
    if (!isWeekend(current)) {
      remaining--;
    }
  }

  return formatISODate(current);
}

// Formato legible en español
export function formatDisplayDate(dateStr?: string): string {
  if (!dateStr) return 'N/A';
  const [year, month, day] = dateStr.split('-');
  const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const monthIndex = parseInt(month, 10) - 1;
  return `${day} ${months[monthIndex] || month} ${year}`;
}

export function isDateOverdue(targetDateStr: string, progress: number): boolean {
  if (progress >= 100) return false;
  const target = parseISODate(targetDateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return target < today;
}

