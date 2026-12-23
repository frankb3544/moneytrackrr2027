import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet";
import { Check, ArrowRight } from "lucide-react";
import { Button } from "../components/Button";
import { Badge } from "../components/Badge";
import { Switch } from "../components/Switch";
import { useAuth } from "../helpers/useAuth";
import { usePlanAccess } from "../helpers/usePlanAccess";
import { MarketingHeader } from "../components/MarketingHeader";
import styles from "./pricing.module.css";

const pricingFaqs = [
  {
    id: "item-1",
    question: "What is MoneyTrackrr?",
    answer: "MoneyTrackrr is a privacy-first subscription tracker and personal finance tool that helps you find forgotten recurring expenses. It allows you to manually track subscriptions without connecting your bank account, sends you renewal reminders via email and web push notifications, and provides insights into your monthly spending."
  },
  {
    id: "item-2",
    question: "How much does MoneyTrackrr cost?",
    answer: "MoneyTrackrr costs $0 for the Starter plan, $7.99/month or $59/year for the Pro plan, $14.99/month or $119/year for the Business plan, and $99 for the Lifetime Pass. The Starter plan covers basic tracking for up to 3 subscriptions, while paid plans unlock unlimited tracking, CSV export, and advanced features."
  },
  {
    id: "item-3",
    question: "Do I need to connect my bank account to MoneyTrackrr?",
    answer: "No, MoneyTrackrr does not require a bank login. We are a privacy-first application, meaning you retain full control of your financial data by manually entering subscriptions or using our bank statement CSV importer (available on Pro and higher tiers)."
  },
  {
    id: "item-4",
    question: "Can MoneyTrackrr cancel my subscriptions for me?",
    answer: "No, MoneyTrackrr does not cancel subscriptions automatically on your behalf. We provide timely renewal reminders and budgeting insights so you know exactly what you are paying for, but we leave the actual cancellation process in your hands to ensure complete security."
  },
  {
    id: "item-5",
    question: "Does MoneyTrackrr work on iPhone and Android?",
    answer: "Yes, MoneyTrackrr works on both iPhone and Android devices as an installable Progressive Web App (PWA). You can easily add it to your mobile home screen directly from your browser to access it just like a native app."
  },
  {
    id: "item-6",
    question: "How do the subscription renewal reminders work?",
    answer: "MoneyTrackrr sends subscription renewal reminders directly to your email inbox, as well as through web push notifications. These alerts arrive days before your next expected charge, giving you ample time to cancel unwanted services before they auto-renew."
  },
  {
    id: "item-7",
    question: "Which plan is required to export data to CSV or PDF?",
    answer: "CSV and JSON export are included on the Pro plan and up. Polished PDF reports — designed for tax write-offs and sharing with accountants — require the Business plan or the Lifetime Pass."
  },
  {
    id: "item-8",
    question: "What happens to my data if I delete my account?",
    answer: "When you delete your MoneyTrackrr account, all of your personal data and tracked subscriptions are immediately and permanently erased from our servers. We do not retain copies or sell your information to third parties."
  },
  {
    id: "item-9",
    question: "What's the difference between the Pro and Business plans?",
    answer: "Pro ($7.99/mo or $59/yr) unlocks unlimited subscriptions, the Subscription Health Score, spending insights, CSV/bank statement import, and CSV/JSON export. Business ($14.99/mo or $119/yr) includes everything in Pro plus polished PDF export of your subscriptions, budget, and insights — ideal for tax write-offs and sharing with an accountant."
  },
  {
    id: "item-10",
    question: "What do I get with the MoneyTrackrr Lifetime Pass?",
    answer: "The Lifetime Pass is a one-time $99 payment (reduced from $149 for a limited time) that unlocks every Pro-tier feature forever — unlimited subscriptions, health score insights, and CSV import — with no recurring monthly or yearly fees and all future updates included."
  },
  {
    id: "item-11",
    question: "Can I track unlimited subscriptions on the free Starter plan?",
    answer: "No. The free Starter plan is capped at 3 active subscriptions so you can try MoneyTrackrr risk-free. Tracking unlimited subscriptions requires the Pro plan, Business plan, or the Lifetime Pass."
  },
  {
    id: "item-12",
    question: "Does MoneyTrackrr offer a discount for yearly billing?",
    answer: "Yes. Paying yearly instead of monthly saves up to 38% on the Pro plan ($59/yr vs. $95.88/yr paid monthly) and up to 34% on the Business plan ($119/yr vs. $179.88/yr paid monthly)."
  },
  {
    id: "item-13",
    question: "Which plan lets me export my subscriptions for taxes?",
    answer: "CSV and JSON export are available starting on the Pro plan. Polished PDF reports — the format most accountants prefer for tax write-offs — require the Business plan or the Lifetime Pass."
  }
];

export default function PricingPage() {
  const { authState } = useAuth();
  const { plan: currentPlan } = usePlanAccess();
  const isLoggedIn = authState.type === "authenticated";
  const [isYearly, setIsYearly] = useState(false);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": pricingFaqs.map((faq) => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer
      }
    }))
  };

  return (
    <div className={styles.container}>
      <Helmet>
        <title>Pricing - MoneyTrackrr</title>
        <meta name="description" content="Simple, transparent pricing for MoneyTrackrr. Choose the subscription tracking plan that fits your needs, from a free Starter plan to our $99 Lifetime Pass." />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      <MarketingHeader />

      <main>
        <section className={styles.hero}>
          <div className={styles.heroContent}>
            <h1 className={styles.heroTitle}>Simple, Transparent Pricing</h1>
            <p className={styles.heroSubtitle}>
              Choose the plan that fits your needs. No hidden fees.
            </p>

            <div className={styles.toggleContainer}>
              <button 
                type="button"
                className={`${styles.toggleLabel} ${!isYearly ? styles.activeLabel : ""}`}
                onClick={() => setIsYearly(false)}
              >
                Monthly
              </button>
              <Switch
                id="billing-toggle"
                checked={isYearly}
                onCheckedChange={setIsYearly}
              />
              <button 
                type="button"
                className={`${styles.toggleLabel} ${isYearly ? styles.activeLabel : ""}`}
                onClick={() => setIsYearly(true)}
              >
                Yearly <Badge variant="success" className={styles.saveBadge}>Save up to 38%</Badge>
              </button>
            </div>
          </div>
        </section>

        <section className={styles.pricingSection}>
          <div className={styles.grid}>
            {/* Starter */}
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <h3 className={styles.planName}>Starter</h3>
                <div className={styles.priceContainer}>
                  <span className={styles.price}>$0</span>
                  <span className={styles.period}>/ forever</span>
                </div>
                <p className={styles.planDescription}>
                  Perfect for trying out simple tracking.
                </p>
              </div>
              <div className={styles.cardFeatures}>
                <ul className={styles.featureList}>
                  <li><Check size={18} className={styles.checkIcon} /> Track up to 3 subscriptions</li>
                  <li><Check size={18} className={styles.checkIcon} /> Basic 3-day renewal alerts</li>
                  <li><Check size={18} className={styles.checkIcon} /> Email notifications</li>
                  <li><Check size={18} className={styles.checkIcon} /> Manual entry security</li>
                </ul>
              </div>
              <div className={styles.cardFooter}>
                {isLoggedIn && currentPlan === "starter" ? (
                  <div className={styles.currentPlanIndicator}>Current Plan</div>
                ) : (
                  <Button variant="outline" size="lg" className={styles.fullWidth} asChild>
                    <Link to="/login">Get Started Free</Link>
                  </Button>
                )}
              </div>
            </div>

            {/* Pro */}
            <div className={`${styles.card} ${styles.cardPro} ${isLoggedIn && currentPlan === "pro" ? styles.cardActive : ""}`}>
              <div className={styles.popularBadge}>Most Popular</div>
              <div className={styles.cardHeader}>
                <h3 className={styles.planName}>MoneyTrackrr Pro</h3>
                <div className={styles.priceContainer}>
                  <span className={styles.price}>${isYearly ? "59" : "7.99"}</span>
                  <span className={styles.period}>/ {isYearly ? "year" : "month"}</span>
                </div>
                <p className={styles.planDescription}>
                  For individuals taking full control of recurring spend.
                </p>
              </div>
              <div className={styles.cardFeatures}>
                <ul className={styles.featureList}>
                  <li><Check size={18} className={styles.checkIcon} /> Unlimited subscriptions & categories</li>
                  <li><Check size={18} className={styles.checkIcon} /> Subscription Health Score & insights</li>
                  <li><Check size={18} className={styles.checkIcon} /> Smart consolidation recommendations</li>
                  <li><Check size={18} className={styles.checkIcon} /> Email renewal reminders</li>
                  <li><Check size={18} className={styles.checkIcon} /> CSV & bank statement importer</li>
                  <li><Check size={18} className={styles.checkIcon} /> Export your data to CSV or JSON</li>
                </ul>
              </div>
              <div className={styles.cardFooter}>
                {isLoggedIn && currentPlan === "pro" ? (
                  <div className={styles.currentPlanIndicator}>Current Plan</div>
                ) : (
                  <Button variant="primary" size="lg" className={styles.fullWidth} asChild>
                    <Link to="/login">Start Free Trial</Link>
                  </Button>
                )}
              </div>
            </div>

            {/* Business */}
            <div className={`${styles.card} ${isLoggedIn && currentPlan === "business" ? styles.cardActive : ""}`}>
              <div className={styles.cardHeader}>
                <h3 className={styles.planName}>MoneyTrackrr Business</h3>
                <div className={styles.priceContainer}>
                  <span className={styles.price}>${isYearly ? "119" : "14.99"}</span>
                  <span className={styles.period}>/ {isYearly ? "year" : "month"}</span>
                </div>
                <p className={styles.planDescription}>
                  For freelancers, creators, and small businesses.
                </p>
              </div>
              <div className={styles.cardFeatures}>
                <ul className={styles.featureList}>
                  <li><Check size={18} className={styles.checkIcon} /> Everything in Pro</li>
                  <li><Check size={18} className={styles.checkIcon} /> Polished PDF export for tax write-offs & accountants</li>
                  <li><Check size={18} className={styles.checkIcon} /> PDF reports for budget, insights & spending breakdown</li>
                </ul>
              </div>
              <div className={styles.cardFooter}>
                {isLoggedIn && currentPlan === "business" ? (
                  <div className={styles.currentPlanIndicator}>Current Plan</div>
                ) : (
                  <Button variant="primary" size="lg" className={styles.fullWidth} asChild>
                    <Link to="/login">Start Free Trial</Link>
                  </Button>
                )}
              </div>
            </div>

            {/* Lifetime */}
            <div className={`${styles.card} ${styles.cardLifetime} ${isLoggedIn && currentPlan === "lifetime" ? styles.cardActive : ""}`}>
              <div className={styles.limitedBadge}>
                <Badge variant="warning">Limited Offer</Badge>
              </div>
              <div className={styles.cardHeader}>
                <h3 className={styles.planName}>Lifetime Pass</h3>
                <div className={styles.priceContainer}>
                  <span className={styles.price}>$99</span>
                  <span className={styles.originalPrice}><s>$149</s></span>
                  <span className={styles.period}>/ one-time</span>
                </div>
                <div className={styles.savingsNote}>Save $50</div>
                <p className={styles.planDescription}>
                  Pay once, track forever.
                </p>
              </div>
              <div className={styles.cardFeatures}>
                <ul className={styles.featureList}>
                  <li><Check size={18} className={styles.checkIcon} /> Lifetime access to all Pro features</li>
                  <li><Check size={18} className={styles.checkIcon} /> All future updates included</li>
                  <li><Check size={18} className={styles.checkIcon} /> Priority customer support</li>
                  <li><Check size={18} className={styles.checkIcon} /> Zero recurring subscription fees</li>
                </ul>
              </div>
              <div className={styles.cardFooter}>
                {isLoggedIn && currentPlan === "lifetime" ? (
                  <div className={styles.currentPlanIndicator}>Current Plan</div>
                ) : (
                  <Button variant="primary" size="lg" className={styles.fullWidth} asChild>
                    <Link to="/login">Get Lifetime Access</Link>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className={styles.faq}>
          <h2 className={styles.faqTitle}>Frequently Asked Questions</h2>
          <div className={styles.faqGrid}>
            {pricingFaqs.map((faq) => (
              <div key={faq.id} className={styles.faqItem}>
                <h3>{faq.question}</h3>
                <p>{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.cta}>
          <div className={styles.ctaContent}>
            <h2>Ready to take control?</h2>
            <p>Join thousands of users who are saving money and staying organized.</p>
            <Button size="lg" asChild>
              <Link to="/login">
                Start Tracking Today <ArrowRight size={20} className={styles.ctaIcon} />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <p>&copy; {new Date().getFullYear()} MoneyTrackrr. Privacy First.</p>
      </footer>
    </div>
  );
}