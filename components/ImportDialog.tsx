import React, { useState, useRef } from "react";
import { Upload, Lock } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./Dialog";
import { Button } from "./Button";
import { Textarea } from "./Textarea";
import { UpgradeModal } from "./UpgradeModal";
import { usePlanAccess } from "../helpers/usePlanAccess";
import { useImportSubscriptions } from "../helpers/useImportSubscriptions";
import styles from "./ImportDialog.module.css";

export interface ImportDialogProps {
  className?: string;
}

export const ImportDialog: React.FC<ImportDialogProps> = ({ className }) => {
  const { hasFeature } = usePlanAccess();
  const hasImportAccess = hasFeature("dataImport");
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [open, setOpen] = useState(false);
  const [jsonText, setJsonText] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const importMutation = useImportSubscriptions();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setJsonText(content);
    };
    reader.onerror = () => {
      toast.error("Failed to read the selected file.");
    };
    reader.readAsText(file);
    
    // Reset file input so the same file can be selected again
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleTriggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = () => {
    if (!jsonText.trim()) {
      toast.error("Please provide JSON data to import.");
      return;
    }

    importMutation.mutate(
      { data: jsonText },
      {
        onSuccess: (data) => {
          toast.success(`Import complete! Added ${data.imported}, Skipped ${data.skipped}.`);
          setOpen(false);
          setJsonText("");
        },
        onError: (error) => {
          toast.error(error.message || "Failed to import subscriptions.");
        },
      }
    );
  };

  // CSV/JSON import is a Pro+ feature. Starter users get an upgrade prompt
  // instead of a dialog that would only fail once they hit "Import".
  if (!hasImportAccess) {
    return (
      <>
        <Button
          variant="outline"
          className={className}
          onClick={() => setIsUpgradeOpen(true)}
        >
          <Lock className={styles.icon} />
          Import Data
        </Button>
        <UpgradeModal
          open={isUpgradeOpen}
          onOpenChange={setIsUpgradeOpen}
          feature="dataImport"
        />
      </>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className={className}>
          <Upload className={styles.icon} />
          Import Data
        </Button>
      </DialogTrigger>
      <DialogContent className={styles.dialogContent}>
        <DialogHeader>
          <DialogTitle>Import Subscriptions</DialogTitle>
          <DialogDescription>
            Upload a JSON file or paste your raw JSON data directly below to import your subscriptions in bulk.
          </DialogDescription>
        </DialogHeader>
        
        <div className={styles.body}>
          <div className={styles.fileSection}>
            <input
              type="file"
              accept=".json"
              ref={fileInputRef}
              onChange={handleFileChange}
              className={styles.hiddenInput}
            />
            <Button variant="secondary" onClick={handleTriggerFileSelect} className={styles.uploadButton}>
              Select .json File
            </Button>
            <span className={styles.orText}>or paste below</span>
          </div>

          <Textarea
            placeholder='[{"name": "Netflix", "amount": 15.99, ...}]'
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            className={styles.textarea}
            disableResize
          />
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)} disabled={importMutation.isPending}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={importMutation.isPending || !jsonText.trim()}>
            {importMutation.isPending ? "Importing..." : "Import"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};