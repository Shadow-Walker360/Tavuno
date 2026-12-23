"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { loginUser } from "@/lib/auth";
import styles from "./login.module.css";

export default function LoginForm() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const rememberMe = formData.get("remember") === "on";

    setErrorMessage("");
    setStatusMessage("");
    setIsSubmitting(true);

    try {
      await loginUser({ email, password, rememberMe });

      router.replace("/tenants");
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handlePasswordRecovery() {
    setStatusMessage("Password recovery is not available yet.");
    setErrorMessage("");
  }

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit}
      aria-busy={isSubmitting}
    >
      <div className={styles.fieldGroup}>
        <label className={styles.fieldLabel} htmlFor="email">
          Work Email
        </label>

        <input
          className={styles.input}
          id="email"
          name="email"
          type="email"
          placeholder="you@company.com"
          autoComplete="email"
          required
          disabled={isSubmitting}
        />
      </div>

      <div className={styles.fieldGroup}>
        <label className={styles.fieldLabel} htmlFor="password">
          Password
        </label>

        <div className={styles.inputWrap}>
          <input
            className={styles.input}
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="Enter your password"
            autoComplete="current-password"
            required
            disabled={isSubmitting}
          />

          <button
            className={styles.passwordToggle}
            type="button"
            onClick={() => setShowPassword((current) => !current)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            disabled={isSubmitting}
          />
        </div>
      </div>

      <div className={styles.formOptions}>
        <label className={styles.rememberLabel} htmlFor="remember">
          <input
            id="remember"
            name="remember"
            type="checkbox"
            disabled={isSubmitting}
          />
          <span>Remember me</span>
        </label>

        <button
          className={styles.forgotButton}
          type="button"
          onClick={handlePasswordRecovery}
          disabled={isSubmitting}
        >
          Forgot password
        </button>
      </div>

      <button
        className={styles.submitButton}
        type="submit"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Signing in..." : "Sign in"}
      </button>

      {errorMessage && (
        <p className={styles.formError} role="alert">
          {errorMessage}
        </p>
      )}

      {statusMessage && (
        <p className={styles.formStatus} role="status">
          {statusMessage}
        </p>
      )}
    </form>
  );
}
