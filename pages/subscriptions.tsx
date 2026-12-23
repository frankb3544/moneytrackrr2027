import React, { useState, useMemo } from "react";
import {
  Search,
  Plus,
  Filter,
  ArrowUpDown,
  LayoutGrid,
  List,
  Grid2x2,
  Table,
} from "lucide-react";
import { useSubscriptions, useDeleteSubscription, useCreateSubscription } from "../helpers/subscriptionHooks";
import { SubscriptionForm } from "../components/SubscriptionForm";
import { SubscriptionCard } from "../components/SubscriptionCard";
import { SubscriptionCardCompact } from "../components/SubscriptionCardCompact";
import { SubscriptionCardList } from "../components/SubscriptionCardList";
import { SubscriptionTableView } from "../components/SubscriptionTableView";
import { UpgradeModal } from "../components/UpgradeModal";
import { ImportDialog } from "../components/ImportDialog";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/Select";
import { ToggleGroup, ToggleGroupItem } from "../components/ToggleGroup";
import { Skeleton } from "../components/Skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "../components/Dialog";
import { toast } from "sonner";
import {
  SubscriptionCategoryArrayValues,
  BillingFrequencyArrayValues,
  Subscriptions,
} from "../helpers/schema";
import { Selectable } from "kysely";
import styles from "./subscriptions.module.css";

type SortOption = "name" | "amount" | "nextCharge" | "created";
type ViewMode = "grid" | "list" | "compact" | "table";

export default function SubscriptionsPage() {
  const { data, isFetching } = useSubscriptions();
  const deleteMutation = useDeleteSubscription();
  const createMutation = useCreateSubscription();
  
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [frequencyFilter, setFrequencyFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SortOption>("created");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSubscription, setEditingSubscription] = useState<Selectable<Subscriptions> | undefined>(undefined);
  
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);

  // Group subscriptions by parent
  const { parentSubscriptions, childrenMap } = useMemo(() => {
    if (!data?.subscriptions) {
      return { parentSubscriptions: [], childrenMap: new Map() };
    }

    // First filter
    const filtered = data.subscriptions.filter((sub) => {
      const matchesSearch = sub.name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = categoryFilter === "all" || sub.category === categoryFilter;
      const matchesFrequency = frequencyFilter === "all" || sub.billingFrequency === frequencyFilter;
      const matchesStatus =
        statusFilter === "all" || sub.status === statusFilter;

      return matchesSearch && matchesCategory && matchesFrequency && matchesStatus;
    });

    // Sort
    const sorted = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name);
        case "amount":
          return (Number(b.avgMonthlyAmount) || 0) - (Number(a.avgMonthlyAmount) || 0);
        case "nextCharge":
          if (!a.nextExpectedCharge) return 1;
          if (!b.nextExpectedCharge) return -1;
          return new Date(a.nextExpectedCharge).getTime() - new Date(b.nextExpectedCharge).getTime();
        case "created":
          return (new Date(b.createdAt || 0).getTime()) - (new Date(a.createdAt || 0).getTime());
        default:
          return 0;
      }
    });

    // Group by parent
    const childMap = new Map<number, Selectable<Subscriptions>[]>();
    const parents: Selectable<Subscriptions>[] = [];

    sorted.forEach((sub) => {
      if (sub.parentSubscriptionId) {
        const existing = childMap.get(sub.parentSubscriptionId) || [];
        childMap.set(sub.parentSubscriptionId, [...existing, sub]);
      } else {
        parents.push(sub);
      }
    });

    return {
      parentSubscriptions: parents,
      childrenMap: childMap,
    };
  }, [data, search, categoryFilter, frequencyFilter, statusFilter, sortBy]);

  // Check if deleting a parent (has children)
  const subscriptionToDelete = useMemo(() => {
    if (!deleteId || !data?.subscriptions) return null;
    return data.subscriptions.find(sub => sub.id === deleteId);
  }, [deleteId, data]);

  const childrenOfDeleteTarget = useMemo(() => {
    if (!deleteId) return [];
    return childrenMap.get(deleteId) || [];
  }, [deleteId, childrenMap]);

  const handleAdd = () => {
    setEditingSubscription(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (sub: Selectable<Subscriptions>) => {
    setEditingSubscription(sub);
    setIsFormOpen(true);
  };

  const handleDeleteClick = (id: number) => {
    setDeleteId(id);
  };

  const confirmDelete = async () => {
    if (deleteId) {
      try {
        await deleteMutation.mutateAsync(deleteId);
        toast.success("Subscription deleted");
        setDeleteId(null);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Failed to delete");
      }
    }
  };

  const handleAddChild = async (parentId: number, name: string, amount: number) => {
    try {
      await createMutation.mutateAsync({
        name,
        avgMonthlyAmount: amount,
        billingFrequency: "monthly",
        status: "active",
        parentSubscriptionId: parentId,
      });
      toast.success("Item added");
    } catch (error) {
      if (error instanceof Error && error.message.includes("TIER_LIMIT_REACHED")) {
        setIsUpgradeModalOpen(true);
      } else {
        toast.error(error instanceof Error ? error.message : "Failed to add item");
      }
      throw error;
    }
  };

  const handleDeleteChild = async (id: number) => {
    try {
      await deleteMutation.mutateAsync(id);
      toast.success("Item deleted");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete");
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Subscriptions</h1>
          <p className={styles.subtitle}>Manage your recurring expenses</p>
        </div>
        <div className={styles.headerActions}>
          <ImportDialog />
          <Button onClick={handleAdd}>
            <Plus size={16} /> Add Subscription
          </Button>
        </div>
      </div>

      <div className={styles.controls}>
        <div className={styles.searchContainer}>
          <Search className={styles.searchIcon} size={16} />
          <Input
            placeholder="Search subscriptions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={styles.searchInput}
          />
        </div>
        
        <div className={styles.filtersRow}>
          <div className={styles.filters}>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className={styles.filterSelect}>
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {SubscriptionCategoryArrayValues.map((cat) => (
                <SelectItem key={cat} value={cat} className={styles.capitalize}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={frequencyFilter} onValueChange={setFrequencyFilter}>
            <SelectTrigger className={styles.filterSelect}>
              <SelectValue placeholder="Frequency" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Frequencies</SelectItem>
              {BillingFrequencyArrayValues.map((freq) => (
                <SelectItem key={freq} value={freq} className={styles.capitalize}>
                  {freq}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className={styles.filterSelect}>
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="paused">Paused</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={(val: any) => setSortBy(val)}>
            <SelectTrigger className={styles.filterSelect}>
              <ArrowUpDown size={14} style={{ marginRight: 8 }} />
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name">Name</SelectItem>
              <SelectItem value="amount">Amount (High to Low)</SelectItem>
              <SelectItem value="nextCharge">Next Charge Date</SelectItem>
              <SelectItem value="created">Date Added</SelectItem>
            </SelectContent>
          </Select>
          </div>

          <ToggleGroup type="single" value={viewMode} onValueChange={(val) => val && setViewMode(val as ViewMode)}>
            <ToggleGroupItem value="grid" aria-label="Grid view">
              <LayoutGrid size={16} />
            </ToggleGroupItem>
            <ToggleGroupItem value="list" aria-label="List view">
              <List size={16} />
            </ToggleGroupItem>
            <ToggleGroupItem value="compact" aria-label="Compact view">
              <Grid2x2 size={16} />
            </ToggleGroupItem>
            <ToggleGroupItem value="table" aria-label="Table view">
              <Table size={16} />
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>

      {isFetching ? (
        <div className={styles.loadingGrid}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className={styles.cardSkeleton} />
          ))}
        </div>
      ) : parentSubscriptions.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>
            <Filter size={48} />
          </div>
          <h3>No subscriptions found</h3>
          <p>Try adjusting your filters or add a new subscription.</p>
          {search || categoryFilter !== "all" ? (
            <Button 
              variant="outline" 
              onClick={() => {
                setSearch("");
                setCategoryFilter("all");
                setFrequencyFilter("all");
                setStatusFilter("all");
              }}
            >
              Clear Filters
            </Button>
          ) : (
            <Button onClick={handleAdd}>Add Subscription</Button>
          )}
        </div>
      ) : viewMode === "table" ? (
        <SubscriptionTableView
          subscriptions={parentSubscriptions}
          childrenMap={childrenMap}
          onEdit={handleEdit}
          onDelete={handleDeleteClick}
        />
      ) : (
        <div className={
          viewMode === "compact" ? styles.compactGrid :
          viewMode === "list" ? styles.listGrid :
          styles.grid
        }>
          {parentSubscriptions.map((parent) => {
            const children = childrenMap.get(parent.id) || [];

            if (viewMode === "compact") {
              return (
                <SubscriptionCardCompact
                  key={parent.id}
                  subscription={parent}
                  children={children}
                  onEdit={handleEdit}
                  onDelete={handleDeleteClick}
                />
              );
            }

            if (viewMode === "list") {
              return (
                <SubscriptionCardList
                  key={parent.id}
                  subscription={parent}
                  children={children}
                  onEdit={handleEdit}
                  onDelete={handleDeleteClick}
                />
              );
            }

            return (
              <SubscriptionCard
                key={parent.id}
                subscription={parent}
                children={children}
                onEdit={handleEdit}
                onDelete={handleDeleteClick}
                onAddChild={handleAddChild}
                onDeleteChild={handleDeleteChild}
              />
            );
          })}
        </div>
      )}

      <SubscriptionForm
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        subscription={editingSubscription}
        onTierLimitReached={() => setIsUpgradeModalOpen(true)}
      />

      <Dialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Subscription</DialogTitle>
            <DialogDescription>
              {childrenOfDeleteTarget.length > 0 ? (
                <>
                  This subscription has {childrenOfDeleteTarget.length} sub-item{childrenOfDeleteTarget.length > 1 ? 's' : ''}. 
                  Deleting it will also delete all sub-items. This action cannot be undone.
                </>
              ) : (
                "Are you sure you want to delete this subscription? This action cannot be undone."
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setDeleteId(null)}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={confirmDelete}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <UpgradeModal 
        open={isUpgradeModalOpen} 
        onOpenChange={setIsUpgradeModalOpen} 
      />
    </div>
  );
}