import { addWeeks, addMonths, addYears, addQuarters, isBefore, isAfter, startOfDay, parseISO } from "date-fns";
import { Selectable } from "kysely";
import { Subscriptions } from "./schema";

export interface CalendarEvent {
  id: string; // Unique ID for the event instance (subId + date)
  subscriptionId: number;
  title: string;
  start: Date;
  end: Date;
  allDay: boolean;
  resource: Selectable<Subscriptions>; // The original subscription object
  amount: number;
  category: string;
}

/**
 * Generates calendar events for subscriptions within a given date range.
 */
export function generateSubscriptionEvents(
  subscriptions: Selectable<Subscriptions>[],
  rangeStart: Date,
  rangeEnd: Date
): CalendarEvent[] {
  const events: CalendarEvent[] = [];
  const safeRangeStart = startOfDay(rangeStart);
  const safeRangeEnd = startOfDay(rangeEnd);

  // Minimum date constraint from requirements
  const minDate = new Date(2026, 0, 1); // Jan 1, 2026
  const effectiveStart = isBefore(safeRangeStart, minDate) ? minDate : safeRangeStart;

  subscriptions.forEach((sub) => {
    if (sub.status !== 'active') return;

    // Determine the anchor date to start calculating recurrences
    // Prefer nextExpectedCharge, fallback to startDate, fallback to createdAt
    let anchorDate: Date | null = null;

    if (sub.nextExpectedCharge) {
      anchorDate = typeof sub.nextExpectedCharge === 'string' 
        ? parseISO(sub.nextExpectedCharge) 
        : sub.nextExpectedCharge;
    } else if (sub.startDate) {
      anchorDate = typeof sub.startDate === 'string' 
        ? parseISO(sub.startDate) 
        : sub.startDate;
    } else if (sub.createdAt) {
      anchorDate = typeof sub.createdAt === 'string' 
        ? parseISO(sub.createdAt) 
        : sub.createdAt;
    }

    if (!anchorDate) return;
    
    anchorDate = startOfDay(anchorDate);

    // If the anchor is way in the future beyond our range, skip
    if (isAfter(anchorDate, safeRangeEnd)) return;

    // We need to find the first occurrence that is >= effectiveStart
    // But we also need to respect the pattern established by anchorDate.
    // For simplicity in this "projection", we will iterate from the anchorDate
    // until we pass the rangeEnd.
    
    // Optimization: If anchor is far behind, jump closer to rangeStart
    // This is complex for variable month lengths, so we'll do a simple iteration 
    // but limit the "catch up" loop if needed in future iterations. 
    // For now, simple iteration is fast enough for typical subscription counts.

    let currentDate = anchorDate;
    
    // Safety break for infinite loops
    let iterations = 0;
    const MAX_ITERATIONS = 10000; 

    // If anchor is after range end, we already returned.
    // If anchor is before range start, we need to advance it.
    // If anchor is inside range, we start there.

    // Advance currentDate until it's >= effectiveStart (or we pass rangeEnd)
    // Note: We might want to show history, but the requirement says "Show events starting from Jan 1, 2026"
    // and we are bounded by the view range.
    
    // We need to handle the case where we need to project BACKWARDS if the anchor is in the future
    // but the user is looking at the past. However, usually nextExpectedCharge is in the future.
    // If nextExpectedCharge is the anchor, we should project backwards too?
    // For MVP, let's assume we project forward from a historical start date if possible, 
    // or just forward from "now" if that's all we have.
    // If we only have nextExpectedCharge (future), we can't easily know the past exactly without startDate.
    // Let's assume we project forward from the anchor.
    
    // If anchor is in the future relative to rangeStart, we just start loop from anchor.
    // If anchor is in the past relative to rangeStart, we loop to catch up.

    while (isBefore(currentDate, safeRangeEnd) && iterations < MAX_ITERATIONS) {
      iterations++;

      // Only add if it falls within the requested window
      if (!isBefore(currentDate, effectiveStart)) {
        events.push({
          id: `${sub.id}-${currentDate.toISOString()}`,
          subscriptionId: sub.id,
          title: sub.name,
          start: new Date(currentDate),
          end: new Date(currentDate), // All day event
          allDay: true,
          resource: sub,
          amount: Number(sub.avgMonthlyAmount) || 0,
          category: sub.category || "other",
        });
      }

      // Advance date based on frequency
      switch (sub.billingFrequency) {
        case "weekly":
          currentDate = addWeeks(currentDate, 1);
          break;
        case "monthly":
          currentDate = addMonths(currentDate, 1);
          break;
        case "quarterly":
          currentDate = addQuarters(currentDate, 1);
          break;
        case "yearly":
          currentDate = addYears(currentDate, 1);
          break;
        default:
          // If unknown or null, we only show the one-time anchor if it's valid, then break
          // But we already added it if valid. So just break to stop loop.
          currentDate = addYears(currentDate, 100); // Force exit
          break;
      }
    }
  });

  return events;
}

export const getCategoryColor = (category: string): string => {
  const colors: Record<string, string> = {
    ai_software: "hsl(280 85% 60%)", // Vivid Purple
    finance: "hsl(145 65% 45%)", // Money Green
    other: "hsl(220 15% 50%)", // Slate Grey
    real_estate_fees: "hsl(35 90% 55%)", // Gold/Amber
    real_estate_software: "hsl(25 85% 60%)", // Orange
    shopping: "hsl(330 75% 60%)", // Hot Pink
    software: "hsl(190 85% 45%)", // Cyan/Teal
    utilities: "hsl(210 70% 55%)", // Blue
    vibe_coding: "hsl(260 90% 65%)", // Electric Indigo
    video_editing: "hsl(10 80% 60%)", // Red/Coral
  };
  
  return colors[category.toLowerCase()] || colors.other;
};