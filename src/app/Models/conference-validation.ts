export function validText(value: unknown, min: number, max: number): boolean {
  return typeof value === 'string' && value.trim().length >= min && value.trim().length <= max;
}

export function validCapacity(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}

// Une date HTML est une date locale, sans conversion UTC susceptible de décaler le jour.
export function parseLocalDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split('-').map(Number);
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > 31) return null;
  const date = new Date(0);
  date.setHours(0, 0, 0, 0);
  date.setFullYear(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
}

export function isUpcomingDate(date: Date, reference = new Date()): boolean {
  const today = new Date(reference.getTime());
  today.setHours(0, 0, 0, 0);
  return Number.isFinite(date.getTime()) && date.getTime() >= today.getTime();
}
