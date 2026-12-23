import React, { useEffect, useState, useRef } from "react";
import { z } from "zod";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import {
  Form,
  useForm,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
  FormDescription,
} from "./Form";
import { Input } from "./Input";
import { Button } from "./Button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./Select";
import { Textarea } from "./Textarea";
import { Popover, PopoverContent, PopoverTrigger } from "./Popover";
import { Calendar } from "./Calendar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "./Dialog";
import {
  SubscriptionCategoryArrayValues,
  BillingFrequencyArrayValues,
  SubscriptionStatusArrayValues,
  Subscriptions,
} from "../helpers/schema";
import { useCreateSubscription, useUpdateSubscription } from "../helpers/subscriptionHooks";
import { Selectable } from "kysely";
import { domainResolver } from "../helpers/domainResolver";
import { toast } from "sonner";
import styles from "./SubscriptionForm.module.css";

// Schema for the form - dynamic validation based on status
const formSchema = z.object({
  name: z.string().min(1, "Name is required"),
  category: z.enum(SubscriptionCategoryArrayValues).optional(),
  billingFrequency: z.enum(BillingFrequencyArrayValues),
  amount: z.coerce.number().min(0, "Amount must be positive"),
  iconUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  domain: z.string().optional(),
  nextExpectedCharge: z.date().optional(),
  startDate: z.date().optional(),
  notes: z.string().optional(),
  status: z.enum(SubscriptionStatusArrayValues).default('active'),
  cancelledAt: z.date().optional(),
}).refine((data) => {
  // If status is cancelled, cancelledAt is required
  if (data.status === 'cancelled' && !data.cancelledAt) {
    return false;
  }
  return true;
}, {
  message: "Cancelled date is required when status is cancelled",
  path: ["cancelledAt"],
});

type FormValues = z.infer<typeof formSchema>;

interface SubscriptionFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subscription?: Selectable<Subscriptions>; // If provided, we are in edit mode
  parentSubscriptionId?: number; // If provided, we are adding a sub-subscription
  parentSubscription?: Selectable<Subscriptions>; // For display purposes
  onTierLimitReached?: () => void;
}

export const SubscriptionForm: React.FC<SubscriptionFormProps> = ({
  open,
  onOpenChange,
  subscription,
  parentSubscriptionId,
  parentSubscription,
  onTierLimitReached,
}) => {
  const isEdit = !!subscription;
  
  // Determine if we are working with a sub-subscription context
  // Either we are creating a new one with a parentId, or editing one that has a parentId
  const effectiveParentId = parentSubscriptionId ?? subscription?.parentSubscriptionId ?? undefined;
  
  const createMutation = useCreateSubscription();
  const updateMutation = useUpdateSubscription();

  const domainManuallyEdited = useRef<boolean>(false);

  // Calculate initial amount based on avgMonthlyAmount and frequency
  const getInitialAmount = () => {
    if (!subscription) return 0;
    const avg = Number(subscription.avgMonthlyAmount || 0);
    switch (subscription.billingFrequency) {
      case "yearly":
        return avg * 12;
      case "quarterly":
        return avg * 3;
      case "weekly":
        return (avg * 12) / 52;
      default:
        return avg;
    }
  };

  const form = useForm({
    defaultValues: {
      name: "",
      category: "other", // Default will be overwritten in useEffect if parent exists
      billingFrequency: "monthly",
      amount: 0,
      iconUrl: "",
      domain: "",
      notes: "",
      status: "active",
      nextExpectedCharge: undefined,
      startDate: undefined,
      cancelledAt: undefined,
    },
    schema: formSchema,
  });

  // Handle status changes to manage cancelledAt
  useEffect(() => {
    const currentStatus = form.values.status;
    const currentCancelledAt = form.values.cancelledAt;
    
    if (currentStatus === 'cancelled' && !currentCancelledAt) {
      // When changing to cancelled, default to today
      form.setValues((prev) => ({
        ...prev,
        cancelledAt: new Date(),
      }));
    } else if (currentStatus !== 'cancelled' && currentCancelledAt) {
      // When changing away from cancelled, clear the date
      form.setValues((prev) => ({
        ...prev,
        cancelledAt: undefined,
      }));
    }
  }, [form.values.status, form.setValues]);

  // Handle auto-domain resolution
  useEffect(() => {
    if (!domainManuallyEdited.current && form.values.name) {
      const resolved = domainResolver.resolveDomain(form.values.name);
      if (resolved) {
        form.setValues((prev) => ({ ...prev, domain: resolved }));
      }
    }
  }, [form.values.name, form.setValues]);

  // Reset form when opening/closing or changing subscription
  useEffect(() => {
    if (open) {
      domainManuallyEdited.current = false;
      if (subscription) {
        form.setValues({
          name: subscription.name,
          category: subscription.category || "other",
          billingFrequency: subscription.billingFrequency || "monthly",
          amount: Number(getInitialAmount().toFixed(2)),
          iconUrl: subscription.iconUrl || "",
          domain: subscription.domain || (subscription.name ? domainResolver.resolveDomain(subscription.name) || "" : ""),
          notes: subscription.notes || "",
          status: subscription.status || "active",
          nextExpectedCharge: subscription.nextExpectedCharge ? new Date(subscription.nextExpectedCharge) : undefined,
          startDate: subscription.startDate ? new Date(subscription.startDate) : undefined,
          cancelledAt: subscription.cancelledAt ? new Date(subscription.cancelledAt) : undefined,
        });
      } else {
        // New subscription
        // Inherit category from parent if available
        const defaultCategory = parentSubscription?.category || "other";
        
        form.setValues({
          name: "",
          category: defaultCategory,
          billingFrequency: "monthly",
          amount: 0,
          iconUrl: "",
          domain: "",
          notes: "",
          status: "active",
          nextExpectedCharge: undefined,
          startDate: undefined,
          cancelledAt: undefined,
        });
      }
    }
  }, [open, subscription, parentSubscription, form.setValues]);

  const calculateAvgMonthly = (amount: number, frequency: string) => {
    switch (frequency) {
      case "yearly":
        return amount / 12;
      case "quarterly":
        return amount / 3;
      case "weekly":
        return (amount * 52) / 12;
      default:
        return amount;
    }
  };

  const calculateYearly = (amount: number, frequency: string) => {
    switch (frequency) {
      case "yearly":
        return amount;
      case "quarterly":
        return amount * 4;
      case "weekly":
        return amount * 52;
      default:
        return amount * 12;
    }
  };

  const onSubmit = async (values: FormValues) => {
    const avgMonthlyAmount = calculateAvgMonthly(values.amount, values.billingFrequency);
    
    // If we have a parent, use its category if the user cleared the selection (though UI shouldn't allow clearing select easily)
    // or if the user didn't change it.
    // Ideally, the backend also handles inheritance if category is missing, but our form validation requires it currently unless we relax it.
    // The schema allows optional, so we can pass undefined if it's not set.
    
    try {
      if (isEdit && subscription) {
        await updateMutation.mutateAsync({
          id: subscription.id,
          name: values.name,
          category: values.category,
          billingFrequency: values.billingFrequency,
          avgMonthlyAmount,
          iconUrl: values.iconUrl || undefined,
          domain: values.domain ? domainResolver.cleanDomain(values.domain) : undefined,
          notes: values.notes,
          status: values.status,
          nextExpectedCharge: values.nextExpectedCharge?.toISOString(),
          startDate: values.startDate?.toISOString(),
          cancelledAt: values.cancelledAt?.toISOString(),
          parentSubscriptionId: effectiveParentId, // Maintain or set parent relationship
        });
      } else {
        await createMutation.mutateAsync({
          name: values.name,
          category: values.category,
          billingFrequency: values.billingFrequency,
          avgMonthlyAmount,
          iconUrl: values.iconUrl || undefined,
          domain: values.domain ? domainResolver.cleanDomain(values.domain) : undefined,
          notes: values.notes,
          status: values.status,
          nextExpectedCharge: values.nextExpectedCharge?.toISOString(),
          startDate: values.startDate?.toISOString(),
          cancelledAt: values.cancelledAt?.toISOString(),
          parentSubscriptionId: effectiveParentId,
        });
      }
      onOpenChange(false);
    } catch (error) {
      console.error("Failed to save subscription", error);
      if (error instanceof Error && error.message.includes("TIER_LIMIT_REACHED")) {
        onOpenChange(false);
        if (onTierLimitReached) {
          onTierLimitReached();
        } else {
          toast.error("Starter plan allows up to 3 active subscriptions. Please upgrade to add more.");
        }
      }
    }
  };

  const yearlyEstimate = calculateYearly(form.values.amount, form.values.billingFrequency);

  const getDialogTitle = () => {
    if (isEdit) {
      return "Edit Subscription";
    }
    if (parentSubscription) {
      return `Add Add-on for ${parentSubscription.name}`;
    }
    return "Add Subscription";
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "active":
        return "Active";
      case "paused":
        return "Paused";
      case "cancelled":
        return "Cancelled";
      default:
        return status;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={styles.dialogContent}>
        <DialogHeader>
          <DialogTitle>{getDialogTitle()}</DialogTitle>
          {parentSubscription && (
             <div className={styles.subtitle}>
               This will be created as a sub-subscription under {parentSubscription.name}.
             </div>
          )}
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className={styles.form}>
            <div className={styles.grid}>
              <FormItem name="name" className={styles.fullWidth}>
                <FormLabel>Service Name</FormLabel>
                <FormControl>
                  <Input
                    placeholder="e.g. Netflix, Spotify"
                    value={form.values.name}
                    onChange={(e) =>
                      form.setValues((prev) => ({ ...prev, name: e.target.value }))
                    }
                  />
                </FormControl>
                <FormMessage />
              </FormItem>

              <FormItem name="domain" className={styles.fullWidth}>
                <FormLabel>Domain</FormLabel>
                <FormControl>
                  <Input
                    placeholder="e.g. netflix.com"
                    value={form.values.domain}
                    onChange={(e) => {
                      domainManuallyEdited.current = true;
                      form.setValues((prev) => ({ ...prev, domain: e.target.value }));
                    }}
                  />
                </FormControl>
                <FormDescription>
                  Used to fetch the service logo automatically
                </FormDescription>
                <FormMessage />
              </FormItem>

              <FormItem name="category">
                <FormLabel>Category</FormLabel>
                <Select
                  value={form.values.category}
                  onValueChange={(val: any) =>
                    form.setValues((prev) => ({ ...prev, category: val }))
                  }
                  // If inheriting from parent, we could optionally disable this field or leave it editable
                  // We'll leave it editable but it defaults to parent's category
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {SubscriptionCategoryArrayValues.map((cat) => (
                      <SelectItem key={cat} value={cat} className={styles.capitalize}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {parentSubscription && (
                  <FormDescription>
                    Defaults to parent category ({parentSubscription.category})
                  </FormDescription>
                )}
                <FormMessage />
              </FormItem>

              <FormItem name="billingFrequency">
                <FormLabel>Frequency</FormLabel>
                <Select
                  value={form.values.billingFrequency}
                  onValueChange={(val: any) =>
                    form.setValues((prev) => ({ ...prev, billingFrequency: val }))
                  }
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select frequency" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {BillingFrequencyArrayValues.map((freq) => (
                      <SelectItem key={freq} value={freq} className={styles.capitalize}>
                        {freq}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>

              <FormItem name="amount">
                <FormLabel>Amount (per cycle)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={form.values.amount}
                    onChange={(e) =>
                      form.setValues((prev) => ({
                        ...prev,
                        amount: parseFloat(e.target.value) || 0,
                      }))
                    }
                  />
                </FormControl>
                <FormDescription>
                  ~${yearlyEstimate.toFixed(2)} / year
                </FormDescription>
                <FormMessage />
              </FormItem>

              <FormItem name="status">
                <FormLabel>Status</FormLabel>
                <Select
                  value={form.values.status}
                  onValueChange={(val: any) =>
                    form.setValues((prev) => ({ ...prev, status: val }))
                  }
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {SubscriptionStatusArrayValues.map((status) => (
                      <SelectItem key={status} value={status} className={styles.capitalize}>
                        {getStatusLabel(status)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormDescription>
                  Set to paused or cancelled to stop tracking charges
                </FormDescription>
                <FormMessage />
              </FormItem>

              <FormItem name="nextExpectedCharge">
                <FormLabel>Next Charge</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant="outline"
                        className={`${styles.dateButton} ${
                          !form.values.nextExpectedCharge ? styles.mutedText : ""
                        }`}
                      >
                        {form.values.nextExpectedCharge ? (
                          format(form.values.nextExpectedCharge, "PPP")
                        ) : (
                          <span>Pick a date</span>
                        )}
                        <CalendarIcon className={styles.calendarIcon} />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className={styles.calendarPopover} align="start" removeBackgroundAndPadding>
                    <Calendar
                      mode="single"
                      selected={form.values.nextExpectedCharge}
                      onSelect={(date: Date | undefined) =>
                        form.setValues((prev) => ({
                          ...prev,
                          nextExpectedCharge: date,
                        }))
                      }
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>

              <FormItem name="startDate">
                <FormLabel>Start Date (Optional)</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant="outline"
                        className={`${styles.dateButton} ${
                          !form.values.startDate ? styles.mutedText : ""
                        }`}
                      >
                        {form.values.startDate ? (
                          format(form.values.startDate, "PPP")
                        ) : (
                          <span>Pick a date</span>
                        )}
                        <CalendarIcon className={styles.calendarIcon} />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className={styles.calendarPopover} align="start" removeBackgroundAndPadding>
                    <Calendar
                      mode="single"
                      selected={form.values.startDate}
                      onSelect={(date: Date | undefined) =>
                        form.setValues((prev) => ({
                          ...prev,
                          startDate: date,
                        }))
                      }
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>

              {form.values.status === 'cancelled' && (
                <FormItem name="cancelledAt">
                  <FormLabel>Cancelled Date</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          className={`${styles.dateButton} ${
                            !form.values.cancelledAt ? styles.mutedText : ""
                          }`}
                        >
                          {form.values.cancelledAt ? (
                            format(form.values.cancelledAt, "PPP")
                          ) : (
                            <span>Pick a date</span>
                          )}
                          <CalendarIcon className={styles.calendarIcon} />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className={styles.calendarPopover} align="start" removeBackgroundAndPadding>
                      <Calendar
                        mode="single"
                        selected={form.values.cancelledAt}
                        onSelect={(date: Date | undefined) =>
                          form.setValues((prev) => ({
                            ...prev,
                            cancelledAt: date,
                          }))
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormDescription>
                    When did you cancel this subscription?
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}

              <FormItem name="notes" className={styles.fullWidth}>
                <FormLabel>Notes</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Add any notes here..."
                    value={form.values.notes}
                    onChange={(e) =>
                      form.setValues((prev) => ({ ...prev, notes: e.target.value }))
                    }
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            </div>

            <DialogFooter>
              <Button
                variant="secondary"
                onClick={() => onOpenChange(false)}
                type="button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {createMutation.isPending || updateMutation.isPending
                  ? "Saving..."
                  : isEdit
                  ? "Save Changes"
                  : "Add Subscription"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};