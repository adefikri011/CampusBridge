"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { ArrowRight, Check, ChevronDown, LoaderCircle, Search } from "lucide-react";
import { z } from "zod";
import { useInterfaceLocale } from "@/components/locale-provider";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type { ProfileInput } from "@/schemas/profile";
import styles from "./onboarding-screen.module.css";

const universitySchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  countryCode: z.string().regex(/^[A-Z]{2}$/),
});

const tagSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  slug: z.string(),
});

const universitiesResponseSchema = z.object({
  items: z.array(universitySchema),
});

const tagsResponseSchema = z.object({
  items: z.array(tagSchema),
});

const proficiencyLevelSchema = z.enum([
  "beginner",
  "intermediate",
  "advanced",
  "native",
]);

const profileResponseSchema = z.object({
  profile: z.object({
    fullName: z.string(),
    university: universitySchema.nullable(),
    countryCode: z.string().regex(/^[A-Z]{2}$/),
    bio: z.string().nullable(),
    interfaceLanguage: z.enum(["id", "en"]),
    primaryLanguage: z.string(),
    otherLanguages: z.array(
      z.object({
        languageCode: z.string(),
        proficiencyLevel: proficiencyLevelSchema.nullable(),
      }),
    ),
    interests: z.array(tagSchema),
    onboardingCompletedAt: z.string().nullable(),
  }),
});

type University = z.infer<typeof universitySchema>;
type Tag = z.infer<typeof tagSchema>;
type ProficiencyLevel = z.infer<typeof proficiencyLevelSchema>;

const primaryLanguageCodes = ["id", "en", "ar", "jv", "su"] as const;
const additionalLanguageCodes = [
  "ms",
  "zh",
  "ja",
  "ko",
  "fr",
  "es",
  "de",
  "pt",
  "hi",
  "th",
  "vi",
  "ru",
] as const;
const proficiencyLevels = [
  "beginner",
  "intermediate",
  "advanced",
  "native",
] as const;
const primaryLanguageSet = new Set<string>(primaryLanguageCodes);
const additionalLanguageSet = new Set<string>(additionalLanguageCodes);
const excludedRegionCodes = new Set(["EU", "EZ", "QO", "UN", "XA", "XB", "ZZ"]);

function getCountryOptions(locale: string) {
  const displayNames = new Intl.DisplayNames([locale], { type: "region" });
  const options: { code: string; name: string }[] = [];

  for (let first = 65; first <= 90; first += 1) {
    for (let second = 65; second <= 90; second += 1) {
      const code = String.fromCharCode(first, second);
      if (excludedRegionCodes.has(code)) continue;

      const name = displayNames.of(code);
      if (name && name !== code) options.push({ code, name });
    }
  }

  return options.sort((a, b) => a.name.localeCompare(b.name, locale));
}

async function readApiErrorCode(response: Response) {
  try {
    const body: unknown = await response.json();
    const parsed = z.object({ error: z.object({ code: z.string() }) }).safeParse(body);
    return parsed.success ? parsed.data.error.code : null;
  } catch {
    return null;
  }
}

export function OnboardingScreen() {
  const t = useTranslations("onboarding");
  const router = useRouter();
  const { locale, setLocale } = useInterfaceLocale();
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [pageState, setPageState] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [tags, setTags] = useState<Tag[]>([]);
  const [fullName, setFullName] = useState("");
  const [selectedUniversity, setSelectedUniversity] =
    useState<University | null>(null);
  const [universityQuery, setUniversityQuery] = useState("");
  const [universityResults, setUniversityResults] = useState<University[]>([]);
  const [universitySearchState, setUniversitySearchState] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [countryCode, setCountryCode] = useState("");
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [languageLevels, setLanguageLevels] = useState<
    Record<string, ProficiencyLevel>
  >({});
  const [showMoreLanguages, setShowMoreLanguages] = useState(false);
  const [selectedInterestIds, setSelectedInterestIds] = useState<string[]>([]);
  const [bio, setBio] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const countryOptions = useMemo(() => getCountryOptions(locale), [locale]);
  const languageNames = useMemo(
    () => new Intl.DisplayNames([locale], { type: "language" }),
    [locale],
  );
  const visibleAdditionalLanguages = useMemo(() => {
    const savedLanguages = selectedLanguages.filter(
      (code) =>
        !primaryLanguageSet.has(code) && !additionalLanguageSet.has(code),
    );
    return [...additionalLanguageCodes, ...savedLanguages];
  }, [selectedLanguages]);

  useEffect(() => {
    let active = true;

    async function loadOnboardingData() {
      setPageState("loading");
      const supabase = createBrowserSupabaseClient();
      if (!supabase) {
        setPageState("error");
        return;
      }

      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (
          !user &&
          (!userError || userError.name === "AuthSessionMissingError")
        ) {
          router.replace("/login");
          return;
        }
        if (userError) throw userError;
        if (!user) {
          router.replace("/login");
          return;
        }

        const metadataName = user.user_metadata.full_name;
        if (typeof metadataName === "string" && active) {
          setFullName(metadataName);
        }

        const profileResponse = await fetch("/api/v1/me/profile", {
          cache: "no-store",
        });
        if (profileResponse.status === 401) {
          router.replace("/login");
          return;
        }

        let profile: z.infer<typeof profileResponseSchema>["profile"] | null =
          null;
        if (profileResponse.status === 404) {
          const errorCode = await readApiErrorCode(profileResponse);
          if (errorCode !== "PROFILE_NOT_FOUND") {
            throw new Error("Could not load the profile.");
          }
        } else {
          if (!profileResponse.ok) throw new Error("Could not load the profile.");
          const profileBody: unknown = await profileResponse.json();
          const parsedProfile = profileResponseSchema.safeParse(profileBody);
          if (!parsedProfile.success) {
            throw new Error("Invalid profile response.");
          }
          profile = parsedProfile.data.profile;
        }

        if (!active) return;

        if (profile?.onboardingCompletedAt) {
          router.replace("/");
          return;
        }

        const tagsResponse = await fetch("/api/v1/tags", {
          cache: "no-store",
        });
        if (tagsResponse.status === 401) {
          router.replace("/login");
          return;
        }
        if (!tagsResponse.ok) throw new Error("Could not load interests.");

        const tagsBody: unknown = await tagsResponse.json();
        const parsedTags = tagsResponseSchema.safeParse(tagsBody);
        if (!parsedTags.success) throw new Error("Invalid interests response.");
        if (!active) return;

        setTags(parsedTags.data.items);

        if (profile) {
          setFullName(profile.fullName);
          setSelectedUniversity(profile.university);
          setUniversityQuery(profile.university?.name ?? "");
          setCountryCode(profile.countryCode);
          setLocale(profile.interfaceLanguage);

          const languages = [
            profile.primaryLanguage,
            ...profile.otherLanguages.map((language) => language.languageCode),
          ].filter((code, index, list) => list.indexOf(code) === index);
          setSelectedLanguages(languages);
          setShowMoreLanguages(
            languages.some((code) => !primaryLanguageSet.has(code)),
          );
          setLanguageLevels(
            profile.otherLanguages.reduce<Record<string, ProficiencyLevel>>(
              (levels, language) => {
                if (language.proficiencyLevel) {
                  levels[language.languageCode] = language.proficiencyLevel;
                }
                return levels;
              },
              {},
            ),
          );
          setSelectedInterestIds(profile.interests.map((interest) => interest.id));
          setBio(profile.bio ?? "");
        }

        setPageState("ready");
      } catch (error) {
        if (!active) return;
        console.error("Could not load onboarding data", error);
        setPageState("error");
      }
    }

    void loadOnboardingData();
    return () => {
      active = false;
    };
  }, [loadAttempt, router, setLocale]);

  useEffect(() => {
    const query = universityQuery.trim();
    if (query.length < 2 || selectedUniversity?.name === query) return;

    const controller = new AbortController();
    const timeoutId = window.setTimeout(async () => {
      setUniversitySearchState("loading");
      try {
        const params = new URLSearchParams({ q: query, limit: "8" });
        const response = await fetch(
          `/api/v1/universities?${params.toString()}`,
          { cache: "no-store", signal: controller.signal },
        );

        if (response.status === 401) {
          router.replace("/login");
          return;
        }
        if (!response.ok) throw new Error("University search failed.");

        const body: unknown = await response.json();
        const parsed = universitiesResponseSchema.safeParse(body);
        if (!parsed.success) throw new Error("Invalid university response.");

        setUniversityResults(parsed.data.items);
        setUniversitySearchState("success");
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        console.error("Could not search universities", error);
        setUniversitySearchState("error");
      }
    }, 300);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [router, selectedUniversity, universityQuery]);

  function toggleLanguage(code: string) {
    if (selectedLanguages.includes(code)) {
      setSelectedLanguages((current) => current.filter((item) => item !== code));
      setLanguageLevels((current) => {
        const next = { ...current };
        delete next[code];
        return next;
      });
      return;
    }

    if (selectedLanguages.length >= 11) return;
    setSelectedLanguages((current) =>
      current.includes(code) ? current : [...current, code],
    );
  }

  function toggleInterest(id: string) {
    if (selectedInterestIds.includes(id)) {
      setSelectedInterestIds((current) => current.filter((item) => item !== id));
      return;
    }

    if (selectedInterestIds.length >= 8) return;
    setSelectedInterestIds((current) =>
      current.includes(id) ? current : [...current, id],
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    if (!fullName.trim()) {
      setFormError(t("nameRequired"));
      return;
    }
    if (!selectedUniversity) {
      setFormError(t("universityRequired"));
      return;
    }
    if (!countryCode) {
      setFormError(t("countryRequired"));
      return;
    }
    if (selectedLanguages.length === 0) {
      setFormError(t("languageRequired"));
      return;
    }
    if (
      selectedLanguages
        .slice(1)
        .some((language) => !languageLevels[language])
    ) {
      setFormError(t("proficiencyRequired"));
      return;
    }
    if (tags.length > 0 && selectedInterestIds.length === 0) {
      setFormError(t("interestRequired"));
      return;
    }

    const university = selectedUniversity;
    const primaryLanguage = selectedLanguages[0];
    if (!university || !primaryLanguage) {
      setFormError(t("languageRequired"));
      return;
    }

    const otherLanguages: ProfileInput["otherLanguages"] = [];
    for (const languageCode of selectedLanguages.slice(1)) {
      const proficiencyLevel = languageLevels[languageCode];
      if (!proficiencyLevel) {
        setFormError(t("proficiencyRequired"));
        return;
      }
      otherLanguages.push({ languageCode, proficiencyLevel });
    }

    const input: ProfileInput = {
      fullName: fullName.trim(),
      universityId: university.id,
      countryCode,
      bio: bio.trim() || null,
      interfaceLanguage: locale,
      primaryLanguage,
      otherLanguages,
      interestTagIds: selectedInterestIds,
    };
    void saveProfile(input);
  }

  async function saveProfile(input: ProfileInput) {
    setIsSaving(true);
    setFormError(null);

    try {
      const response = await fetch("/api/v1/me/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify(input),
      });

      if (response.status === 401) {
        router.replace("/login");
        return;
      }
      if (!response.ok) {
        console.error("Onboarding profile save failed", response.status);
        setFormError(t("saveError"));
        return;
      }

      const body: unknown = await response.json();
      const parsed = profileResponseSchema.safeParse(body);
      if (!parsed.success) {
        console.error("Saved onboarding profile response was invalid");
        setFormError(t("saveError"));
        return;
      }

      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error("Could not save onboarding profile", error);
      setFormError(t("networkError"));
    } finally {
      setIsSaving(false);
    }
  }

  const countryName = (code: string) =>
    countryOptions.find((country) => country.code === code)?.name ?? code;
  const languageName = (code: string) => languageNames.of(code) ?? code;

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <header className={styles.header}>
          <div className={styles.brand}>
            <Image
              src="/image/logo/logo2.png"
              alt=""
              width={42}
              height={42}
              priority
            />
            <span>CampusBridge</span>
          </div>
          <div className={styles.localeSwitch} aria-label={t("languageLabel")}>
            {(["id", "en"] as const).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={locale === option}
                className={locale === option ? styles.localeSelected : ""}
                onClick={() => setLocale(option)}
              >
                {option.toUpperCase()}
              </button>
            ))}
          </div>
        </header>

        <section className={styles.content} aria-labelledby="onboarding-title">
          <div className={styles.progressHeader}>
            <span>{t("eyebrow")}</span>
            <span>{t("stepCount")}</span>
          </div>
          <div
            className={styles.progressTrack}
            role="progressbar"
            aria-label={t("progressLabel")}
            aria-valuemin={0}
            aria-valuemax={1}
            aria-valuenow={1}
          >
            <span />
          </div>

          <div className={styles.intro}>
            <p className={styles.eyebrow}>{t("welcomeLabel")}</p>
            <h1 id="onboarding-title">{t("title")}</h1>
            <p>{t("description")}</p>
          </div>

          {pageState === "loading" && (
            <div className={styles.loadingState} role="status">
              <LoaderCircle aria-hidden="true" />
              <span>{t("loading")}</span>
            </div>
          )}

          {pageState === "error" && (
            <div className={styles.errorState} role="alert">
              <p>{t("loadError")}</p>
              <button
                className={styles.secondaryButton}
                type="button"
                onClick={() => setLoadAttempt((attempt) => attempt + 1)}
              >
                {t("retry")}
              </button>
            </div>
          )}

          {pageState === "ready" && (
            <form className={styles.form} onSubmit={handleSubmit} noValidate>
              <section className={styles.section}>
                <label className={styles.label} htmlFor="full-name">
                  {t("nameLabel")}
                </label>
                <input
                  autoComplete="name"
                  className={styles.textInput}
                  id="full-name"
                  maxLength={80}
                  value={fullName}
                  onChange={(event) => setFullName(event.currentTarget.value)}
                  placeholder={t("namePlaceholder")}
                  required
                />
              </section>

              <div className={styles.identityGrid}>
                <section className={styles.section}>
                  <label className={styles.label} htmlFor="university-search">
                    {t("universityLabel")}
                    <span>{t("chooseOne")}</span>
                  </label>
                  <div className={styles.searchWrap}>
                    <div className={styles.searchField}>
                      <Search aria-hidden="true" />
                      <input
                        autoComplete="off"
                        id="university-search"
                        aria-autocomplete="list"
                        aria-controls="university-results"
                        value={universityQuery}
                        onChange={(event) => {
                          setSelectedUniversity(null);
                          setUniversityQuery(event.currentTarget.value);
                          setUniversityResults([]);
                          setUniversitySearchState("idle");
                        }}
                        placeholder={t("universityPlaceholder")}
                      />
                      {selectedUniversity && (
                        <Check className={styles.selectedCheck} aria-hidden="true" />
                      )}
                    </div>
                    {universityQuery.trim().length >= 2 &&
                      !selectedUniversity && (
                        <div
                          className={styles.searchResults}
                          id="university-results"
                          aria-live="polite"
                        >
                          {universitySearchState === "loading" && (
                            <p>{t("searchingUniversities")}</p>
                          )}
                          {universitySearchState === "error" && (
                            <p>{t("universitySearchError")}</p>
                          )}
                          {universitySearchState === "success" &&
                            universityResults.length === 0 && (
                              <p>{t("noUniversities")}</p>
                            )}
                          {universitySearchState === "success" &&
                            universityResults.map((university) => (
                              <button
                                key={university.id}
                                type="button"
                                onClick={() => {
                                  setSelectedUniversity(university);
                                  setUniversityQuery(university.name);
                                  setUniversityResults([]);
                                }}
                              >
                                <span>{university.name}</span>
                                <small>
                                  {countryName(university.countryCode)}
                                </small>
                              </button>
                            ))}
                        </div>
                      )}
                  </div>
                </section>

                <section className={styles.section}>
                  <label className={styles.label} htmlFor="country-code">
                    {t("countryLabel")}
                  </label>
                  <div className={styles.selectWrap}>
                    <select
                      className={styles.select}
                      id="country-code"
                      value={countryCode}
                      onChange={(event) => setCountryCode(event.currentTarget.value)}
                      required
                    >
                      <option value="">{t("countryPlaceholder")}</option>
                      {countryOptions.map((country) => (
                        <option key={country.code} value={country.code}>
                          {country.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown aria-hidden="true" />
                  </div>
                </section>
              </div>

              <div className={styles.preferenceGrid}>
                <section className={styles.section}>
                  <div className={styles.labelRow}>
                    <div>
                      <h2 className={styles.label}>{t("languagesLabel")}</h2>
                      <p className={styles.hint}>{t("languagesHint")}</p>
                    </div>
                    <span className={styles.sectionMeta}>
                      {t("multipleChoice")}
                    </span>
                  </div>
                  <div className={styles.chipGroup}>
                    {primaryLanguageCodes.map((code) => {
                      const selected = selectedLanguages.includes(code);
                      const primary = selectedLanguages[0] === code;
                      return (
                        <button
                          key={code}
                          className={`${styles.chip} ${selected ? styles.chipSelected : ""}`}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => toggleLanguage(code)}
                        >
                          {languageName(code)}
                          {primary && (
                            <span className={styles.primaryBadge}>
                              {t("primaryBadge")}
                            </span>
                          )}
                        </button>
                      );
                    })}
                    <button
                      className={`${styles.chip} ${showMoreLanguages ? styles.chipMuted : ""}`}
                      type="button"
                      aria-expanded={showMoreLanguages}
                      onClick={() =>
                        setShowMoreLanguages((showing) => !showing)
                      }
                    >
                      {t("moreLanguages")}
                      <ChevronDown aria-hidden="true" />
                    </button>
                  </div>

                  {showMoreLanguages && (
                    <div className={`${styles.chipGroup} ${styles.moreLanguageGroup}`}>
                      {visibleAdditionalLanguages.map((code) => {
                        const selected = selectedLanguages.includes(code);
                        const primary = selectedLanguages[0] === code;
                        return (
                          <button
                            key={code}
                            className={`${styles.chip} ${selected ? styles.chipSelected : ""}`}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => toggleLanguage(code)}
                          >
                            {languageName(code)}
                            {primary && (
                              <span className={styles.primaryBadge}>
                                {t("primaryBadge")}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {selectedLanguages.length > 1 && (
                    <div className={styles.proficiencyList}>
                      <p className={styles.hint}>{t("proficiencyHint")}</p>
                      {selectedLanguages.slice(1).map((code) => (
                        <label className={styles.proficiencyRow} key={code}>
                          <span>{languageName(code)}</span>
                          <div className={styles.selectWrap}>
                            <select
                              className={styles.select}
                              aria-label={t("proficiencyLabel", {
                                language: languageName(code),
                              })}
                              value={languageLevels[code] ?? ""}
                              onChange={(event) => {
                                const result = proficiencyLevelSchema.safeParse(
                                  event.currentTarget.value,
                                );
                                if (result.success) {
                                  setLanguageLevels((current) => ({
                                    ...current,
                                    [code]: result.data,
                                  }));
                                }
                              }}
                            >
                              <option value="">{t("chooseProficiency")}</option>
                              {proficiencyLevels.map((level) => (
                                <option key={level} value={level}>
                                  {t(`proficiency.${level}`)}
                                </option>
                              ))}
                            </select>
                            <ChevronDown aria-hidden="true" />
                          </div>
                        </label>
                      ))}
                    </div>
                  )}
                </section>

                <section className={styles.section}>
                  <div className={styles.labelRow}>
                    <div>
                      <h2 className={styles.label}>{t("interestsLabel")}</h2>
                      <p className={styles.hint}>
                        {t("interestsHint", { maximum: 8 })}
                      </p>
                    </div>
                    <span className={styles.sectionMeta}>
                      {selectedInterestIds.length}/8
                    </span>
                  </div>
                  {tags.length > 0 ? (
                    <div className={styles.chipGroup}>
                      {tags.map((tag) => {
                        const selected = selectedInterestIds.includes(tag.id);
                        return (
                          <button
                            key={tag.id}
                            className={`${styles.chip} ${selected ? styles.chipSelected : ""}`}
                            type="button"
                            aria-pressed={selected}
                            disabled={!selected && selectedInterestIds.length >= 8}
                            onClick={() => toggleInterest(tag.id)}
                          >
                            {tag.name}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className={styles.hint}>{t("noInterests")}</p>
                  )}
                </section>
              </div>

              <section className={styles.section}>
                <div className={styles.labelRow}>
                  <div>
                    <label className={styles.label} htmlFor="bio">
                      {t("bioLabel")}
                    </label>
                    <p className={styles.hint}>{t("bioHint")}</p>
                  </div>
                  <span className={styles.sectionMeta}>{bio.length}/300</span>
                </div>
                <textarea
                  className={styles.textarea}
                  id="bio"
                  maxLength={300}
                  value={bio}
                  onChange={(event) => setBio(event.currentTarget.value)}
                  placeholder={t("bioPlaceholder")}
                  rows={3}
                />
              </section>

              {formError && (
                <p className={styles.formError} role="alert">
                  {formError}
                </p>
              )}

              <div className={styles.formFooter}>
                <button
                  className={styles.submitButton}
                  type="submit"
                  disabled={isSaving}
                >
                  {isSaving ? t("saving") : t("submit")}
                  {isSaving ? (
                    <LoaderCircle aria-hidden="true" />
                  ) : (
                    <ArrowRight aria-hidden="true" />
                  )}
                </button>
                <p>{t("privacyNote")}</p>
              </div>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}
