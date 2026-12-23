import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { postProfile, InputType as ProfileInput } from "../endpoints/user/profile_POST.schema";
import { postDeleteAccount, InputType as DeleteInput } from "../endpoints/user/delete_POST.schema";
import { getUserStats } from "../endpoints/user/stats_GET.schema";
import { AUTH_QUERY_KEY, useAuth } from "./useAuth";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

export const USER_STATS_QUERY_KEY = ["user", "stats"] as const;

export function useSettings() {
  const queryClient = useQueryClient();
  const { onLogin, logout } = useAuth();
  const navigate = useNavigate();

  const updateProfile = useMutation({
    mutationFn: (data: ProfileInput) => postProfile(data),
    onSuccess: (data) => {
      // Update the auth context with new user data
      onLogin(data.user);
      // Invalidate auth query to ensure consistency
      queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
      toast.success("Profile updated successfully");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Failed to update profile");
    },
  });

  const deleteAccount = useMutation({
    mutationFn: (data: DeleteInput) => postDeleteAccount(data),
    onSuccess: async () => {
      toast.success("Account deleted successfully");
      await logout();
      navigate("/login");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Failed to delete account");
    },
  });

  const userStats = useQuery({
    queryKey: USER_STATS_QUERY_KEY,
    queryFn: () => getUserStats(),
  });

  return {
    updateProfile,
    deleteAccount,
    userStats,
  };
}