import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Button } from "./Button";
import { ThemeModeSwitch } from "./ThemeModeSwitch";
import { useAuth } from "../helpers/useAuth";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./Sheet";
import { InstallPrompt } from "./InstallPrompt";
import styles from "./MarketingHeader.module.css";

export interface MarketingHeaderProps {
  className?: string;
}

export const MarketingHeader: React.FC<MarketingHeaderProps> = ({ className = "" }) => {
  const { authState } = useAuth();
  const location = useLocation();
  const isLoggedIn = authState.type === "authenticated";
  
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);

  const closeMenu = () => setIsMobileMenuOpen(false);

  // Helper check for active links if desired
  const isActive = (path: string) => location.pathname === path;

  return (
    <>
      <header className={`${styles.header} ${className}`}>
        <div className={styles.container}>
          <Link to="/" className={styles.logoLink} onClick={closeMenu}>
            <img 
              src="/_cdn/static/moneytrackrr-logo.jpg" 
              alt="MoneyTrackrr" 
              className={styles.logoImage} 
            />
          </Link>

          {/* Desktop Navigation */}
          <div className={styles.desktopNav}>
            <Button 
              variant="ghost" 
              asChild 
              className={isActive("/pricing") ? styles.activeLink : ""}
            >
              <Link to="/pricing">Pricing</Link>
            </Button>
            
            <div className={styles.divider} />
            <ThemeModeSwitch />
            <div className={styles.divider} />

            {isLoggedIn ? (
              <Button asChild>
                <Link to="/dashboard">Go to Dashboard</Link>
              </Button>
            ) : (
              <div className={styles.authGroup}>
                <Button variant="ghost" asChild>
                  <Link to="/login">Log In</Link>
                </Button>
                <Button asChild>
                  <Link to="/login">Get Started</Link>
                </Button>
              </div>
            )}
          </div>

          {/* Mobile Navigation Toggle */}
          <div className={styles.mobileNav}>
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Open menu">
                  <Menu />
                </Button>
              </SheetTrigger>
              
              <SheetContent side="right" className={styles.mobileSheet}>
                <SheetHeader className={styles.sheetHeader}>
                  <SheetTitle className={styles.sheetTitle}>Menu</SheetTitle>
                </SheetHeader>
                
                <div className={styles.mobileMenuContent}>
                  <Link 
                    to="/pricing" 
                    className={styles.mobileMenuItem} 
                    onClick={closeMenu}
                  >
                    Pricing
                  </Link>

                  <div className={styles.mobileMenuItem}>
                    <span>Theme</span>
                    <ThemeModeSwitch />
                  </div>

                  <button 
                    className={styles.mobileMenuItem}
                    onClick={() => {
                      setShowInstallPrompt(true);
                      closeMenu();
                    }}
                  >
                    Add to Home Screen
                  </button>

                  <div className={styles.mobileAuthDivider} />

                  {isLoggedIn ? (
                    <Button size="lg" className={styles.mobileActionButton} asChild onClick={closeMenu}>
                      <Link to="/dashboard">Go to Dashboard</Link>
                    </Button>
                  ) : (
                    <div className={styles.mobileAuthActions}>
                      <Button variant="outline" size="lg" className={styles.mobileActionButton} asChild onClick={closeMenu}>
                        <Link to="/login">Log In</Link>
                      </Button>
                      <Button size="lg" className={styles.mobileActionButton} asChild onClick={closeMenu}>
                        <Link to="/login">Get Started Free</Link>
                      </Button>
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
      
      <InstallPrompt open={showInstallPrompt} onOpenChange={setShowInstallPrompt} />
    </>
  );
};