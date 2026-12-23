import React from "react";
import { format } from "date-fns";
import { 
  Calendar as CalendarIcon, 
  CreditCard, 
  Tag, 
  PauseCircle, 
  PlayCircle, 
  ExternalLink 
} from "lucide-react";
import { Link } from "react-router-dom";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "./Dialog";
import { Button } from "./Button";
import { Badge } from "./Badge";
import { CalendarEvent } from "../helpers/subscriptionCalendarEvents";
import { useUpdateSubscription } from "../helpers/subscriptionHooks";
import styles from "./CalendarEventDialog.module.css";

interface CalendarEventDialogProps {
  event: CalendarEvent | null;
  isOpen: boolean;
  onClose: () => void;
}

export const CalendarEventDialog: React.FC<CalendarEventDialogProps> = ({
  event,
  isOpen,
  onClose,
}) => {
  const { mutate: updateSubscription, isPending } = useUpdateSubscription();

  if (!event) return null;

  const sub = event.resource;

  const handleToggleActive = () => {
    updateSubscription(
      {
        id: sub.id,
        status: sub.status === 'active' ? 'paused' : 'active',
      },
      {
        onSuccess: () => {
          onClose();
        },
      }
    );
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className={styles.dialogContent}>
        <DialogHeader>
          <div className={styles.headerRow}>
            <DialogTitle className={styles.title}>{sub.name}</DialogTitle>
            <Badge variant={sub.status === 'active' ? "success" : "warning"}>
              {sub.status === 'active' ? "Active" : "Paused"}
            </Badge>
          </div>
        </DialogHeader>

        <div className={styles.body}>
          <div className={styles.amountDisplay}>
            <span className={styles.amountLabel}>Amount Due</span>
            <span className={styles.amountValue}>{formatCurrency(event.amount)}</span>
          </div>

          <div className={styles.detailsGrid}>
            <div className={styles.detailItem}>
              <CalendarIcon size={16} className={styles.icon} />
              <div className={styles.detailContent}>
                <span className={styles.detailLabel}>Date</span>
                <span className={styles.detailValue}>
                  {format(event.start, "MMMM d, yyyy")}
                </span>
              </div>
            </div>

            <div className={styles.detailItem}>
              <CreditCard size={16} className={styles.icon} />
              <div className={styles.detailContent}>
                <span className={styles.detailLabel}>Frequency</span>
                <span className={`${styles.detailValue} ${styles.capitalize}`}>{sub.billingFrequency}</span>
              </div>
            </div>

            <div className={styles.detailItem}>
              <Tag size={16} className={styles.icon} />
              <div className={styles.detailContent}>
                <span className={styles.detailLabel}>Category</span>
                <span className={`${styles.detailValue} ${styles.capitalize}`}>{sub.category}</span>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className={styles.footer}>
          <Button 
            variant="outline" 
            onClick={handleToggleActive}
            disabled={isPending}
            className={styles.actionButton}
          >
            {sub.status === 'active' ? (
              <>
                <PauseCircle size={16} /> Pause
              </>
            ) : (
              <>
                <PlayCircle size={16} /> Resume
              </>
            )}
          </Button>
          
          <Button asChild className={styles.actionButton}>
            <Link to="/subscriptions">
              <ExternalLink size={16} /> Edit Details
            </Link>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};