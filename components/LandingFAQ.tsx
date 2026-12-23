import React from "react";
import { Helmet } from "react-helmet";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./Accordion";
import styles from "./LandingFAQ.module.css";

const faqs = [
  {
    id: "item-1",
    question: "Is MoneyTrackrr really free?",
    answer:
      "Yes, the core tracking capabilities are free on our Starter plan, which allows you to track up to 3 active subscriptions. For unlimited tracking and advanced insights, you can upgrade to the Pro plan ($7.99/mo), Business plan ($14.99/mo), or grab a Lifetime Pass ($99 one-time).",
  },
  {
    id: "item-2",
    question: "Do I need to connect my bank account to use this?",
    answer:
      "No, MoneyTrackrr does not require any bank login credentials. It's a manual, privacy-first tracker where you add your recurring expenses yourself, eliminating the security risks associated with sharing direct banking access.",
  },
  {
    id: "item-3",
    question: "How do I find all my subscriptions to add them?",
    answer:
      "The easiest way is to scan your most recent credit card or bank statements for recurring monthly or annual charges. Pro and Business users can also use our CSV statement importer to securely extract recurring expenses without linking an account.",
  },
  {
    id: "item-4",
    question: "Can MoneyTrackrr cancel subscriptions for me?",
    answer:
      "No, MoneyTrackrr cannot automatically cancel subscriptions on your behalf. We focus on tracking and alerting you to upcoming charges, leaving you in complete control to cancel services manually before you get billed.",
  },
  {
    id: "item-5",
    question: "How do subscription renewal notifications work?",
    answer:
      "MoneyTrackrr sends automated alerts before your next billing date directly to your email, and via web push notifications. These reminders help you decide whether to keep or cancel a service before it renews.",
  },
  {
    id: "item-6",
    question: "Does MoneyTrackrr work on iPhone and Android?",
    answer:
      "Yes, MoneyTrackrr functions on both iOS and Android as a Progressive Web App (PWA). You can install it directly to your home screen from your mobile browser for a native app-like experience without visiting an app store.",
  },
  {
    id: "item-7",
    question: "Can I export my subscription data?",
    answer:
      "Yes, Business tier users and Lifetime Pass holders can export their subscription lists and payment histories to CSV or PDF formats. This is specifically designed for generating tax write-offs or sharing records with accountants.",
  },
  {
    id: "item-8",
    question: "What is subscription fatigue?",
    answer:
      "Subscription fatigue is the feeling of being overwhelmed by the increasing number of recurring digital services you pay for each month. MoneyTrackrr helps fight this by consolidating all your bills into a single dashboard so you can trim the excess.",
  },
  {
    id: "item-9",
    question: "Is MoneyTrackrr safe to use?",
    answer:
      "Yes. MoneyTrackrr never asks for your online banking username or password, so there are no bank credentials to store or leak. You control exactly what data you enter, and if you delete your account, all of your personal data and subscription records are permanently erased from our servers.",
  },
  {
    id: "item-10",
    question: "What makes MoneyTrackrr different from apps that connect to my bank account?",
    answer:
      "Most subscription trackers use a service like Plaid to log into your bank on your behalf, which means sharing your banking credentials with a third party. MoneyTrackrr skips that entirely: you add subscriptions manually or upload a CSV bank statement yourself, so your login details never leave your bank's own website.",
  },
  {
    id: "item-11",
    question: "Does MoneyTrackrr sell or share my personal data?",
    answer:
      "No. MoneyTrackrr does not sell your personal or financial information to advertisers, data brokers, or any other third party. Your subscription and spending data is used only to power your own dashboard, insights, and reminders.",
  },
  {
    id: "item-12",
    question: "How many subscriptions can I track for free?",
    answer:
      "The free Starter plan lets you track up to 3 active subscriptions with basic renewal alerts and email notifications. Upgrading to Pro, Business, or the Lifetime Pass removes that limit entirely.",
  },
  {
    id: "item-13",
    question: "Can I use MoneyTrackrr on both my phone and my computer?",
    answer:
      "Yes. MoneyTrackrr runs in any modern browser and can also be installed as a Progressive Web App (PWA) on iPhone, Android, or desktop. Your subscriptions, budget, and settings stay in sync across every device you log into.",
  },
  {
    id: "item-14",
    question: "What is a subscription tracker app?",
    answer:
      "A subscription tracker app is a tool that helps you see every recurring charge you're paying for — streaming services, software, memberships, and more — in one place, so you can spot forgotten or duplicate charges before they renew. MoneyTrackrr is a privacy-first example that does this without requiring a bank login.",
  },
];

export const LandingFAQ = () => {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map((faq) => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer
      }
    }))
  };

  return (
    <section className={styles.section}>
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>
      <div className={styles.container}>
        <h2 className={styles.sectionTitle}>Frequently Asked Questions</h2>
        <p className={styles.sectionSubtitle}>
          Everything you need to know about tracking your subscriptions with MoneyTrackrr.
        </p>

        <div className={styles.accordionWrapper}>
          <Accordion type="single" collapsible className={styles.accordion}>
            {faqs.map((faq) => (
              <AccordionItem key={faq.id} value={faq.id}>
                <AccordionTrigger className={styles.trigger}>
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className={styles.content}>
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
};