"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import {
  ArrowRight,
  Eye,
  EyeOff,
  GitBranch,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";
import { useInterfaceLocale } from "@/components/locale-provider";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import styles from "./auth-screen.module.css";

type AuthScreenMode = "login" | "register" | "update-password";
type FormMode = AuthScreenMode | "forgot-password";

function getCallbackUrl(nextPath: string) {
  const callbackUrl = new URL("/auth/callback", window.location.origin);
  callbackUrl.searchParams.set("next", nextPath);
  return callbackUrl.toString();
}

export function AuthScreen({ mode }: { mode: AuthScreenMode }) {
  const t = useTranslations("auth");
  const brand = useTranslations("brand");
  const router = useRouter();
  const { locale, setLocale } = useInterfaceLocale();
  const [formMode, setFormMode] = useState<FormMode>(mode);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const isForgotPassword = formMode === "forgot-password";
  const isRegister = formMode === "register";
  const isUpdatingPassword = formMode === "update-password";
  const isLogin = !isRegister && !isForgotPassword && !isUpdatingPassword;
  const isBusy = pendingAction !== null;

  function authErrorMessage(error: { code?: string; status?: number }) {
    if (error.status === 429) return t("rateLimited");
    if (error.code === "invalid_credentials") return t("invalidCredentials");
    if (error.code === "email_not_confirmed") return t("emailNotConfirmed");
    if (error.code === "weak_password") return t("weakPassword");
    return t("genericError");
  }

  function resetFeedback() {
    setErrorMessage(null);
    setSuccessMessage(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    resetFeedback();

    if (isUpdatingPassword && password !== confirmPassword) {
      setErrorMessage(t("passwordsDoNotMatch"));
      return;
    }

    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setErrorMessage(t("configurationError"));
      return;
    }

    setPendingAction("form");
    try {
      if (isForgotPassword) {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: getCallbackUrl("/update-password"),
        });
        if (error) {
          setErrorMessage(authErrorMessage(error));
          return;
        }
        setSuccessMessage(t("resetEmailSent"));
        return;
      }

      if (isUpdatingPassword) {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) {
          setErrorMessage(authErrorMessage(error));
          return;
        }
        setPassword("");
        setConfirmPassword("");
        setSuccessMessage(t("passwordUpdated"));
        return;
      }

      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          setErrorMessage(authErrorMessage(error));
          return;
        }
        router.replace("/onboarding");
        router.refresh();
        return;
      }

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: fullName.trim() },
          emailRedirectTo: getCallbackUrl("/onboarding"),
        },
      });

      if (error) {
        setErrorMessage(authErrorMessage(error));
        return;
      }

      if (data.session) {
        router.replace("/onboarding");
        router.refresh();
        return;
      }

      setSuccessMessage(t("confirmationEmailSent"));
    } catch {
      setErrorMessage(t("networkError"));
    } finally {
      setPendingAction(null);
    }
  }

  async function handleOAuth(provider: "google" | "github") {
    resetFeedback();
    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setErrorMessage(t("configurationError"));
      return;
    }

    setPendingAction(provider);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: getCallbackUrl("/onboarding") },
      });

      if (error) {
        setErrorMessage(authErrorMessage(error));
        setPendingAction(null);
      }
    } catch {
      setErrorMessage(t("networkError"));
      setPendingAction(null);
    }
  }

  const title = isForgotPassword
    ? t("forgotTitle")
    : isUpdatingPassword
      ? t("updateTitle")
      : isRegister
        ? t("registerTitle")
        : t("loginTitle");
  const description = isForgotPassword
    ? t("forgotDescription")
    : isUpdatingPassword
      ? t("updateDescription")
      : isRegister
        ? t("registerDescription")
        : t("loginDescription");
  const heroTitle = isRegister ? t("registerHero") : t("loginHero");
  const submitLabel = isForgotPassword
    ? t("sendResetLink")
    : isUpdatingPassword
      ? t("savePassword")
      : isRegister
        ? t("registerButton")
        : t("loginButton");

  return (
    <main className={styles.authPage}>
      <section className={styles.authLayout} aria-labelledby="auth-title">
        <header className={styles.header}>
          <Link className={styles.brand} href="/" aria-label="CampusBridge">
            <Image
              className={styles.brandLogo}
              src="/image/logo/logo1.png"
              alt="CampusBridge — Cross-Campus Student Hub"
              width={2688}
              height={1512}
              sizes="(max-width: 760px) 170px, 260px"
              priority
            />
          </Link>
          <div className={styles.languageSwitch} aria-label={t("languageLabel")}>
            {(["id", "en"] as const).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={locale === option}
                className={locale === option ? styles.languageSelected : ""}
                onClick={() => setLocale(option)}
              >
                {option.toUpperCase()}
              </button>
            ))}
          </div>
        </header>

        <div className={styles.hero}>
          <span className={styles.heroLabel}>{t("heroLabel")}</span>
          <p className={styles.heroTitle}>{heroTitle}</p>
          <p className={styles.heroDescription}>{brand("tagline")}</p>
        </div>

        <div className={styles.formContent}>
          <div className={styles.heading}>
            <h1 id="auth-title">{title}</h1>
            <p>{description}</p>
          </div>

          {!isForgotPassword && !isUpdatingPassword && (
            <>
              <div className={styles.socialButtons}>
                <button
                  type="button"
                  className={styles.socialButton}
                  disabled={isBusy}
                  onClick={() => void handleOAuth("google")}
                >
                  <span className={styles.googleMark} aria-hidden="true">
                    G
                  </span>
                  {pendingAction === "google" ? t("connecting") : t("googleButton")}
                </button>
                <button
                  type="button"
                  className={styles.socialButton}
                  disabled={isBusy}
                  onClick={() => void handleOAuth("github")}
                >
                  <GitBranch aria-hidden="true" />
                  {pendingAction === "github" ? t("connecting") : "GitHub"}
                </button>
              </div>

              <div className={styles.divider}>
                <span />
                <span>{t("emailDivider")}</span>
                <span />
              </div>
            </>
          )}

          {errorMessage && (
            <p className={styles.feedbackError} role="alert">
              {errorMessage}
            </p>
          )}
          {successMessage && (
            <p className={styles.feedbackSuccess} role="status">
              {successMessage}
            </p>
          )}

          <form className={styles.form} onSubmit={(event) => void handleSubmit(event)}>
            {isRegister && (
              <div className={styles.field}>
                <label className={styles.fieldLabel} htmlFor="full-name">
                  {t("fullNameLabel")}
                </label>
                <div className={styles.inputWrap}>
                  <UserRound aria-hidden="true" />
                  <input
                    id="full-name"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    maxLength={80}
                    minLength={1}
                    required
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    placeholder={t("fullNamePlaceholder")}
                    disabled={isBusy}
                  />
                </div>
              </div>
            )}

            {!isUpdatingPassword && (
              <div className={styles.field}>
                <label className={styles.fieldLabel} htmlFor="email">
                  {t("emailLabel")}
                </label>
                <div className={styles.inputWrap}>
                  <Mail aria-hidden="true" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    maxLength={254}
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder={t("emailPlaceholder")}
                    disabled={isBusy}
                  />
                </div>
              </div>
            )}

            {!isForgotPassword && (
              <>
                <div className={styles.field}>
                  <label className={styles.fieldLabel} htmlFor="password">
                    {isUpdatingPassword ? t("newPasswordLabel") : t("passwordLabel")}
                  </label>
                  <div className={styles.inputWrap}>
                    <LockKeyhole aria-hidden="true" />
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete={
                        isUpdatingPassword
                          ? "new-password"
                          : isRegister
                            ? "new-password"
                            : "current-password"
                      }
                      minLength={8}
                      required
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder={
                        isRegister || isUpdatingPassword
                          ? t("passwordMinimum")
                          : t("passwordPlaceholder")
                      }
                      disabled={isBusy}
                    />
                    <button
                      type="button"
                      className={styles.passwordToggle}
                      aria-label={showPassword ? t("hidePassword") : t("showPassword")}
                      aria-pressed={showPassword}
                      onClick={() => setShowPassword((current) => !current)}
                      disabled={isBusy}
                    >
                      {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                    </button>
                  </div>
                </div>

                {isUpdatingPassword && (
                  <div className={styles.field}>
                    <label className={styles.fieldLabel} htmlFor="confirm-password">
                      {t("confirmPasswordLabel")}
                    </label>
                    <div className={styles.inputWrap}>
                      <LockKeyhole aria-hidden="true" />
                      <input
                        id="confirm-password"
                        name="confirmPassword"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        minLength={8}
                        required
                        value={confirmPassword}
                        onChange={(event) => setConfirmPassword(event.target.value)}
                        placeholder={t("confirmPasswordPlaceholder")}
                        disabled={isBusy}
                      />
                    </div>
                  </div>
                )}
              </>
            )}

            {isLogin && (
              <div className={styles.formActions}>
                <button
                  type="button"
                  className={styles.textButton}
                  onClick={() => {
                    resetFeedback();
                    setFormMode("forgot-password");
                  }}
                >
                  {t("forgotPassword")}
                </button>
              </div>
            )}

            <button className={styles.submitButton} type="submit" disabled={isBusy}>
              <span>{pendingAction === "form" ? t("pleaseWait") : submitLabel}</span>
              {!isBusy && <ArrowRight aria-hidden="true" />}
            </button>
          </form>

          <p className={styles.footer}>
            {isForgotPassword ? (
              <button
                type="button"
                className={styles.textButton}
                onClick={() => {
                  resetFeedback();
                  setFormMode("login");
                }}
              >
                {t("backToLogin")}
              </button>
            ) : isUpdatingPassword ? (
              <Link className={styles.footerLink} href="/login">
                {t("backToLogin")}
              </Link>
            ) : isRegister ? (
              <>
                {t("hasAccount")}{" "}
                <Link className={styles.footerLink} href="/login">
                  {t("loginLink")}
                </Link>
              </>
            ) : (
              <>
                {t("noAccount")}{" "}
                <Link className={styles.footerLink} href="/register">
                  {t("registerLink")}
                </Link>
              </>
            )}
          </p>
        </div>
      </section>
    </main>
  );
}
