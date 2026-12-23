import { format } from "date-fns";

/**
 * Helper to format date fields that are "date-only" (no time component meaningful).
 * This handles the issue where PostgreSQL DATE types are returned as UTC midnight
 * timestamps, which can shift to the previous day in western timezones.
 *
 * It extracts the UTC components and creates a new Date in the local timezone
 * with those components, ensuring the date displays as stored in the DB.
 */
export const formatDateOnly = (value: Date | string | null, formatStr: string = "MMM d, yyyy"): string | null => {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  
  // Create a date object using UTC components but interpreted as local time
  // This effectively "strips" the timezone offset that causes the shift
  const localDate = new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  
  return format(localDate, formatStr);
};