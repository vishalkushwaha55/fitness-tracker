export function startOfUtcDay(input = new Date()) {
  return new Date(Date.UTC(input.getUTCFullYear(), input.getUTCMonth(), input.getUTCDate()));
}

export function addUtcDays(input: Date, days: number) {
  const date = new Date(input);
  date.setUTCDate(date.getUTCDate() + days);
  return date;
}

export function startOfUtcWeek(input = new Date()) {
  const day = startOfUtcDay(input);
  const dayOfWeek = day.getUTCDay();
  const offset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  return addUtcDays(day, offset);
}

export function formatUtcDay(input: Date) {
  return startOfUtcDay(input).toISOString().slice(0, 10);
}

export function formatUtcMonth(input: Date) {
  return startOfUtcDay(input).toISOString().slice(0, 7);
}

export function normalizeDate(input: string | Date) {
  const date = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) {
    throw new Error("Invalid date");
  }
  return date;
}
