// Note: the plan field should be one of "starter" | "pro" | "business" | "lifetime"
 // If you need to udpate this type, make sure to also update
 // components/ProtectedRoute
 // endpoints/auth/login_with_password_POST
// endpoints/auth/register_with_password_POST
// endpoints/auth/session_GET
// helpers/getServerUserSession
// together with this in one toolcall.

export interface User {
  id: number;
  email: string;
  displayName: string;
  avatarUrl: string | null;
  phoneNumber: string | null;
   smsNotificationsEnabled: boolean;
   emailNotificationsEnabled: boolean;
   // adjust this as necessary
  plan: "starter" | "pro" | "business" | "lifetime";
   role: "admin" | "user";
   createdAt?: Date | null;
 }
