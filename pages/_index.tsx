import React from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet";
import { ArrowRight, PlusCircle, Bell, Wallet } from "lucide-react";
import { Button } from "../components/Button";
import { MarketingHeader } from "../components/MarketingHeader";
import { InstallPrompt } from "../components/InstallPrompt";
import { LandingBenefits } from "../components/LandingBenefits";
import { LandingAudience } from "../components/LandingAudience";
import { LandingTestimonials } from "../components/LandingTestimonials";
import { LandingFAQ } from "../components/LandingFAQ";
import { LandingCTA } from "../components/LandingCTA";
import { useAuth } from "../helpers/useAuth";
import styles from "./_index.module.css";

export default function LandingPage() {
  const { authState } = useAuth();
  const isLoggedIn = authState.type === "authenticated";

  const softwareAppJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "MoneyTrackrr",
    "applicationCategory": "FinanceApplication",
    "operatingSystem": "Web, iOS, Android",
    "description": "MoneyTrackrr is a privacy-first subscription tracker that helps you find and manage recurring expenses without connecting your bank account. Manually add subscriptions or upload a CSV bank statement, get renewal reminders, and see your spending in one dashboard.",
    "offers": [
      {
        "@type": "Offer",
        "name": "Starter",
        "price": "0",
        "priceCurrency": "USD"
      },
      {
        "@type": "Offer",
        "name": "Pro",
        "price": "7.99",
        "priceCurrency": "USD"
      },
      {
        "@type": "Offer",
        "name": "Business",
        "price": "14.99",
        "priceCurrency": "USD"
      },
      {
        "@type": "Offer",
        "name": "Lifetime Pass",
        "price": "99",
        "priceCurrency": "USD"
      }
    ]
  };

  return (
    <div className={styles.container}>
      <Helmet>
        <title>MoneyTrackrr - Track Your Subscriptions Simply and Securely</title>
        <meta name="description" content="The easiest way to track your recurring expenses. Manually add your subscriptions, get notified before charges hit, and stay in control of your budget." />
        <script type="application/ld+json">{JSON.stringify(softwareAppJsonLd)}</script>
      </Helmet>
      
      <MarketingHeader />

      <main>
        <section className={styles.hero}>
          <div className={styles.heroContent}>
            <h1 className={styles.heroTitle}>
              Track Your Subscriptions Simply and Securely
            </h1>
            <p className={styles.heroSubtitle}>
              The easiest way to track your recurring expenses. Manually add your
              subscriptions, get notified before charges hit, and stay in control of
              your budget.
            </p>
            <div className={styles.heroActions}>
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

        <section className={styles.features}>
          <div className={styles.featureCard}>
            <div className={styles.featureIcon}>
              <PlusCircle size={32} />
            </div>
            <h3 className={styles.featureTitle}>Easy Tracking</h3>
            <p className={styles.featureText}>
              Quickly add and manage all your subscriptions in one place. 
              No complex bank connections needed—just simple, manual control.
            </p>
          </div>
          <div className={styles.featureCard}>
            <div className={styles.featureIcon}>
              <Bell size={32} />
            </div>
            <h3 className={styles.featureTitle}>Smart Notifications</h3>
            <p className={styles.featureText}>
              Get weekly email and SMS reminders before charges hit so you're 
              never caught off guard by an auto-renewal.
            </p>
          </div>
          <div className={styles.featureCard}>
            <div className={styles.featureIcon}>
              <Wallet size={32} />
            </div>
            <h3 className={styles.featureTitle}>Budget Control</h3>
            <p className={styles.featureText}>
              Set monthly budgets, visualize spending insights, and never 
              overspend on forgotten subscriptions again.
            </p>
          </div>
        </section>

        <section className={styles.howItWorks}>
          <h2 className={styles.sectionTitle}>How It Works</h2>
          <div className={styles.steps}>
            <div className={styles.step}>
              <div className={styles.stepNumber}>1</div>
              <h3>Add Subscriptions</h3>
              <p>Manually add your recurring services with name, price, and billing date.</p>
            </div>
            <div className={styles.stepLine} />
            <div className={styles.step}>
              <div className={styles.stepNumber}>2</div>
              <h3>Set Your Budget</h3>
              <p>Define monthly spending limits and get alerts when you're close.</p>
            </div>
            <div className={styles.stepLine} />
            <div className={styles.step}>
              <div className={styles.stepNumber}>3</div>
              <h3>Get Notified</h3>
              <p>Receive weekly digests of upcoming charges via email or SMS.</p>
            </div>
          </div>
        </section>

        <LandingBenefits />
        <LandingAudience />
        <LandingTestimonials />
        <LandingFAQ />
        <LandingCTA isLoggedIn={isLoggedIn} />
      </main>

      <footer className={styles.footer}>
        <p>&copy; {new Date().getFullYear()} MoneyTrackrr. Privacy First.</p>
      </footer>
      <InstallPrompt />
    </div>
  );
}