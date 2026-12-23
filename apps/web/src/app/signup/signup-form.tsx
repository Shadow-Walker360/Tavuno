
"use client";

import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import styles from "./signup.module.css";

type Step = 1 | 2 | 3;

type SignupMethod =
  | "manual"
  | "google"
  | "ecitizen"
  | "itax"
  | "etims";

type ProviderProfile = {
  firstName?: string;
  lastName?: string;
  email?: string;
  phoneNumber?: string;
  businessName?: string;
  registrationNumber?: string;
  kraPin?: string;
};

type FormData = {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  password: string;
  confirmPassword: string;
  organizationName: string;
  tenantSlug: string;
  countryCode: string;
  businessStage: string;
  businessCategory: string;
  clearanceStatus: string;
  acceptedTerms: boolean;
};

type ClassicFormData = {
  organizationName: string;
  tenantSlug: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
};

const INITIAL_FORM: FormData = {
  firstName: "",
  lastName: "",
  email: "",
  phoneNumber: "",
  password: "",
  confirmPassword: "",
  organizationName: "",
  tenantSlug: "",
  countryCode: "KE",
  businessStage: "",
  businessCategory: "",
  clearanceStatus: "not_registered",
  acceptedTerms: false,
};

const INITIAL_CLASSIC_FORM: ClassicFormData = {
  organizationName: "",
  tenantSlug: "",
  email: "",
  password: "",
  confirmPassword: "",
  acceptedTerms: false,
};

const STEPS = [
  { number: "01", title: "Your details", subtitle: "Let's get acquainted" },
  { number: "02", title: "Your business", subtitle: "Build your workspace" },
  { number: "03", title: "Your Tavuno", subtitle: "Review and continue" },
];

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "";

const API_ENDPOINTS = {
  signup: "/auth/signup",
  google: "/auth/google",
  ecitizen: "/integrations/ecitizen/connect",
  itax: "/integrations/kra/itax/connect",
  etims: "/integrations/kra/etims/connect",
};

const METHODS: {
  id: SignupMethod;
  title: string;
  description: string;
  mark: string;
  available: boolean;
}[] = [
  {
    id: "google",
    title: "Google",
    description: "Use your Google account",
    mark: "G",
    available: false,
  },
  {
    id: "ecitizen",
    title: "eCitizen",
    description: "Connect your government profile",
    mark: "e",
    available: false,
  },
  {
    id: "itax",
    title: "KRA iTax",
    description: "Connect your taxpayer profile",
    mark: "K",
    available: false,
  },
  {
    id: "etims",
    title: "KRA eTIMS",
    description: "Connect your tax invoicing profile",
    mark: "e",
    available: false,
  },
];

function createSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isValidPhone(value: string) {
  return /^\+?[0-9\s-]{9,15}$/.test(value.trim());
}

async function postJson(endpoint: string, payload?: unknown) {
  if (!API_BASE_URL) {
    throw new Error("BACKEND_UNAVAILABLE");
  }

  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(payload ?? {}),
    });
  } catch {
    throw new Error("BACKEND_UNAVAILABLE");
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 404 || response.status === 501) {
      throw new Error("COMING_SOON");
    }

    throw new Error(
      data?.message ||
        "We couldn't complete your request. Please try again.",
    );
  }

  return data;
}

function getSignupError(err: unknown) {
  const message =
    err instanceof Error ? err.message : "BACKEND_UNAVAILABLE";

  if (message === "BACKEND_UNAVAILABLE") {
    return "Tavuno's registration service is currently unavailable. Please try again later. Your details have not been submitted.";
  }

  if (message === "COMING_SOON") {
    return "Tavuno registration is coming soon. The registration service is not available yet.";
  }

  return message;
}

/* -------------------------------------------------------
   CLASSIC SIGNUP
   Retains the original workspace + email/password flow.
   Uses the existing five-field /auth/signup contract.
------------------------------------------------------- */

function ClassicSignup({ onBack }: { onBack: () => void }) {
  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState<ClassicFormData>(
    INITIAL_CLASSIC_FORM,
  );
  const [slugEdited, setSlugEdited] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const progress = (step / 3) * 100;

  function updateField<K extends keyof ClassicFormData>(
    field: K,
    value: ClassicFormData[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setError("");
    setNotice("");
  }

  function updateOrganizationName(value: string) {
    setForm((current) => ({
      ...current,
      organizationName: value,
      tenantSlug: slugEdited
        ? current.tenantSlug
        : createSlug(value),
    }));

    setError("");
  }

  function validateStep() {
    setError("");

    if (step === 1) {
      if (form.organizationName.trim().length < 2) {
        setError("Enter your business or workspace name.");
        return false;
      }

      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(form.tenantSlug)) {
        setError("Enter a valid workspace address.");
        return false;
      }
    }

    if (step === 2) {
      if (!isValidEmail(form.email)) {
        setError("Enter a valid email address.");
        return false;
      }

      if (form.password.length < 8 || form.password.length > 128) {
        setError("Your password must contain between 8 and 128 characters.");
        return false;
      }

      if (form.password !== form.confirmPassword) {
        setError("Your passwords do not match.");
        return false;
      }

      if (!form.acceptedTerms) {
        setError("Please accept the Terms of Service and Privacy Policy.");
        return false;
      }
    }

    return true;
  }

  function nextStep() {
    if (!validateStep()) return;

    setError("");
    setNotice("");
    setStep((current) => Math.min(current + 1, 3) as Step);
  }

  function previousStep() {
    setError("");
    setNotice("");
    setStep((current) => Math.max(current - 1, 1) as Step);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!validateStep()) return;

    setSubmitting(true);
    setError("");
    setNotice("");

    const payload = {
      organizationName: form.organizationName.trim(),
      tenantSlug: form.tenantSlug.trim(),
      email: form.email.trim().toLowerCase(),
      password: form.password,
      acceptedTerms: form.acceptedTerms,
    };

    try {
      const result = await postJson(API_ENDPOINTS.signup, payload);

      setNotice(
        result?.message ||
          "Your registration was accepted. Follow the next steps to access Tavuno.",
      );
    } catch (err) {
      setNotice(getSignupError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit}
      noValidate
      aria-busy={submitting}
    >
      <div className={styles.signupProgress}>
        <div className={styles.progressTopline}>
          <span className={styles.progressCaption}>
            CLASSIC REGISTRATION
          </span>
          <span className={styles.progressPercentage}>
            {Math.round(progress)}% complete
          </span>
        </div>

        <div
          className={styles.progressTrack}
          role="progressbar"
          aria-valuenow={Math.round(progress)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <span
            className={styles.progressFill}
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className={styles.stepNavigation}>
          {["Workspace", "Account", "Review"].map((label, index) => {
            const number = index + 1;
            const active = step === number;
            const complete = step > number;

            return (
              <div
                key={label}
                className={`${styles.progressStep} ${
                  active ? styles.progressStepActive : ""
                } ${complete ? styles.progressStepComplete : ""}`}
              >
                <span className={styles.progressStepNumber}>
                  {complete ? "✓" : `0${number}`}
                </span>
                <span className={styles.progressStepText}>
                  {label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {step === 1 && (
        <section className={styles.stepPanel}>
          <div className={styles.stepIntro}>
            <span className={styles.stepEyebrow}>
              01 / YOUR WORKSPACE
            </span>
            <h2>Let's start with your business.</h2>
            <p>
              Give your Tavuno workspace a name. It can be your shop,
              company, brand or business name.
            </p>
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="classicOrganizationName">
              Business or workspace name
            </label>
            <input
              id="classicOrganizationName"
              className={styles.input}
              autoComplete="organization"
              placeholder="e.g. Collins General Stores"
              minLength={2}
              maxLength={120}
              value={form.organizationName}
              onChange={(event) =>
                updateOrganizationName(event.target.value)
              }
              required
            />
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="classicTenantSlug">
              Workspace address
            </label>
            <div className={styles.slugField}>
              <input
                id="classicTenantSlug"
                className={styles.input}
                value={form.tenantSlug}
                onChange={(event) => {
                  setSlugEdited(true);
                  updateField(
                    "tenantSlug",
                    createSlug(event.target.value),
                  );
                }}
                required
              />
              <span className={styles.slugSuffix}>.tavuno</span>
            </div>
            <span className={styles.fieldHint}>
              Your unique Tavuno workspace address.
            </span>
          </div>

          <div className={styles.workspacePreview}>
            <span className={styles.previewIcon}>T.</span>
            <span>
              <strong>
                {form.organizationName || "Your business"}
              </strong>
              <small>
                {form.tenantSlug
                  ? `${form.tenantSlug}.tavuno`
                  : "Your workspace address"}
              </small>
            </span>
            <span className={styles.previewStatus}>YOUR SPACE</span>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className={styles.stepPanel}>
          <div className={styles.stepIntro}>
            <span className={styles.stepEyebrow}>
              02 / YOUR ACCOUNT
            </span>
            <h2>Create your account.</h2>
            <p>
              Use an email address you can access and create a secure
              password for your Tavuno account.
            </p>
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="classicEmail">Email address</label>
            <input
              id="classicEmail"
              type="email"
              className={styles.input}
              autoComplete="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(event) =>
                updateField("email", event.target.value)
              }
              required
            />
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="classicPassword">Create password</label>
            <div className={styles.passwordWrap}>
              <input
                id="classicPassword"
                type={showPassword ? "text" : "password"}
                className={styles.input}
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
                value={form.password}
                onChange={(event) =>
                  updateField("password", event.target.value)
                }
                required
              />
              <button
                type="button"
                className={styles.passwordToggle}
                onClick={() =>
                  setShowPassword((current) => !current)
                }
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="classicConfirmPassword">
              Confirm password
            </label>
            <div className={styles.passwordWrap}>
              <input
                id="classicConfirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                className={styles.input}
                autoComplete="new-password"
                value={form.confirmPassword}
                onChange={(event) =>
                  updateField("confirmPassword", event.target.value)
                }
                required
              />
              <button
                type="button"
                className={styles.passwordToggle}
                onClick={() =>
                  setShowConfirmPassword((current) => !current)
                }
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
            </div>

            {form.confirmPassword && (
              <span
                className={
                  form.password === form.confirmPassword
                    ? styles.passwordMatch
                    : styles.passwordMismatch
                }
              >
                {form.password === form.confirmPassword
                  ? "Passwords match"
                  : "Passwords do not match"}
              </span>
            )}
          </div>
        </section>
      )}

      {step === 3 && (
        <section className={styles.stepPanel}>
          <div className={styles.stepIntro}>
            <span className={styles.stepEyebrow}>
              03 / REVIEW
            </span>
            <h2>Your workspace is taking shape.</h2>
            <p>
              Review your information before sending your registration.
            </p>
          </div>

          <div className={styles.reviewCard}>
            <span className={styles.reviewIcon}>T.</span>
            <div>
              <strong>{form.organizationName}</strong>
              <p>{form.tenantSlug}.tavuno</p>
              <small>{form.email}</small>
            </div>
          </div>

          <label className={styles.termsRow}>
            <input
              type="checkbox"
              checked={form.acceptedTerms}
              onChange={(event) =>
                updateField("acceptedTerms", event.target.checked)
              }
              required
            />
            <span>
              I agree to Tavuno's{" "}
              <Link href="/terms">Terms of Service</Link> and{" "}
              <Link href="/privacy">Privacy Policy</Link>.
            </span>
          </label>
        </section>
      )}

      {error && (
        <p className={styles.formError} role="alert">
          {error}
        </p>
      )}

      {notice && (
        <p className={styles.formNotice} role="status">
          {notice}
        </p>
      )}

      <div className={styles.stepActions}>
        {step === 1 ? (
          <button
            type="button"
            className={styles.backButton}
            onClick={onBack}
          >
            ← Signup options
          </button>
        ) : (
          <button
            type="button"
            className={styles.backButton}
            onClick={previousStep}
            disabled={submitting}
          >
            ← Back
          </button>
        )}

        {step < 3 ? (
          <button
            type="button"
            className={styles.continueButton}
            onClick={nextStep}
          >
            Continue <span>→</span>
          </button>
        ) : (
          <button
            type="submit"
            className={styles.continueButton}
            disabled={submitting}
          >
            {submitting ? "Creating workspace..." : "Create my workspace"}
            {!submitting && <span>→</span>}
          </button>
        )}
      </div>

      <div className={styles.signupFootnote}>
        <span className={styles.secureDot} />
        Secure registration · Built for Kenyan businesses
      </div>
    </form>
  );
}

/* -------------------------------------------------------
   MAIN GUIDED SIGNUP
------------------------------------------------------- */

export default function SignupForm() {
  const [step, setStep] = useState<Step>(1);
  const [method, setMethod] = useState<SignupMethod | null>(null);
  const [classicMode, setClassicMode] = useState(false);

  const [form, setForm] = useState<FormData>(INITIAL_FORM);
  const [providerProfile, setProviderProfile] =
    useState<ProviderProfile>({});
  const [slugEdited, setSlugEdited] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [connecting, setConnecting] = useState(false);

  const progress = (step / 3) * 100;
  const isProviderSignup = method !== null && method !== "manual";

  const profile = useMemo(
    () => ({
      ...form,
      ...providerProfile,
    }),
    [form, providerProfile],
  );

  function updateField<K extends keyof FormData>(
    field: K,
    value: FormData[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setError("");
  }

  function handleOrganizationChange(value: string) {
    setForm((current) => ({
      ...current,
      organizationName: value,
      tenantSlug: slugEdited
        ? current.tenantSlug
        : createSlug(value),
    }));

    setError("");
  }

  function selectMethod(selected: SignupMethod) {
    setMethod(selected);
    setError("");
    setNotice("");

    if (selected === "manual") {
      setStep(1);
    }
  }

  function validateStep(): boolean {
    setError("");

    if (!method) {
      setError("Choose how you would like to create your Tavuno account.");
      return false;
    }

    if (step === 1) {
      if (!profile.firstName?.trim() || !profile.lastName?.trim()) {
        setError("Please enter your first and last name.");
        return false;
      }

      if (!isValidEmail(profile.email || "")) {
        setError("Enter a valid email address.");
        return false;
      }

      if (!isValidPhone(profile.phoneNumber || "")) {
        setError("Enter a valid phone number, including your Kenyan number.");
        return false;
      }

      if (
        !isProviderSignup &&
        (form.password.length < 8 || form.password.length > 128)
      ) {
        setError("Your password must contain between 8 and 128 characters.");
        return false;
      }

      if (
        !isProviderSignup &&
        form.password !== form.confirmPassword
      ) {
        setError("Your passwords do not match.");
        return false;
      }

      if (!form.acceptedTerms) {
        setError("Please accept the Terms of Service and Privacy Policy.");
        return false;
      }
    }

    if (step === 2) {
      if ((profile.organizationName || "").trim().length < 2) {
        setError("Enter your business or organization name.");
        return false;
      }

      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(form.tenantSlug)) {
        setError("Enter a valid workspace address.");
        return false;
      }

      if (!form.businessStage || !form.businessCategory) {
        setError("Select your business stage and category.");
        return false;
      }
    }

    return true;
  }

  function nextStep() {
    if (!validateStep()) return;

    setNotice("");
    setError("");

    setStep((current) => Math.min(current + 1, 3) as Step);
  }

  function previousStep() {
    setNotice("");
    setError("");

    setStep((current) => Math.max(current - 1, 1) as Step);
  }

  async function connectProvider(selected: SignupMethod) {
    const provider = METHODS.find((item) => item.id === selected);

    setError("");
    setNotice("");

    // Do not call an endpoint for an integration that is not enabled.
    if (!provider?.available) {
      setNotice(
        `${provider?.title || "This"} connection is coming soon. You can continue with manual registration or use the classic signup method.`,
      );
      return;
    }

    setMethod(selected);
    setConnecting(true);

    const endpoint =
      selected === "google"
        ? API_ENDPOINTS.google
        : selected === "ecitizen"
          ? API_ENDPOINTS.ecitizen
          : selected === "itax"
            ? API_ENDPOINTS.itax
            : API_ENDPOINTS.etims;

    try {
      const result = await postJson(endpoint, {
        provider: selected,
        redirectUrl: `${window.location.origin}/signup`,
      });

      if (result?.authorizationUrl) {
        window.location.assign(result.authorizationUrl);
        return;
      }

      if (result?.profile) {
        const received = result.profile as ProviderProfile;

        setProviderProfile((current) => ({
          ...current,
          ...received,
        }));

        setForm((current) => ({
          ...current,
          firstName: received.firstName || current.firstName,
          lastName: received.lastName || current.lastName,
          email: received.email || current.email,
          phoneNumber: received.phoneNumber || current.phoneNumber,
          organizationName:
            received.businessName || current.organizationName,
          tenantSlug:
            current.tenantSlug || createSlug(received.businessName || ""),
        }));
      }

      setNotice(
        "Your connection was received. Review the details and complete any information still missing.",
      );

      setStep(1);
    } catch (err) {
      setNotice(getSignupError(err));
      setMethod(null);
    } finally {
      setConnecting(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!validateStep()) return;

    setSubmitting(true);
    setError("");
    setNotice("");

    const signupPayload = {
      organizationName: profile.organizationName?.trim(),
      tenantSlug: form.tenantSlug.trim(),
      email: profile.email?.trim(),
      password: isProviderSignup ? undefined : form.password,
      acceptedTerms: true,

      profile: {
        firstName: profile.firstName?.trim(),
        lastName: profile.lastName?.trim(),
        phoneNumber: profile.phoneNumber?.trim(),
        countryCode: form.countryCode,
      },

      business: {
        name: profile.organizationName?.trim(),
        stage: form.businessStage,
        categoryCode: form.businessCategory,
        clearanceStatus: form.clearanceStatus,
      },

      registrationMethod: method,
      providerData: providerProfile,
    };

    try {
      const result = await postJson(
        API_ENDPOINTS.signup,
        signupPayload,
      );

      setNotice(
        result?.message ||
          "Your registration was accepted. Follow the next steps to access Tavuno.",
      );
    } catch (err) {
      setNotice(getSignupError(err));
    } finally {
      setSubmitting(false);
    }
  }

  if (classicMode) {
    return (
      <ClassicSignup
        onBack={() => {
          setClassicMode(false);
          setError("");
          setNotice("");
        }}
      />
    );
  }

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit}
      noValidate
      aria-busy={submitting || connecting}
    >
      {!method && (
        <section className={styles.stepPanel}>
          <div className={styles.stepIntro}>
            <span className={styles.stepEyebrow}>
              WELCOME TO TAVUNO
            </span>
            <h2>Your business. One connected space.</h2>
            <p>
              Create your workspace using an existing account or
              register manually. No complicated paperwork required.
            </p>
          </div>

          <div className={styles.integrationList}>
            {METHODS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={styles.integrationCard}
                disabled={connecting}
                onClick={() => connectProvider(item.id)}
              >
                <span className={styles.integrationArrow}>
                  {item.mark}
                </span>

                <span className={styles.integrationCopy}>
                  <strong>{item.title}</strong>
                  <small>{item.description}</small>
                  <small className={styles.integrationStatus}>
                    {item.available
                      ? "Connect account"
                      : "Connection coming soon"}
                  </small>
                </span>
              </button>
            ))}
          </div>

          <div className={styles.integrationDisclaimer}>
            <span className={styles.secureDot} />
            Government and third-party connections are optional. You
            can create a Tavuno account without them.
          </div>

          <div className={styles.stepActions}>
            <button
              type="button"
              className={styles.continueButton}
              onClick={() => selectMethod("manual")}
            >
              Continue manually <span>→</span>
            </button>
          </div>

          <button
            type="button"
            className={styles.googleButton}
            onClick={() => setClassicMode(true)}
          >
            Use the previous signup method instead
          </button>

          {connecting && (
            <p className={styles.formNotice}>
              Checking connection...
            </p>
          )}

          {error && (
            <p className={styles.formError} role="alert">
              {error}
            </p>
          )}

          {notice && (
            <p className={styles.formNotice} role="status">
              {notice}
            </p>
          )}

          <p className={styles.loginPrompt}>
            Already have an account? <Link href="/login">Sign in</Link>
          </p>
        </section>
      )}

      {method && (
        <>
          <div className={styles.signupProgress}>
            <div className={styles.progressTopline}>
              <span className={styles.progressCaption}>
                YOUR TAVUNO JOURNEY
              </span>
              <span className={styles.progressPercentage}>
                {Math.round(progress)}% complete
              </span>
            </div>

            <div
              className={styles.progressTrack}
              role="progressbar"
              aria-valuenow={step}
              aria-valuemin={1}
              aria-valuemax={3}
            >
              <span
                className={styles.progressFill}
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className={styles.stepNavigation}>
              {STEPS.map((item, index) => {
                const number = index + 1;
                const active = step === number;
                const complete = step > number;

                return (
                  <div
                    key={item.number}
                    className={`${styles.progressStep} ${
                      active ? styles.progressStepActive : ""
                    } ${complete ? styles.progressStepComplete : ""}`}
                  >
                    <span className={styles.progressStepNumber}>
                      {complete ? "✓" : item.number}
                    </span>
                    <span className={styles.progressStepText}>
                      <strong>{item.title}</strong>
                      <small>{item.subtitle}</small>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {step === 1 && (
            <section className={styles.stepPanel} data-step="1">
              <div className={styles.stepIntro}>
                <span className={styles.stepEyebrow}>
                  01 / YOUR DETAILS
                </span>
                <h2>Let's get to know you.</h2>
                <p>
                  Just the essentials. Tavuno will reuse verified
                  information from connected accounts.
                </p>
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="firstName">First name</label>
                <input
                  id="firstName"
                  className={styles.input}
                  autoComplete="given-name"
                  value={profile.firstName || ""}
                  readOnly={!!providerProfile.firstName}
                  onChange={(e) =>
                    updateField("firstName", e.target.value)
                  }
                  required
                />
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="lastName">Last name</label>
                <input
                  id="lastName"
                  className={styles.input}
                  autoComplete="family-name"
                  value={profile.lastName || ""}
                  readOnly={!!providerProfile.lastName}
                  onChange={(e) =>
                    updateField("lastName", e.target.value)
                  }
                  required
                />
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="email">Email address</label>
                <input
                  id="email"
                  type="email"
                  className={styles.input}
                  autoComplete="email"
                  value={profile.email || ""}
                  readOnly={!!providerProfile.email}
                  onChange={(e) =>
                    updateField("email", e.target.value)
                  }
                  required
                />
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="phoneNumber">Phone number</label>
                <input
                  id="phoneNumber"
                  type="tel"
                  className={styles.input}
                  placeholder="+254 7XX XXX XXX"
                  autoComplete="tel"
                  value={profile.phoneNumber || ""}
                  onChange={(e) =>
                    updateField("phoneNumber", e.target.value)
                  }
                  required
                />
              </div>

              {!isProviderSignup && (
                <>
                  <div className={styles.fieldGroup}>
                    <label htmlFor="password">Create password</label>
                    <div className={styles.passwordWrap}>
                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        className={styles.input}
                        autoComplete="new-password"
                        minLength={8}
                        maxLength={128}
                        value={form.password}
                        onChange={(e) =>
                          updateField("password", e.target.value)
                        }
                        required
                      />
                      <button
                        type="button"
                        className={styles.passwordToggle}
                        onClick={() =>
                          setShowPassword((current) => !current)
                        }
                      >
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>

                  <div className={styles.fieldGroup}>
                    <label htmlFor="confirmPassword">
                      Confirm password
                    </label>
                    <div className={styles.passwordWrap}>
                      <input
                        id="confirmPassword"
                        type={
                          showConfirmPassword ? "text" : "password"
                        }
                        className={styles.input}
                        autoComplete="new-password"
                        value={form.confirmPassword}
                        onChange={(e) =>
                          updateField("confirmPassword", e.target.value)
                        }
                        required
                      />
                      <button
                        type="button"
                        className={styles.passwordToggle}
                        onClick={() =>
                          setShowConfirmPassword((current) => !current)
                        }
                      >
                        {showConfirmPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>
                </>
              )}

              <label className={styles.termsRow}>
                <input
                  type="checkbox"
                  checked={form.acceptedTerms}
                  onChange={(e) =>
                    updateField("acceptedTerms", e.target.checked)
                  }
                />
                <span>
                  I agree to Tavuno's{" "}
                  <Link href="/terms">Terms of Service</Link>{" "}
                  and <Link href="/privacy">Privacy Policy</Link>.
                </span>
              </label>
            </section>
          )}

          {step === 2 && (
            <section className={styles.stepPanel} data-step="2">
              <div className={styles.stepIntro}>
                <span className={styles.stepEyebrow}>
                  02 / YOUR BUSINESS
                </span>
                <h2>Tell us about your business.</h2>
                <p>
                  Whether you're just starting out or already established,
                  there's a place for you here.
                </p>
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="organizationName">
                  Business or organization name
                </label>
                <input
                  id="organizationName"
                  className={styles.input}
                  placeholder="e.g. Mama Njeri's Shop"
                  autoComplete="organization"
                  minLength={2}
                  maxLength={120}
                  value={profile.organizationName || ""}
                  onChange={(e) =>
                    handleOrganizationChange(e.target.value)
                  }
                  required
                />
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="tenantSlug">Workspace address</label>
                <div className={styles.slugField}>
                  <input
                    id="tenantSlug"
                    className={styles.input}
                    value={form.tenantSlug}
                    onChange={(e) => {
                      setSlugEdited(true);
                      updateField(
                        "tenantSlug",
                        createSlug(e.target.value),
                      );
                    }}
                    required
                  />
                  <span className={styles.slugSuffix}>.tavuno</span>
                </div>
                <span className={styles.fieldHint}>
                  Your unique Tavuno workspace address.
                </span>
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="businessStage">Business stage</label>
                <select
                  id="businessStage"
                  className={styles.input}
                  value={form.businessStage}
                  onChange={(e) =>
                    updateField("businessStage", e.target.value)
                  }
                  required
                >
                  <option value="">Choose your stage</option>
                  <option value="idea">Just an idea</option>
                  <option value="starting">Getting started</option>
                  <option value="operating">Already operating</option>
                  <option value="growing">Growing and expanding</option>
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="businessCategory">Business category</label>
                <select
                  id="businessCategory"
                  className={styles.input}
                  value={form.businessCategory}
                  onChange={(e) =>
                    updateField("businessCategory", e.target.value)
                  }
                  required
                >
                  <option value="">Choose a category</option>
                  <option value="retail">Retail and shops</option>
                  <option value="food">Food and hospitality</option>
                  <option value="agriculture">Agriculture</option>
                  <option value="services">Professional services</option>
                  <option value="transport">Transport and logistics</option>
                  <option value="technology">Technology</option>
                  <option value="manufacturing">Manufacturing</option>
                  <option value="construction">Construction</option>
                  <option value="beauty">Beauty and personal care</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="clearanceStatus">
                  Business registration status
                </label>
                <select
                  id="clearanceStatus"
                  className={styles.input}
                  value={form.clearanceStatus}
                  onChange={(e) =>
                    updateField("clearanceStatus", e.target.value)
                  }
                >
                  <option value="not_registered">
                    Not formally registered yet
                  </option>
                  <option value="sole_proprietor">
                    Sole proprietor / business name
                  </option>
                  <option value="registered">
                    Registered business or company
                  </option>
                  <option value="other">Other / not sure</option>
                </select>
                <span className={styles.fieldHint}>
                  This is for understanding your business, not a
                  requirement to join Tavuno.
                </span>
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="countryCode">Country</label>
                <select
                  id="countryCode"
                  className={styles.input}
                  value={form.countryCode}
                  onChange={(e) =>
                    updateField("countryCode", e.target.value)
                  }
                >
                  <option value="KE">Kenya</option>
                  <option value="UG">Uganda</option>
                  <option value="TZ">Tanzania</option>
                  <option value="RW">Rwanda</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div className={styles.workspacePreview}>
                <span className={styles.previewIcon}>T.</span>
                <span>
                  <strong>
                    {profile.organizationName || "Your business"}
                  </strong>
                  <small>
                    {form.tenantSlug
                      ? `${form.tenantSlug}.tavuno`
                      : "Your workspace address"}
                  </small>
                </span>
                <span className={styles.previewStatus}>YOUR SPACE</span>
              </div>
            </section>
          )}

          {step === 3 && (
            <section className={styles.stepPanel} data-step="3">
              <div className={styles.stepIntro}>
                <span className={styles.stepEyebrow}>
                  03 / YOUR TAVUNO
                </span>
                <h2>Your business, moving forward.</h2>
                <p>
                  Your workspace is almost ready. You can explore
                  additional business services when they become available.
                </p>
              </div>

              <div className={styles.reviewCard}>
                <span className={styles.reviewIcon}>✓</span>
                <div>
                  <strong>
                    {profile.firstName} {profile.lastName}
                  </strong>
                  <p>{profile.email}</p>
                  <small>{profile.phoneNumber}</small>
                  <p>{profile.organizationName}</p>
                  <small>{form.tenantSlug}.tavuno</small>
                </div>
              </div>

              <div className={styles.integrationList}>
                <article className={styles.integrationCard}>
                  <div className={styles.etimsBrand}>
                    <span className={styles.etimsSymbol}>e</span>
                  </div>
                  <div className={styles.integrationCopy}>
                    <span className={styles.integrationType}>
                      TAX INVOICING
                    </span>
                    <h3>KRA eTIMS</h3>
                    <p>
                      Prepare for electronic invoicing and tax workflows.
                    </p>
                    <span className={styles.integrationStatus}>
                      Coming soon
                    </span>
                  </div>
                </article>

                <article className={styles.integrationCard}>
                  <div className={styles.ecitizenBrand}>
                    <span className={styles.ecitizenSymbol}>e</span>
                  </div>
                  <div className={styles.integrationCopy}>
                    <span className={styles.integrationType}>
                      GOVERNMENT SERVICES
                    </span>
                    <h3>eCitizen</h3>
                    <p>
                      Keep essential government services closer to your
                      business operations.
                    </p>
                    <span className={styles.integrationStatus}>
                      Coming soon
                    </span>
                  </div>
                </article>
              </div>

              <p className={styles.integrationDisclaimer}>
                These connections are optional and are not active yet.
                You can create your Tavuno account without them.
              </p>
            </section>
          )}

          {error && (
            <p className={styles.formError} role="alert">
              {error}
            </p>
          )}

          {notice && (
            <p className={styles.formNotice} role="status">
              {notice}
            </p>
          )}

          <div className={styles.stepActions}>
            <button
              type="button"
              className={styles.backButton}
              onClick={step === 1 ? () => setMethod(null) : previousStep}
              disabled={submitting}
            >
              ← {step === 1 ? "Signup options" : "Back"}
            </button>

            {step < 3 ? (
              <button
                type="button"
                className={styles.continueButton}
                onClick={nextStep}
                disabled={submitting}
              >
                Continue <span>→</span>
              </button>
            ) : (
              <button
                type="submit"
                className={styles.continueButton}
                disabled={submitting}
              >
                {submitting ? "Checking..." : "Create my workspace"}
                {!submitting && <span>→</span>}
              </button>
            )}
          </div>

          <div className={styles.signupFootnote}>
            <span className={styles.secureDot} />
            Secure registration · Built for Kenyan businesses
          </div>

          <button
            type="button"
            className={styles.googleButton}
            onClick={() => setClassicMode(true)}
          >
            Switch to the previous signup method
          </button>
        </>
      )}
    </form>
  );
}
