
import type { Metadata } from "next";
import Link from "next/link";
import SignupForm from "./signup-form";
import styles from "./signup.module.css";

export const metadata: Metadata = {
  title: "Create Your Tavuno Workspace",
  description:
    "Join Tavuno — the connected business workspace built to help Kenyan entrepreneurs, retailers and growing businesses move forward.",
};

const FEATURES = [
  {
    number: "01",
    title: "One connected workspace",
    description:
      "Bring your business operations together instead of managing everything separately.",
  },
  {
    number: "02",
    title: "Built for African businesses",
    description:
      "Designed around the realities of running and growing a business in Kenya.",
  },
  {
    number: "03",
    title: "Ready for what's next",
    description:
      "Grow into smarter workflows, business services and connected tools at your own pace.",
  },
];

export default function SignupPage() {
  return (
    <main className={styles.page}>
      {/* BRAND EXPERIENCE */}
      <aside className={styles.brandPanel}>
        <div className={styles.brandContent}>
          <Link
            href="/"
            className={styles.wordmark}
            aria-label="Tavuno home"
          >
            Tavuno<span>.</span>
          </Link>

          <div className={styles.brandMessage}>
            <span className={styles.eyebrow}>
              BUILT FOR BUSINESS. READY FOR GROWTH.
            </span>

            <h1>
              Your business deserves
              <span>a better way forward.</span>
            </h1>

            <p className={styles.brandDescription}>
              From your first sale to your next big milestone, Tavuno
              brings the tools, visibility and connected services your
              business needs to move forward.
            </p>
          </div>

          <div className={styles.featureList}>
            {FEATURES.map((feature) => (
              <div
                key={feature.number}
                className={styles.featureItem}
              >
                <span>{feature.number}</span>

                <div>
                  <p>{feature.title}</p>
                  <small>{feature.description}</small>
                </div>
              </div>
            ))}
          </div>

          <div className={styles.brandTrust}>
            <span
              className={styles.kenyaFlag}
              role="img"
              aria-label="Kenyan flag"
            >
              <span />
              <span />
              <span />
            </span>

            <p>
              Global technology.
              <strong> African roots.</strong>
            </p>
          </div>
        </div>

        <p className={styles.brandFooter}>
          Built with ambition. Designed for progress.
        </p>
      </aside>

      {/* SIGNUP EXPERIENCE */}
      <section
        className={styles.mainPannel}
        aria-label="Create your Tavuno account"
      >
        <div className={styles.formContainer}>
          <div className={styles.mobileHeader}>
            <Link
              href="/"
              className={styles.mobileWordmark}
              aria-label="Tavuno home"
            >
              Tavuno<span>.</span>
            </Link>

            <span
              className={styles.mobileFlag}
              role="img"
              aria-label="Kenyan flag"
            >
              <span />
              <span />
              <span />
            </span>
          </div>

          <div className={styles.formHeading}>
            <span className={styles.formEyebrow}>
              YOUR NEXT CHAPTER STARTS HERE
            </span>

            <h2 className={styles.formTitle}>
              Build your business workspace.
            </h2>

            <p className={styles.formDescription}>
              A few essentials to get started. No complicated paperwork.
              Just a better way to move your business forward.
            </p>
          </div>

          <SignupForm />

          <div className={styles.formReassurance}>
            <span className={styles.reassuranceMark}>✓</span>

            <p>
              Start where you are. Grow at your own pace.
            </p>
          </div>
        </div>

        <footer className={styles.footer}>
          <span>
            &copy; {new Date().getFullYear()} Tavuno. All rights reserved.
          </span>

          <div>
            <Link href="/terms">Terms</Link>
            <Link href="/privacy">Privacy</Link>
          </div>
        </footer>
      </section>
    </main>
  );
}
