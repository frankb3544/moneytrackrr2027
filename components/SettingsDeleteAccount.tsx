import React, { useState } from "react";
import { useForm, Form, FormItem, FormLabel, FormControl, FormMessage } from "./Form";
import { Input } from "./Input";
import { Button } from "./Button";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogFooter,
  DialogTrigger 
} from "./Dialog";
import { AlertTriangle, Trash2 } from "lucide-react";
import { schema as deleteSchema } from "../endpoints/user/delete_POST.schema";
import { useSettings } from "../helpers/useSettings";

// We don't need props for this one as it handles its own local state mostly
export const SettingsDeleteAccount = () => {
  const { deleteAccount } = useSettings();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const form = useForm({
    defaultValues: {
      confirmation: "" as "DELETE",
    },
    schema: deleteSchema,
  });

  const handleDeleteSubmit = (data: typeof form.values) => {
    deleteAccount.mutate(data);
  };

  const handleDialogChange = (open: boolean) => {
    setIsDeleteDialogOpen(open);
    if (!open) {
      form.setValues({ confirmation: "" as "DELETE" });
    }
  };

  return (
    <Dialog open={isDeleteDialogOpen} onOpenChange={handleDialogChange}>
      <DialogTrigger asChild>
        <Button variant="destructive">
          <Trash2 size={16} /> Delete Account
        </Button>
      </DialogTrigger>
      <DialogContent style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-4)" }}>
        <DialogHeader>
          <DialogTitle style={{ display: "flex", alignItems: "center", gap: "var(--spacing-2)", color: "var(--error)" }}>
            <AlertTriangle size={20} />
            Delete Account?
          </DialogTitle>
          <DialogDescription>
            This action is irreversible. All your subscriptions, uploaded statements, and account data will be permanently removed.
          </DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleDeleteSubmit)}>
            <FormItem name="confirmation">
              <FormLabel>Type <strong>DELETE</strong> to confirm</FormLabel>
              <FormControl>
                <Input 
                  placeholder="DELETE" 
                  value={form.values.confirmation}
                  onChange={(e) => form.setValues({ confirmation: e.target.value as "DELETE" })}
                  style={{ marginTop: "var(--spacing-2)" }}
                />
              </FormControl>
              <FormMessage />
            </FormItem>

            <DialogFooter>
              <Button 
                type="button" 
                variant="ghost" 
                onClick={() => setIsDeleteDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                variant="destructive"
                disabled={form.values.confirmation !== "DELETE" || deleteAccount.isPending}
              >
                {deleteAccount.isPending ? "Deleting..." : "Permanently Delete Account"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};