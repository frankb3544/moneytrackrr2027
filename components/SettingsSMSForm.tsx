import React, { useEffect, useRef, useMemo } from "react";
import { useForm, Form, FormItem, FormLabel, FormControl, FormMessage, FormDescription } from "./Form";
import { Input } from "./Input";
import { Button } from "./Button";
import { Switch } from "./Switch";
import { Badge } from "./Badge";
import { Save, MessageSquareWarning, Mail } from "lucide-react";
import { User } from "../helpers/User";
import { schema as profileSchema } from "../endpoints/user/profile_POST.schema";
import { useSettings } from "../helpers/useSettings";
import { useTestEmail } from "../helpers/useTestEmail";
import styles from "./SettingsSMSForm.module.css";

interface SettingsNotificationsFormProps {
  user: User;
}

export const SettingsNotificationsForm = ({ user }: SettingsNotificationsFormProps) => {
  const { updateProfile } = useSettings();
  const testEmail = useTestEmail();
  
  // We reuse the profile schema which includes phoneNumber, smsNotificationsEnabled, and emailNotificationsEnabled
  const form = useForm({
    defaultValues: {
      displayName: user.displayName || "", 
      phoneNumber: user.phoneNumber || "",
      smsNotificationsEnabled: user.smsNotificationsEnabled || false,
      emailNotificationsEnabled: user.emailNotificationsEnabled || false,
    },
    schema: profileSchema,
  });

  const { setValues, values } = form;
  const isInitialized = useRef(false);

  // Sync with user prop changes
  useEffect(() => {
    if (!isInitialized.current) {
        setValues({
            displayName: user.displayName || "",
            phoneNumber: user.phoneNumber || "",
            smsNotificationsEnabled: user.smsNotificationsEnabled || false,
            emailNotificationsEnabled: user.emailNotificationsEnabled || false,
        });
        isInitialized.current = true;
    }
  }, [user.displayName, user.phoneNumber, user.smsNotificationsEnabled, user.emailNotificationsEnabled, setValues]);

  const handleSubmit = (data: typeof form.values) => {
    updateProfile.mutate(data);
  };

  const isValid = useMemo(() => profileSchema.safeParse(form.values).success, [form.values]);

  const showPhoneWarning = values.smsNotificationsEnabled && !values.phoneNumber;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className={styles.formContainer}>
        <div className={styles.fieldsContainer}>
          
          {/* Email Notifications Section */}
          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <Mail size={20} className={styles.sectionIcon} />
              <h3>Email Notifications</h3>
            </div>
            
            <FormItem name="emailNotificationsEnabled">
              <div className={styles.switchRow}>
                <div className={styles.switchLabelContainer}>
                  <FormLabel htmlFor="email-toggle" style={{ marginBottom: 0 }}>Email Digests</FormLabel>
                  <FormDescription style={{ marginTop: 0 }}>
                    Receive weekly email digests of your upcoming subscription charges at <strong>{user.email}</strong>.
                  </FormDescription>
                </div>
                <FormControl>
                  <Switch 
                    id="email-toggle"
                    checked={form.values.emailNotificationsEnabled}
                    onCheckedChange={(checked) => form.setValues(prev => ({ ...prev, emailNotificationsEnabled: checked }))}
                  />
                </FormControl>
              </div>
              <div className={styles.testActionRow}>
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm"
                  onClick={() => testEmail.mutate({})}
                  disabled={testEmail.isPending}
                >
                  {testEmail.isPending ? "Sending..." : "Send Test Email"}
                </Button>
              </div>
              <FormMessage />
            </FormItem>
          </div>

          <div className={styles.separator} />

          {/* SMS Notifications Section */}
          <div className={`${styles.section} ${styles.sectionDisabled}`}>
            <div className={styles.sectionHeader}>
              <MessageSquareWarning size={20} className={styles.sectionIcon} />
              <h3>SMS Notifications</h3>
              <Badge variant="secondary">Coming Soon</Badge>
            </div>
            <p className={styles.comingSoonNote}>
              SMS notifications are coming soon. Email notifications are available now.
            </p>

            <FormItem name="phoneNumber">
              <FormLabel>Phone Number</FormLabel>
              <FormControl>
                <Input 
                  placeholder="+15551234567" 
                  value={form.values.phoneNumber || ""}
                  onChange={(e) => form.setValues(prev => ({ ...prev, phoneNumber: e.target.value }))}
                  disabled
                />
              </FormControl>
              <FormDescription>We'll send SMS reminders to this number.</FormDescription>
              <FormMessage />
            </FormItem>

            <FormItem name="smsNotificationsEnabled">
              <div className={styles.switchRow}>
                <div className={styles.switchLabelContainer}>
                  <FormLabel htmlFor="sms-toggle" style={{ marginBottom: 0 }}>SMS Alerts</FormLabel>
                  <FormDescription style={{ marginTop: 0 }}>
                    Receive text message reminders 1 day before subscription charges.
                  </FormDescription>
                </div>
                <FormControl>
                  <Switch 
                    id="sms-toggle"
                    checked={form.values.smsNotificationsEnabled}
                    onCheckedChange={(checked) => form.setValues(prev => ({ ...prev, smsNotificationsEnabled: checked }))}
                    disabled
                  />
                </FormControl>
              </div>
              <div className={styles.testActionRow}>
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm"
                  disabled={true}
                >
                  Send Test SMS
                </Button>
              </div>
              <FormMessage />
            </FormItem>

            {showPhoneWarning && (
              <div className={styles.warningBox}>
                <MessageSquareWarning size={18} />
                <span>Please enter a phone number to receive SMS notifications.</span>
              </div>
            )}
          </div>

          <div className={styles.actions}>
            <Button 
              type="submit" 
              disabled={updateProfile.isPending || !isValid}
            >
              {updateProfile.isPending ? "Saving..." : (
                <>
                  <Save size={16} /> Save Preferences
                </>
              )}
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
};

// Export original name for backward compatibility if needed, though we updated the main export
export const SettingsSMSForm = SettingsNotificationsForm;