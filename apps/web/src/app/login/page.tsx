import Image from "next/image";
import type { Metadata } from "next";
import Link from "next/link";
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
        <div className={styles.flagBanner} aria-hidden="true">
          <Image
            src="/images/kenya-flag-fabric.jpg"
            alt=""
            fill
            priority
            sizes="(max-width: 820px) 70vw, 42vw"
            className={styles.flagbannerImage}
          />
        </div>
        <div className={styles.brandContent}>
          <p className={styles.brandWordmark}>Tavuno</p>
          <div className={styles.brandMessage}>
            <p className={styles.eyebrow}>YOUR BUSINESS.ONE WORKSPACE</p>
            <h2>Run your business. Grow without limits</h2>
            <p className={styles.brandDescription}>
              Bring your retail operations together and make every business
              decison with greater clarity
            </p>
          </div>
          <div className={styles.dashboardCard} aria-hidden="true">
            <div className={styles.dashboardTopbar}>
              <span>Business overview</span>
              <span className={styles.dashboardIndicator}>Live Preview</span>
            </div>
            <p className={styles.dashboardLabel}>Your business at a glance</p>
            <p className={styles.dashboardMetric}>One clear view.</p>
            <div className={styles.dashboardBars}>
              <span></span>
              <span></span>
              <span></span>
              <span></span>
              <span></span>
              <span></span>
              <span></span>
            </div>
            <div className={styles.dashboardFootnote}>
              Sales. Inventory. Operations
            </div>
          </div>
        </div>
        <p className={styles.brandFooter}>
          Built for businesses with ambitions.
        </p>
      </section>
      <section className={styles.mainPanel} aria-labelledby="login-title">
        <div className={styles.formContainer}>
          <p className={styles.formEyebrow}>ACCOUNT ACCES</p>
          <h1 id="login-title" className={styles.formTitle}>
            Welcome back
          </h1>
          <p className={styles.formDescription}>
            Sign in to continue to your Tavuno workspace
          </p>
          <LoginForm />
          <p className={styles.supportText}>
            New to Tavuno?{" "}
            <Link href="/signup">Create your business account</Link>
          </p>
        </div>
        <footer className={styles.footer}>
          &copy; {new Date().getFullYear()} Tavuno. All rights reserved.
        </footer>
      </section>
    </main>
  );
}
