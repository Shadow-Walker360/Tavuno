import type { Metadata } from "next";
import LoginForm from "./login-form";
import styles from "./login.module.css";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Tavuno workspace.",
};

export default function LoginPage() {
  return (
    <main className={styles.page}>
      <section className={styles.brandPanel} aria-label="About Tavuno">
        <div className={styles.brandContent}>
          <p className={styles.brandWordmark}>Tavuno</p>

          <div className={styles.brandMessage}>
            <p className={styles.eyebrow}>YOUR BUSINESS. ONE WORKSPACE.</p>

            <h2>Run your business. Grow without limits.</h2>

            <p className={styles.brandDescription}>
              Bring your retail operations together and make every business
              decision with greater clarity.
            </p>
          </div>

          <div className={styles.dashboardCard} aria-hidden="true">
            <div className={styles.dashboardTopbar}>
              <span>Business overview</span>
              <span className={styles.dashboardIndicator}>LIVE PREVIEW</span>
            </div>

            <p className={styles.dashboardLabel}>Your business at a glance</p>
            <p className={styles.dashboardMetric}>One clear view.</p>

            <div className={styles.dashboardBars}>
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>

            <div className={styles.dashboardFootnote}>
              Sales · Inventory · Operations
            </div>
          </div>
        </div>

        <p className={styles.brandFooter}>
          Built for businesses with ambitions.
        </p>
      </section>

      <section className={styles.mainPanel} aria-labelledby="login-title">
        <div className={styles.formContainer}>
          <p className={styles.formEyebrow}>ACCOUNT ACCESS</p>

          <h1 id="login-title" className={styles.formTitle}>
            Welcome back
          </h1>

          <p className={styles.formDescription}>
            Sign in to continue to your Tavuno workspace.
          </p>

          <LoginForm />

          <p className={styles.supportText}>
            Need an account? Ask your business administrator for an invitation.
          </p>
        </div>

        <footer className={styles.footer}>
          © {new Date().getFullYear()} Tavuno. All rights reserved.
        </footer>
      </section>
    </main>
  );
}
