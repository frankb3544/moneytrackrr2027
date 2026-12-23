import React, { useMemo } from "react";
import { 
  isToday, 
  isSameWeek, 
  isSameMonth, 
  isAfter, 
  addMonths, 
  startOfDay, 
  endOfMonth,
  endOfWeek,
  format
} from "date-fns";
import { CalendarEvent, getCategoryColor } from "../helpers/subscriptionCalendarEvents";
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "./Collapsible";
import { ChevronDown, Circle, Clock } from "lucide-react";
import styles from "./CalendarTimelineView.module.css";

interface CalendarTimelineViewProps {
  events: CalendarEvent[];
  onEventClick: (event: CalendarEvent) => void;
}

interface TimelineSectionProps {
  title: string;
  events: CalendarEvent[];
  defaultOpen?: boolean;
  onEventClick: (event: CalendarEvent) => void;
  emptyMessage?: string;
}

const TimelineSection: React.FC<TimelineSectionProps> = ({ 
  title, 
  events, 
  defaultOpen = true, 
  onEventClick,
  emptyMessage = "Nothing scheduled"
}) => {
  const totalAmount = events.reduce((sum, e) => sum + e.amount, 0);
  
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  return (
    <Collapsible defaultOpen={defaultOpen} className={styles.section}>
      <div className={styles.timelineMarker}>
        <div className={styles.line} />
        <div className={styles.dot} />
      </div>
      
      <div className={styles.sectionContent}>
        <CollapsibleTrigger className={styles.sectionHeader}>
          <div className={styles.headerLeft}>
            <h4 className={styles.sectionTitle}>{title}</h4>
            <span className={styles.countBadge}>{events.length}</span>
          </div>
          <div className={styles.headerRight}>
            {events.length > 0 && (
              <span className={styles.sectionTotal}>{formatCurrency(totalAmount)}</span>
            )}
            <ChevronDown className={styles.chevron} size={16} />
          </div>
        </CollapsibleTrigger>
        
        <CollapsibleContent>
          <div className={styles.eventList}>
            {events.length === 0 ? (
              <div className={styles.emptyState}>{emptyMessage}</div>
            ) : (
              events.map(event => (
                <div 
                  key={event.id} 
                  className={styles.eventItem}
                  onClick={() => onEventClick(event)}
                  role="button"
                  tabIndex={0}
                >
                  <div className={styles.eventDate}>
                    <span className={styles.dateDay}>{format(event.start, "d")}</span>
                    <span className={styles.dateMonth}>{format(event.start, "MMM")}</span>
                  </div>
                  
                  <div className={styles.eventDetails}>
                    <div className={styles.eventTitleRow}>
                      <span className={styles.eventTitle}>{event.title}</span>
                      <div 
                        className={styles.categoryIndicator}
                        style={{ backgroundColor: getCategoryColor(event.category) }}
                      />
                    </div>
                    <span className={styles.eventCategory}>{event.category.replace(/_/g, " ")}</span>
                  </div>
                  
                  <div className={styles.eventAmount}>
                    {formatCurrency(event.amount)}
                  </div>
                </div>
              ))
            )}
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
};

export const CalendarTimelineView: React.FC<CalendarTimelineViewProps> = ({
  events,
  onEventClick,
}) => {
  const today = startOfDay(new Date());
  const weekEnd = endOfWeek(today, { weekStartsOn: 1 });
  const monthEnd = endOfMonth(today);
  const futureLimit = addMonths(today, 3);

  const groupedEvents = useMemo(() => {
    // Sort all events first
    const sorted = [...events].sort((a, b) => a.start.getTime() - b.start.getTime());
    
    const groups = {
      today: [] as CalendarEvent[],
      thisWeek: [] as CalendarEvent[],
      thisMonth: [] as CalendarEvent[],
      later: [] as CalendarEvent[],
    };

    sorted.forEach(event => {
      if (event.start < today) return; // Skip past events
      if (event.start > futureLimit) return; // Skip too far future

      if (isToday(event.start)) {
        groups.today.push(event);
      } else if (event.start <= weekEnd) {
        groups.thisWeek.push(event);
      } else if (event.start <= monthEnd) {
        groups.thisMonth.push(event);
      } else {
        groups.later.push(event);
      }
    });

    return groups;
  }, [events, today, weekEnd, monthEnd, futureLimit]);

  return (
    <div className={styles.container}>
      <TimelineSection 
        title="Today" 
        events={groupedEvents.today} 
        onEventClick={onEventClick}
        emptyMessage="Nothing due today"
      />
      
      <TimelineSection 
        title="This Week" 
        events={groupedEvents.thisWeek} 
        onEventClick={onEventClick}
      />
      
      <TimelineSection 
        title="This Month" 
        events={groupedEvents.thisMonth} 
        onEventClick={onEventClick}
      />
      
      <TimelineSection 
        title="Later" 
        events={groupedEvents.later} 
        defaultOpen={false}
        onEventClick={onEventClick}
      />
      
      <div className={styles.timelineEnd}>
        <div className={styles.line} />
        <div className={styles.endDot}>
          <Clock size={14} />
        </div>
        <span className={styles.endText}>End of timeline preview</span>
      </div>
    </div>
  );
};