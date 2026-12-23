import React, { useState } from "react";
import {
  FileSpreadsheet,
  FileText,
  FileJson,
  Download,
  Loader2,
  List,
  PiggyBank,
  Lightbulb,
  BarChart2,
  ChevronDown,
  Lock,
} from "lucide-react";
import { useExportSubscriptions } from "../helpers/exportHooks";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "./Dialog";
import { Button } from "./Button";
import { Checkbox } from "./Checkbox";
import { Badge } from "./Badge";
import { UpgradeModal } from "./UpgradeModal";
import { usePlanAccess } from "../helpers/usePlanAccess";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "./Collapsible";
import { SubscriptionCategoryArrayValues, SubscriptionStatusArrayValues, type SubscriptionCategory } from "../helpers/schema";
import type { InputType } from "../endpoints/subscriptions/export_POST.schema";
import styles from "./ExportDialog.module.css";

type ExportFormat = "csv" | "pdf" | "json";
type ContentType = "subscriptions" | "budget" | "insights" | "spending_breakdown";
type StatusFilter = "active" | "paused" | "cancelled";

const CONTENT_OPTIONS: { id: ContentType; label: string; description: string; icon: React.ReactNode }[] = [
  {
    id: "subscriptions",
    label: "Subscriptions List",
    description: "Full list of your subscriptions with amounts and dates",
    icon: <List size={18} />,
  },
  {
    id: "budget",
    label: "Budget Summary",
    description: "Your monthly budget and alert threshold settings",
    icon: <PiggyBank size={18} />,
  },
  {
    id: "insights",
    label: "Insights Report",
    description: "Spending totals, active vs paused counts, and budget usage",
    icon: <Lightbulb size={18} />,
  },
  {
    id: "spending_breakdown",
    label: "Spending Breakdown",
    description: "Monthly spend grouped by category",
    icon: <BarChart2 size={18} />,
  },
];

const FORMAT_OPTIONS: { id: ExportFormat; label: string; description: string; icon: React.ReactNode; colorClass: string }[] = [
  {
    id: "csv",
    label: "CSV",
    description: "Best for spreadsheets and data tools",
    icon: <FileSpreadsheet size={20} />,
    colorClass: "csvIcon",
  },
  {
    id: "pdf",
    label: "PDF",
    description: "Formatted report, best for printing",
    icon: <FileText size={20} />,
    colorClass: "pdfIcon",
  },
  {
    id: "json",
    label: "JSON",
    description: "Raw data for developers and integrations",
    icon: <FileJson size={20} />,
    colorClass: "jsonIcon",
  },
];

const STATUS_LABELS: Record<StatusFilter, string> = {
  active: "Active",
  paused: "Paused",
  cancelled: "Cancelled",
};

const CATEGORY_LABELS: Record<string, string> = {
  ai_software: "AI Software",
  finance: "Finance",
  other: "Other",
  real_estate_fees: "Real Estate Fees",
  real_estate_software: "Real Estate Software",
  shopping: "Shopping",
  software: "Software",
  utilities: "Utilities",
  vibe_coding: "Vibe Coding",
  video_editing: "Video Editing",
};

interface ExportDialogProps {
  className?: string;
  children?: React.ReactNode;
}

export const ExportDialog: React.FC<ExportDialogProps> = ({ className, children }) => {
  const { hasFeature } = usePlanAccess();
  const hasExportAccess = hasFeature("dataExport");
  const hasAdvancedExport = hasFeature("advancedExport");
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>("csv");
  const [selectedContent, setSelectedContent] = useState<Set<ContentType>>(
    new Set(["subscriptions"])
  );
  const [selectedStatuses, setSelectedStatuses] = useState<Set<StatusFilter>>(
    new Set(SubscriptionStatusArrayValues as StatusFilter[])
  );
  const [selectedCategories, setSelectedCategories] = useState<Set<string>>(
    new Set(SubscriptionCategoryArrayValues)
  );
  const [filtersOpen, setFiltersOpen] = useState(false);

  const { mutate: exportSubs, isPending, error } = useExportSubscriptions();

  const toggleContent = (id: ContentType) => {
    setSelectedContent((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleStatus = (status: StatusFilter) => {
    setSelectedStatuses((prev) => {
      const next = new Set(prev);
      if (next.has(status)) {
        next.delete(status);
      } else {
        next.add(status);
      }
      return next;
    });
  };

  const toggleCategory = (category: string) => {
    setSelectedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(category)) {
        next.delete(category);
      } else {
        next.add(category);
      }
      return next;
    });
  };

  const toggleAllCategories = () => {
    if (selectedCategories.size === SubscriptionCategoryArrayValues.length) {
      setSelectedCategories(new Set());
    } else {
      setSelectedCategories(new Set(SubscriptionCategoryArrayValues));
    }
  };

  const handleExport = () => {
    const contentTypes = Array.from(selectedContent) as InputType["contentTypes"];
        const statusArray = Array.from(selectedStatuses);
        const categoriesArray = Array.from(selectedCategories) as SubscriptionCategory[];

    const input: InputType = {
      format: selectedFormat,
      contentTypes,
      filters: {
        status: statusArray.length > 0 ? statusArray : undefined,
        categories: categoriesArray.length > 0 ? categoriesArray : undefined,
      },
    };

    exportSubs(input, {
      onSuccess: () => {
        setIsOpen(false);
      },
    });
  };

  const sectionCount = selectedContent.size;
  const canExport = sectionCount > 0;

  // Exporting data is a Pro+ feature. Starter users get an upgrade prompt
  // instead of a dialog that would only fail once they hit "Export".
  if (!hasExportAccess) {
    return (
      <>
        <Button
          variant="outline"
          className={className}
          onClick={() => setIsUpgradeOpen(true)}
        >
          <Lock size={16} />
          Export
        </Button>
        <UpgradeModal
          open={isUpgradeOpen}
          onOpenChange={setIsUpgradeOpen}
          feature="dataExport"
        />
      </>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button variant="outline" className={className}>
            <Download size={16} />
            Export
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className={styles.content}>
        <DialogHeader>
          <DialogTitle>Export Data</DialogTitle>
          <DialogDescription>
            Customize what to include and how to export your data.
          </DialogDescription>
        </DialogHeader>

        <div className={styles.scrollBody}>
          {/* Content Selection */}
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Content</h3>
            <div className={styles.contentGrid}>
              {CONTENT_OPTIONS.map((option) => {
                const checked = selectedContent.has(option.id);
                return (
                  <label
                    key={option.id}
                    className={`${styles.contentCard} ${checked ? styles.contentCardChecked : ""}`}
                  >
                    <Checkbox
                      checked={checked}
                      onChange={() => toggleContent(option.id)}
                      className={styles.hiddenCheckbox}
                    />
                    <div className={styles.contentCardIcon}>{option.icon}</div>
                    <div className={styles.contentCardInfo}>
                      <span className={styles.contentCardLabel}>{option.label}</span>
                      <span className={styles.contentCardDesc}>{option.description}</span>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Filters */}
          <div className={styles.section}>
            <Collapsible open={filtersOpen} onOpenChange={setFiltersOpen}>
              <CollapsibleTrigger asChild>
                <button className={`${styles.filtersToggle} ${filtersOpen ? styles.filtersToggleOpen : ""}`}>
                  <span className={styles.sectionTitle}>Filters</span>
                  <ChevronDown size={16} className={styles.chevron} />
                </button>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className={styles.filtersBody}>
                  {/* Status filter */}
                  <div className={styles.filterGroup}>
                    <p className={styles.filterGroupLabel}>Status</p>
                    <div className={styles.checkboxRow}>
                      {(SubscriptionStatusArrayValues as StatusFilter[]).map((status) => (
                        <label key={status} className={styles.checkboxLabel}>
                          <Checkbox
                            checked={selectedStatuses.has(status)}
                            onChange={() => toggleStatus(status)}
                          />
                          <span>{STATUS_LABELS[status]}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Categories filter */}
                  <div className={styles.filterGroup}>
                    <div className={styles.filterGroupHeader}>
                      <p className={styles.filterGroupLabel}>Categories</p>
                      <button className={styles.toggleAllBtn} onClick={toggleAllCategories}>
                        {selectedCategories.size === SubscriptionCategoryArrayValues.length
                          ? "Deselect all"
                          : "Select all"}
                      </button>
                    </div>
                    <div className={styles.categoryGrid}>
                      {SubscriptionCategoryArrayValues.map((category) => (
                        <label key={category} className={styles.checkboxLabel}>
                          <Checkbox
                            checked={selectedCategories.has(category)}
                            onChange={() => toggleCategory(category)}
                          />
                          <span>{CATEGORY_LABELS[category] ?? category}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </CollapsibleContent>
            </Collapsible>
          </div>

          {/* Format Selection */}
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Format</h3>
            <div className={styles.formatRow}>
              {FORMAT_OPTIONS.map((fmt) => {
                const isLocked = fmt.id === "pdf" && !hasAdvancedExport;
                return (
                  <button
                    key={fmt.id}
                    className={`${styles.formatCard} ${selectedFormat === fmt.id ? styles.formatCardSelected : ""}`}
                    onClick={() => (isLocked ? setIsUpgradeOpen(true) : setSelectedFormat(fmt.id))}
                    disabled={isPending}
                    aria-disabled={isLocked}
                  >
                    <div className={`${styles.formatIcon} ${styles[fmt.colorClass]}`}>
                      {isLocked ? <Lock size={20} /> : fmt.icon}
                    </div>
                    <span className={styles.formatLabelRow}>
                      <span className={styles.formatLabel}>{fmt.label}</span>
                      {isLocked && (
                        <Badge variant="secondary" className={styles.lockBadge}>
                          Business
                        </Badge>
                      )}
                    </span>
                    <span className={styles.formatDesc}>
                      {isLocked ? "Upgrade to Business to export PDF reports" : fmt.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Error */}
          {error && (
            <p className={styles.errorText}>{error.message}</p>
          )}
        </div>

        {/* Footer */}
        <div className={styles.footer}>
          <Button
            onClick={handleExport}
            disabled={!canExport || isPending}
          >
            {isPending ? (
              <>
                <Loader2 size={16} className={styles.spin} />
                Exporting…
              </>
            ) : (
              <>
                <Download size={16} />
                Export {sectionCount} section{sectionCount !== 1 ? "s" : ""} as {selectedFormat.toUpperCase()}
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};