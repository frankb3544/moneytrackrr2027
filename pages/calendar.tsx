import React, { useState, useMemo } from "react";
import { Calendar, dateFnsLocalizer, View, Views } from "react-big-calendar";
import { format, parse, startOfWeek, getDay, addMonths, subMonths, startOfMonth, endOfMonth } from "date-fns";
import { enUS } from "date-fns/locale";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSubscriptions } from "../helpers/subscriptionHooks";
import { generateSubscriptionEvents, getCategoryColor, CalendarEvent } from "../helpers/subscriptionCalendarEvents";
import { CalendarEventDialog } from "../components/CalendarEventDialog";
import { Button } from "../components/Button";
import { Skeleton } from "../components/Skeleton";
import { CalendarUpcomingView } from "../components/CalendarUpcomingView";
import { CalendarDueWeekView } from "../components/CalendarDueWeekView";
import { CalendarTimelineView } from "../components/CalendarTimelineView";
import "react-big-calendar/lib/css/react-big-calendar.css";
import styles from "./calendar.module.css";

// Setup the localizer for react-big-calendar
const locales = {
  "en-US": enUS,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

type CustomView = View | 'upcoming' | 'due-week' | 'timeline';

interface CustomToolbarProps {
  label: string;
  onNavigate: (action: "PREV" | "NEXT" | "TODAY") => void;
  onView: (view: CustomView) => void;
  view: CustomView;
}

const CustomToolbar = ({ label, onNavigate, onView, view }: CustomToolbarProps) => {
  const goToBack = () => {
    onNavigate('PREV');
  };

  const goToNext = () => {
    onNavigate('NEXT');
  };

  const goToCurrent = () => {
    onNavigate('TODAY');
  };

  // Determine if we are in a custom view mode where navigation might not apply the same way
  // For now, we'll keep navigation enabled but maybe it should be hidden for custom views if they don't support external date control
  // The requirements say "navigation (prev/next/today) can be hidden or disabled since custom views handle their own date logic"
  const isCustomView = ['upcoming', 'due-week', 'timeline'].includes(view as string);

  return (
    <div className={styles.toolbar}>
      <div className={styles.toolbarLeft}>
        {!isCustomView && (
          <div className={styles.navButtons}>
            <Button variant="outline" size="icon-sm" onClick={goToBack}>
              <ChevronLeft size={16} />
            </Button>
            <Button variant="outline" size="sm" onClick={goToCurrent}>
              Today
            </Button>
            <Button variant="outline" size="icon-sm" onClick={goToNext}>
              <ChevronRight size={16} />
            </Button>
          </div>
        )}
        {!isCustomView && <span className={styles.toolbarLabel}>{label}</span>}
      </div>

      <div className={styles.toolbarRight}>
        <div className={styles.viewButtons}>
          <Button 
            variant={view === Views.MONTH ? 'primary' : 'ghost'} 
            size="sm" 
            onClick={() => onView(Views.MONTH)}
          >
            Month
          </Button>
          <Button 
            variant={view === Views.WEEK ? 'primary' : 'ghost'} 
            size="sm" 
            onClick={() => onView(Views.WEEK)}
          >
            Week
          </Button>
          <Button 
            variant={view === Views.AGENDA ? 'primary' : 'ghost'} 
            size="sm" 
            onClick={() => onView(Views.AGENDA)}
          >
            Agenda
          </Button>
          <Button 
            variant={view === 'upcoming' ? 'primary' : 'ghost'} 
            size="sm" 
            onClick={() => onView('upcoming')}
          >
            Upcoming
          </Button>
          <Button 
            variant={view === 'due-week' ? 'primary' : 'ghost'} 
            size="sm" 
            onClick={() => onView('due-week')}
          >
            Due Week
          </Button>
          <Button 
            variant={view === 'timeline' ? 'primary' : 'ghost'} 
            size="sm" 
            onClick={() => onView('timeline')}
          >
            Timeline
          </Button>
        </div>
      </div>
    </div>
  );
};

export default function CalendarPage() {
  const { data, isLoading } = useSubscriptions();
  const [view, setView] = useState<CustomView>(Views.MONTH);
  const [date, setDate] = useState(new Date());
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Calculate the range for event generation based on current view
  // We generate a bit wider range to ensure smooth transitions
  const eventRange = useMemo(() => {
    // For custom views, we might need a broader range or specific logic, 
    // but the current implementation handles adequate range for typical use.
    // Timeline view specifically looks at Today -> Later (3 months)
    const start = subMonths(date, 6);
    const end = addMonths(date, 12);
    return { start, end };
  }, [date]);

  const events = useMemo(() => {
    if (!data?.subscriptions) return [];
    return generateSubscriptionEvents(
      data.subscriptions,
      eventRange.start,
      eventRange.end
    );
  }, [data, eventRange]);

  // Calculate total for the current month view
  const currentMonthTotal = useMemo(() => {
    const start = startOfMonth(date);
    const end = endOfMonth(date);
    
    return events
      .filter(e => e.start >= start && e.start <= end)
      .reduce((sum, e) => sum + e.amount, 0);
  }, [events, date]);

  const handleEventSelect = (event: CalendarEvent) => {
    setSelectedEvent(event);
    setIsDialogOpen(true);
  };

  const handleNavigate = (newDate: Date) => {
    setDate(newDate);
  };

  const handleViewChange = (newView: View) => {
    // This is called by Big Calendar, so it only passes standard Views
    setView(newView);
  };

  const handleCustomViewChange = (newView: CustomView) => {
    setView(newView);
  };

  const eventStyleGetter = (event: CalendarEvent) => {
    const backgroundColor = getCategoryColor(event.category);
    return {
      style: {
        backgroundColor,
        borderRadius: '4px',
        opacity: 0.9,
        color: 'white',
        border: '0px',
        display: 'block',
        fontSize: '0.85rem',
      }
    };
  };

  if (isLoading) {
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <Skeleton className={styles.titleSkeleton} />
          <Skeleton className={styles.summarySkeleton} />
        </div>
        <Skeleton className={styles.calendarSkeleton} />
      </div>
    );
  }

  const isCustomView = ['upcoming', 'due-week', 'timeline'].includes(view as string);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Calendar</h1>
          <p className={styles.subtitle}>Visualize your upcoming charges</p>
        </div>
        {!isCustomView && (
          <div className={styles.summaryCard}>
            <span className={styles.summaryLabel}>
              {format(date, "MMMM")} Total
            </span>
            <span className={styles.summaryValue}>
              {new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "USD",
              }).format(currentMonthTotal)}
            </span>
          </div>
        )}
      </div>

      <div className={styles.contentWrapper}>
        <CustomToolbar 
          label={format(date, "MMMM yyyy")}
          onNavigate={(action) => {
            if (action === 'PREV') setDate(subMonths(date, 1));
            if (action === 'NEXT') setDate(addMonths(date, 1));
            if (action === 'TODAY') setDate(new Date());
          }}
          onView={handleCustomViewChange}
          view={view}
        />

        {view === 'upcoming' ? (
          <div className={styles.customViewContainer}>
            <CalendarUpcomingView events={events} onEventClick={handleEventSelect} />
          </div>
        ) : view === 'due-week' ? (
          <div className={styles.customViewContainer}>
            <CalendarDueWeekView events={events} onEventClick={handleEventSelect} />
          </div>
        ) : view === 'timeline' ? (
          <div className={styles.customViewContainer}>
            <CalendarTimelineView events={events} onEventClick={handleEventSelect} />
          </div>
        ) : (
          <div className={styles.calendarContainer}>
            <Calendar
              localizer={localizer}
              events={events}
              startAccessor="start"
              endAccessor="end"
              style={{ height: "calc(100vh - 290px)", minHeight: "500px" }}
              view={view as View}
              onView={handleViewChange}
              date={date}
              onNavigate={handleNavigate}
              onSelectEvent={handleEventSelect}
              eventPropGetter={eventStyleGetter}
              components={{
                toolbar: () => null, // Hide default toolbar as we rendered CustomToolbar outside
              }}
              popup
              views={['month', 'week', 'agenda']}
            />
          </div>
        )}
      </div>

      <CalendarEventDialog 
        event={selectedEvent}
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
      />
    </div>
  );
}