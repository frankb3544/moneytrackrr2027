import React, { useMemo } from "react";
import { 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  format, 
  isSameDay, 
  isToday,
  startOfDay
} from "date-fns";
import { CalendarEvent, getCategoryColor } from "../helpers/subscriptionCalendarEvents";
import { Calendar as CalendarIcon } from "lucide-react";
import styles from "./CalendarDueWeekView.module.css";

interface CalendarDueWeekViewProps {
  events: CalendarEvent[];
  onEventClick: (event: CalendarEvent) => void;
}

export const CalendarDueWeekView: React.FC<CalendarDueWeekViewProps> = ({
  events,
  onEventClick,
}) => {
  const today = startOfDay(new Date());
  const weekStart = startOfWeek(today, { weekStartsOn: 1 }); // Monday start
  const weekEnd = endOfWeek(today, { weekStartsOn: 1 });
  
  const weekDays = useMemo(() => {
    return eachDayOfInterval({ start: weekStart, end: weekEnd });
  }, [weekStart, weekEnd]);

  const weekEvents = useMemo(() => {
    return events.filter(event => 
      event.start >= weekStart && event.start <= weekEnd
    );
  }, [events, weekStart, weekEnd]);

  const totalDue = useMemo(() => {
    return weekEvents.reduce((sum, event) => sum + event.amount, 0);
  }, [weekEvents]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerInfo}>
          <h3 className={styles.title}>Due This Week</h3>
          <p className={styles.dateRange}>
            {format(weekStart, "MMM d")} - {format(weekEnd, "MMM d, yyyy")}
          </p>
        </div>
        <div className={styles.summaryCard}>
          <span className={styles.summaryLabel}>Total Due</span>
          <span className={styles.summaryAmount}>{formatCurrency(totalDue)}</span>
        </div>
      </div>

      <div className={styles.grid}>
        {weekDays.map((day) => {
          const dayEvents = weekEvents.filter(e => isSameDay(e.start, day));
          const isCurrentDay = isToday(day);
          
          return (
            <div 
              key={day.toISOString()} 
              className={`${styles.dayColumn} ${isCurrentDay ? styles.today : ''}`}
            >
              <div className={styles.dayHeader}>
                <span className={styles.dayName}>{format(day, "EEE")}</span>
                <span className={`${styles.dayNumber} ${isCurrentDay ? styles.todayNumber : ''}`}>
                  {format(day, "d")}
                </span>
              </div>
              
              <div className={styles.dayContent}>
                {dayEvents.length > 0 ? (
                  dayEvents.map(event => (
                    <button
                      key={event.id}
                      className={styles.eventCard}
                      onClick={() => onEventClick(event)}
                      style={{ borderLeftColor: getCategoryColor(event.category) }}
                    >
                      <div className={styles.eventTitle}>{event.title}</div>
                      <div className={styles.eventAmount}>{formatCurrency(event.amount)}</div>
                    </button>
                  ))
                ) : (
                  <div className={styles.emptyDay}>
                    <span className={styles.emptyText}>Nothing due</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};