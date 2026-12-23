import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  LogOut,
  User as UserIcon,
  Menu,
  CreditCard,
  Calendar,
  Settings,
} from "lucide-react";
import { useAuth } from "../helpers/useAuth";
import { useDemoMode } from "../helpers/useDemoMode";
import { Button } from "./Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./DropdownMenu";
import { Avatar, AvatarFallback, AvatarImage } from "./Avatar";
import { UserRoute } from "./ProtectedRoute";
import { DemoBanner } from "./DemoBanner";
import { User } from "../helpers/User";
import styles from "./AppLayout.module.css";

interface AppLayoutProps {
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const { authState, logout } = useAuth();
  const { isDemoMode } = useDemoMode();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const isActive = (path: string) => location.pathname === path;

  // Helper to preserve demo param in navigation
  const getNavPath = (path: string) => {
    return isDemoMode ? `${path}?demo=true` : path;
  };

  const demoUser: User = {
    id: 0,
    email: "demo@moneytrackrr.com",
    displayName: "Demo User",
    avatarUrl: null,
    phoneNumber: null,
    smsNotificationsEnabled: false,
    emailNotificationsEnabled: false,
    role: "user",
    plan: "starter",
    createdAt: new Date(),
  };

  const user = isDemoMode
    ? demoUser
    : authState.type === "authenticated"
      ? authState.user
      : null;

  return (
    <UserRoute>
      <div className={styles.layout}>
        {isDemoMode && <DemoBanner />}
        <header className={styles.header}>
          <div className={styles.logoContainer}>
            <Link to={getNavPath("/")} className={styles.logo}>
              <img src="/_cdn/static/moneytrackrr-logo.jpg" alt="MoneyTrackrr" className={styles.logoImage} />
            </Link>
          </div>

          <nav className={styles.nav}>
            <Link
              to={getNavPath("/dashboard")}
              className={`${styles.navLink} ${isActive("/dashboard") ? styles.active : ""}`}
            >
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </Link>
            <Link
              to={getNavPath("/subscriptions")}
              className={`${styles.navLink} ${isActive("/subscriptions") ? styles.active : ""}`}
            >
              <CreditCard size={18} />
              <span>Subscriptions</span>
            </Link>
            <Link
              to={getNavPath("/calendar")}
              className={`${styles.navLink} ${isActive("/calendar") ? styles.active : ""}`}
            >
              <Calendar size={18} />
              <span>Calendar</span>
            </Link>
          </nav>

          <div className={styles.userMenu}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className={styles.userButton}>
                  <Avatar className={styles.avatar}>
                    <AvatarImage src={user?.avatarUrl || undefined} />
                    <AvatarFallback>
                      {user?.displayName?.substring(0, 2).toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <span className={styles.userName}>{user?.displayName}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate(getNavPath("/settings"))}>
                  <Settings size={16} className={styles.menuIcon} />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                {isDemoMode ? (
                  <DropdownMenuItem onClick={() => navigate("/login")}>
                    <LogOut size={16} className={styles.menuIcon} />
                    Sign Up
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut size={16} className={styles.menuIcon} />
                    Log out
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className={styles.main}>
          <div className={styles.contentContainer}>{children}</div>
        </main>
      </div>
    </UserRoute>
  );
};