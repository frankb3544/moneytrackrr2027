import React, { useState, useMemo } from "react";
import { addDays, startOfDay, isWithinInterval, format, compareAsc } from "date-fns";
import { CalendarEvent, getCategoryColor } from "../helpers/subscriptionCalendarEvents";
import { Button } from "./Button";
import { Badge } from "./Badge";
import { Calendar, DollarSign } from "lucide-react";
import styles from "./CalendarUpcomingView.module.css";

interface CalendarUpcomingViewProps {
  events: CalendarEvent[];
  onEventClick: (event: CalendarEvent) => void;
}

type TimeRange = 7 | 14 | 30;

export const CalendarUpcomingView: React.FC<CalendarUpcomingViewProps> = ({
  events,
  onEventClick,
}) => {
  const [range, setRange] = useState<TimeRange>(7);

  const filteredEvents = useMemo(() => {
    const today = startOfDay(new Date());
    const endDate = addDays(today, range);

    return events
      .filter((event) =>
        isWithinInterval(event.start, { start: today, end: endDate })
      )
      .sort((a, b) => compareAsc(a.start, b.start));
  }, [events, range]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3 className={styles.title}>Upcoming Charges</h3>
        <div className={styles.toggleGroup}>
          <Button
            variant={range === 7 ? "primary" : "outline"}
            size="sm"
            onClick={() => setRange(7)}
          >
            7 Days
          </Button>
          <Button
            variant={range === 14 ? "primary" : "outline"}
            size="sm"
            onClick={() => setRange(14)}
          >
            14 Days
          </Button>
          <Button
            variant={range === 30 ? "primary" : "outline"}
            size="sm"
            onClick={() => setRange(30)}
          >
            30 Days
          </Button>
        </div>
      </div>

      <div className={styles.list}>
        {filteredEvents.length === 0 ? (
          <div className={styles.emptyState}>
            <Calendar className={styles.emptyIcon} size={48} />
            <p>No upcoming charges in the next {range} days.</p>
          </div>
        ) : (
          filteredEvents.map((event) => (
            <div
              key={event.id}
              className={styles.eventRow}
              onClick={() => onEventClick(event)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  onEventClick(event);
                }
              }}
            >
              <div className={styles.dateCol}>
                <span className={styles.day}>{format(event.start, "dd")}</span>
                <span className={styles.month}>{format(event.start, "MMM")}</span>
                <span className={styles.weekday}>{format(event.start, "EEE")}</span>
              </div>
              
              <div className={styles.infoCol}>
                <div className={styles.titleRow}>
                  <span className={styles.eventTitle}>{event.title}</span>
                  <div 
                    className={styles.categoryDot} 
                    style={{ backgroundColor: getCategoryColor(event.category) }}
                    title={event.category}
                  />
                </div>
                <Badge variant="secondary" className={styles.categoryBadge}>
                  {event.category.replace(/_/g, " ")}
                </Badge>
              </div>

              <div className={styles.amountCol}>
                <span className={styles.amount}>{formatCurrency(event.amount)}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};