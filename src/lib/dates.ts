import { addDays, format, parseISO, startOfWeek, subDays } from "date-fns";

/** Calendar dates are stored as YYYY-MM-DD in the person's own time zone, never UTC. */
export const toDay = (date: Date) => format(date, "yyyy-MM-dd");
export const today = () => toDay(new Date());
/** parseISO reads a bare date as local midnight; `new Date("2025-01-01")` would read it as UTC. */
export const fromDay = (day: string) => parseISO(day.slice(0, 10));
export const showDay = (day: string, pattern = "MMM d, yyyy") => format(fromDay(day), pattern);
export const weekOf = (day: string) => toDay(startOfWeek(fromDay(day)));
export const shiftDay = (day: string, by: number) => toDay(addDays(fromDay(day), by));
export const lastDays = (count: number) =>
  Array.from({ length: count }, (_, i) => toDay(subDays(new Date(), count - 1 - i)));
