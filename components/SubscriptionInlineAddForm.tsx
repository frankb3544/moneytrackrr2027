import React, { useState } from "react";
import { Button } from "./Button";
import { Input } from "./Input";
import { X, Check } from "lucide-react";
import styles from "./SubscriptionInlineAddForm.module.css";

interface SubscriptionInlineAddFormProps {
  onSave: (name: string, amount: number) => Promise<void>;
  onCancel: () => void;
  className?: string;
}

export const SubscriptionInlineAddForm: React.FC<SubscriptionInlineAddFormProps> = ({
  onSave,
  onCancel,
  className,
}) => {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim() || !amount) return;
    
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount < 0) return;

    setIsSaving(true);
    try {
      await onSave(name.trim(), parsedAmount);
      setName("");
      setAmount("");
    } finally {
      setIsSaving(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSave();
    } else if (e.key === "Escape") {
      e.preventDefault();
      onCancel();
    }
  };

  return (
    <div className={`${styles.container} ${className || ""}`} onKeyDown={handleKeyDown}>
      <Input
        placeholder="Item name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className={styles.nameInput}
        autoFocus
      />
      <Input
        type="number"
        placeholder="Amount"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        className={styles.amountInput}
        step="0.01"
        min="0"
      />
      <div className={styles.actions}>
        <Button
          size="icon-sm"
          onClick={handleSave}
          disabled={!name.trim() || !amount || isSaving}
          title="Save"
        >
          <Check size={16} />
        </Button>
        <Button
          size="icon-sm"
          variant="ghost"
          onClick={onCancel}
          disabled={isSaving}
          title="Cancel"
        >
          <X size={16} />
        </Button>
      </div>
    </div>
  );
};