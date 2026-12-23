import React, { useEffect, useRef, useMemo } from "react";
import { useForm, Form, FormItem, FormLabel, FormControl, FormMessage, FormDescription } from "./Form";
import { Input } from "./Input";
import { Button } from "./Button";
import { Save } from "lucide-react";
import { User } from "../helpers/User";
import { schema as profileSchema } from "../endpoints/user/profile_POST.schema";
import { useSettings } from "../helpers/useSettings";

interface SettingsProfileFormProps {
  user: User;
}

export const SettingsProfileForm = ({ user }: SettingsProfileFormProps) => {
  const { updateProfile } = useSettings();
  
  const form = useForm({
    defaultValues: {
      displayName: user.displayName || "",
      avatarUrl: user.avatarUrl || "",
    },
    schema: profileSchema,
  });

  const { setValues } = form;
  const isInitialized = useRef(false);

  // Initialize form when user data is available, but only once or when user actually changes (e.g. re-login)
  // We check specific fields to avoid re-running if the user object reference changes but content is same.
  // Actually, since we are splitting components, we can just use key={user.id} in parent to force re-mount if user changes,
  // or just use useEffect to sync.
  useEffect(() => {
    // Only update if values are different to avoid loop
    // And we can also use a ref to prevent overwriting user input while they type if global state updates unrelatedly
    // But here we want to reflect remote changes? Usually form state is local until saved.
    // The previous infinite loop was likely due to `setValues` triggering render -> something causing `user` prop to be new ref -> effect runs again.
    
    // We will trust defaultValues for initial render.
    // If we want to support updates from server re-populating the form:
    if (!isInitialized.current) {
        setValues({
            displayName: user.displayName,
            avatarUrl: user.avatarUrl || "",
        });
        isInitialized.current = true;
    }
  }, [user.displayName, user.avatarUrl, setValues]);

  const handleSubmit = (data: typeof form.values) => {
    updateProfile.mutate(data);
  };

  // Validate purely for disabled state without triggering re-renders (which validateForm does)
  const isValid = useMemo(() => profileSchema.safeParse(form.values).success, [form.values]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)}>
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-4)" }}>
          <FormItem name="displayName">
            <FormLabel>Display Name</FormLabel>
            <FormControl>
              <Input 
                placeholder="Your name" 
                value={form.values.displayName}
                onChange={(e) => form.setValues(prev => ({ ...prev, displayName: e.target.value }))}
              />
            </FormControl>
            <FormMessage />
          </FormItem>

          <FormItem name="avatarUrl">
            <FormLabel>Avatar URL</FormLabel>
            <FormControl>
              <Input 
                placeholder="https://example.com/avatar.jpg" 
                value={form.values.avatarUrl}
                onChange={(e) => form.setValues(prev => ({ ...prev, avatarUrl: e.target.value }))}
              />
            </FormControl>
            <FormDescription>Link to an image for your profile picture.</FormDescription>
            <FormMessage />
          </FormItem>

          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "var(--spacing-2)" }}>
            <Button 
              type="submit" 
              disabled={updateProfile.isPending || !isValid}
            >
              {updateProfile.isPending ? "Saving..." : (
                <>
                  <Save size={16} /> Save Changes
                </>
              )}
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
};