import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "./Avatar";
import styles from "./LandingTestimonials.module.css";

const testimonials = [
  {
    id: 1,
    name: "Sarah Jenkins",
    role: "Freelance Designer",
    quote:
      "I found over $40/month in subscriptions I wasn't even using anymore. The manual entry actually helps me stay more conscious of what I'm signing up for.",
    initials: "SJ",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=faces",
  },
  {
    id: 2,
    name: "Marcus Chen",
    role: "Software Engineer",
    quote:
      "Finally, a tracker that doesn't ask for my bank login credentials. I love the privacy-first approach. It does exactly what it says without being invasive.",
    initials: "MC",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=faces",
  },
  {
    id: 3,
    name: "Elena Rodriguez",
    role: "Small Business Owner",
    quote:
      "The weekly notifications are a lifesaver. I used to get surprised by annual renewals all the time, but now I know exactly what's coming up.",
    initials: "ER",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop&crop=faces",
  },
];

export const LandingTestimonials = () => {
  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <h2 className={styles.sectionTitle}>Loved by Privacy-Conscious Users</h2>
        <p className={styles.sectionSubtitle}>
          Join thousands of people who are taking back control of their recurring expenses.
        </p>
        
        <div className={styles.grid}>
          {testimonials.map((testimonial) => (
            <div key={testimonial.id} className={styles.card}>
              <div className={styles.quoteIcon}>"</div>
              <p className={styles.quote}>{testimonial.quote}</p>
              <div className={styles.author}>
                <Avatar className={styles.avatar}>
                  <AvatarImage src={testimonial.image} alt={testimonial.name} />
                  <AvatarFallback>{testimonial.initials}</AvatarFallback>
                </Avatar>
                <div className={styles.authorInfo}>
                  <div className={styles.name}>{testimonial.name}</div>
                  <div className={styles.role}>{testimonial.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};