import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle } from "lucide-react";
import { Button } from "./Button";
import styles from "./LandingCTA.module.css";

interface LandingCTAProps {
  isLoggedIn: boolean;
}

export const LandingCTA = ({ isLoggedIn }: LandingCTAProps) => {
  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <h2 className={styles.title}>
          Ready to Take Control of Your Subscriptions?
        </h2>
        <p className={styles.subtitle}>
          Join thousands of users who are saving money and staying organized.
          Start tracking today for free.
        </p>
        
        <div className={styles.badges}>
          <div className={styles.badge}>
            <CheckCircle size={16} /> No credit card required
          </div>
          <div className={styles.badge}>
            <CheckCircle size={16} /> Free forever for basic features
          </div>
        </div>

        <div className={styles.actions}>
          {isLoggedIn ? (
            <Button size="lg" asChild>
              <Link to="/dashboard">
                Go to Dashboard <ArrowRight size={20} />
              </Link>
            </Button>
          ) : (
            <>
              <Button size="lg" asChild>
                <Link to="/login">
                  Get Started Free <ArrowRight size={20} />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/dashboard?demo=true">Try Demo</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </section>
  );
};