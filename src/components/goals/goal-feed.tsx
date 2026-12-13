"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useInterfaceLocale } from "@/components/locale-provider";
import {
  ApiRequestError,
  createGoal,
  getGoalTranslation,
  getGoals,
  getTags,
} from "@/lib/api/client";
import type { Goal } from "@/schemas/goal";
import type { CatalogTag } from "@/schemas/catalog";
import styles from "./goal-feed.module.css";

type GoalFeedProps = {
  primaryLanguage: string;
  onGoalsChange: (goals: Goal[]) => void;
};

function isAuthError(error: unknown) {
  return error instanceof ApiRequestError && error.status === 401;
}

function isProfileMissing(error: unknown) {
  return error instanceof ApiRequestError && error.code === "PROFILE_NOT_FOUND";
}

function sameLanguage(first: string, second: string) {
  return first.split("-")[0].toLowerCase() === second.split("-")[0].toLowerCase();
}

function GoalCard({
  goal,
  targetLanguage,
  locale,
}: {
  goal: Goal;
  targetLanguage: string;
  locale: string;
}) {
  const t = useTranslations("goals");
  const router = useRouter();
  const cardRef = useRef<HTMLElement>(null);
  const [translation, setTranslation] = useState<{
    title: string;
    description: string;
  } | null>(null);
  const [translationState, setTranslationState] = useState<
    "idle" | "loading" | "translated" | "unavailable" | "rate-limited"
  >("idle");
  const [retryCount, setRetryCount] = useState(0);
  const languageNames = new Intl.DisplayNames([locale], { type: "language" });
  const sourceLanguage =
    languageNames.of(goal.originalLanguage) ?? goal.originalLanguage;
  const targetLanguageName =
    languageNames.of(targetLanguage) ?? targetLanguage;

  useEffect(() => {
    if (sameLanguage(goal.originalLanguage, targetLanguage)) {
      return;
    }

    const controller = new AbortController();
    const requestTranslation = async () => {
      setTranslationState("loading");
      try {
        const result = await getGoalTranslation(
          { goalId: goal.id, targetLanguage },
          controller.signal,
        );
        setTranslation({
          title: result.translation.translatedTitle,
          description: result.translation.translatedDescription,
        });
        setTranslationState("translated");
      } catch (error) {
        if (controller.signal.aborted) return;
        if (isAuthError(error)) {
          router.replace("/login");
          return;
        }
        if (isProfileMissing(error)) {
          router.replace("/onboarding");
          return;
        }

        console.error("Could not translate Goal Card", error);
        setTranslationState(
          error instanceof ApiRequestError &&
            (error.status === 429 || error.code === "RATE_LIMITED")
            ? "rate-limited"
            : "unavailable",
        );
      }
    };

    const card = cardRef.current;
    if (!card || !("IntersectionObserver" in window)) {
      void requestTranslation();
    } else {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) {
            observer.disconnect();
            void requestTranslation();
          }
        },
        { rootMargin: "80px" },
      );
      observer.observe(card);
      return () => {
        observer.disconnect();
        controller.abort();
      };
    }

    return () => controller.abort();
  }, [goal.id, goal.originalLanguage, retryCount, router, targetLanguage]);

  return (
    <article ref={cardRef} className={styles.card}>
      <div className={styles.cardTopline}>
        <span className={styles.visibility}>{t(goal.visibility)}</span>
        <time dateTime={goal.createdAt}>
          {new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(
            new Date(goal.createdAt),
          )}
        </time>
      </div>
      <span className={styles.originalLabel}>
        {t("originalIn", { language: sourceLanguage })}
      </span>
      <h3>{goal.title}</h3>
      <p className={styles.description}>{goal.description}</p>
      {translationState === "loading" && (
        <p className={styles.translationStatus} role="status" aria-busy="true">
          <span className={styles.spinner} aria-hidden="true" />
          {t("translating", { language: targetLanguageName })}
        </p>
      )}
      {translationState === "translated" && translation && (
        <section className={styles.translation} aria-label={t("translatedTo", { language: targetLanguageName })}>
          <span className={styles.translationLabel}>
            {t("translatedTo", { language: targetLanguageName })}
          </span>
          <h4>{translation.title}</h4>
          <p className={styles.description}>{translation.description}</p>
        </section>
      )}
      {(translationState === "unavailable" ||
        translationState === "rate-limited") && (
        <div className={styles.translationStatus} role="status">
          <span>
            {translationState === "rate-limited"
              ? t("translationRateLimited")
              : t("translationUnavailable")}
          </span>
          <button
            type="button"
            onClick={() => {
              setTranslationState("loading");
              setRetryCount((count) => count + 1);
            }}
          >
            {t("retryTranslation")}
          </button>
        </div>
      )}
      {goal.tags.length > 0 && (
        <ul className={styles.tags} aria-label={t("tagsLabel")}>
          {goal.tags.map((tag) => (
            <li key={tag.id}>{tag.name}</li>
          ))}
        </ul>
      )}
      <div className={styles.cardFooter}>
        <span>{goal.author.fullName}</span>
        <span>{goal.university.name}</span>
      </div>
    </article>
  );
}

export function GoalFeed({ primaryLanguage, onGoalsChange }: GoalFeedProps) {
  const t = useTranslations("goals");
  const { locale } = useInterfaceLocale();
  const router = useRouter();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [tags, setTags] = useState<CatalogTag[]>([]);
  const [tagsLoading, setTagsLoading] = useState(true);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState(false);
  const [tagsError, setTagsError] = useState(false);
  const [createError, setCreateError] = useState(false);
  const [creating, setCreating] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState<"public" | "university">(
    "public",
  );
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);

  useEffect(() => {
    onGoalsChange(goals);
  }, [goals, onGoalsChange]);

  useEffect(() => {
    let active = true;
    getGoals()
      .then((result) => {
        if (!active) return;
        setGoals(result.items);
        setNextCursor(result.nextCursor);
        setLoadError(false);
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (isAuthError(error)) {
          router.replace("/login");
          return;
        }
        if (isProfileMissing(error)) {
          router.replace("/onboarding");
          return;
        }
        console.error("Could not load Goal Cards", error);
        setLoadError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => {
    let active = true;
    getTags()
      .then((result) => {
        if (active) setTags(result.items);
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (isAuthError(error)) {
          router.replace("/login");
          return;
        }
        console.error("Could not load Goal Card tags", error);
        setTagsError(true);
      })
      .finally(() => {
        if (active) setTagsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [router]);

  async function retryLoad() {
    setLoading(true);
    setLoadError(false);
    setLoadMoreError(false);
    try {
      const result = await getGoals();
      setGoals(result.items);
      setNextCursor(result.nextCursor);
    } catch (error) {
      if (isAuthError(error)) {
        router.replace("/login");
      } else if (isProfileMissing(error)) {
        router.replace("/onboarding");
      } else {
        console.error("Could not load Goal Cards", error);
        setLoadError(true);
      }
    } finally {
      setLoading(false);
    }
  }

  async function loadMore() {
    if (!nextCursor || loadingMore) return;
    setLoadingMore(true);
    setLoadMoreError(false);
    try {
      const result = await getGoals({ cursor: nextCursor });
      setGoals((current) => [...current, ...result.items]);
      setNextCursor(result.nextCursor);
      setLoadMoreError(false);
    } catch (error) {
      if (isAuthError(error)) {
        router.replace("/login");
      } else if (isProfileMissing(error)) {
        router.replace("/onboarding");
      } else {
        console.error("Could not load more Goal Cards", error);
        setLoadMoreError(true);
      }
    } finally {
      setLoadingMore(false);
    }
  }

  function toggleTag(tagId: string) {
    setSelectedTagIds((current) =>
      current.includes(tagId)
        ? current.filter((id) => id !== tagId)
        : current.length < 8
          ? [...current, tagId]
          : current,
    );
  }

  async function submitGoal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreating(true);
    setCreateError(false);
    try {
      const result = await createGoal({
        title: title.trim(),
        description: description.trim(),
        originalLanguage: primaryLanguage,
        visibility,
        tagIds: selectedTagIds,
      });
      setGoals((current) => [result.goal, ...current]);
      setTitle("");
      setDescription("");
      setVisibility("public");
      setSelectedTagIds([]);
      setShowForm(false);
    } catch (error) {
      if (isAuthError(error)) {
        router.replace("/login");
      } else if (isProfileMissing(error)) {
        router.replace("/onboarding");
      } else {
        console.error("Could not create Goal Card", error);
        setCreateError(true);
      }
    } finally {
      setCreating(false);
    }
  }

  return (
    <section className={styles.section} aria-labelledby="goals-heading">
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>{t("eyebrow")}</span>
          <h2 id="goals-heading">{t("title")}</h2>
        </div>
        <button
          className={styles.createButton}
          type="button"
          onClick={() => {
            setShowForm((current) => !current);
            setCreateError(false);
          }}
          aria-expanded={showForm}
          aria-controls="goal-create-form"
        >
          {showForm ? t("cancel") : t("create")}
        </button>
      </header>

      {showForm && (
        <form
          id="goal-create-form"
          className={styles.form}
          onSubmit={submitGoal}
        >
          <label className={styles.field}>
            <span>{t("titleLabel")}</span>
            <input
              value={title}
              onChange={(event) => setTitle(event.currentTarget.value)}
              maxLength={120}
              required
            />
          </label>
          <label className={styles.field}>
            <span>{t("descriptionLabel")}</span>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.currentTarget.value)}
              maxLength={2000}
              rows={4}
              required
            />
          </label>
          <label className={styles.field}>
            <span>{t("visibilityLabel")}</span>
            <select
              value={visibility}
              onChange={(event) => {
                const value = event.currentTarget.value;
                if (value === "public" || value === "university") {
                  setVisibility(value);
                }
              }}
            >
              <option value="public">{t("public")}</option>
              <option value="university">{t("university")}</option>
            </select>
          </label>
          <fieldset className={styles.tagPicker}>
            <legend>{t("tagsLabel")}</legend>
            {tagsLoading && (
              <p className={styles.inlineStatus} role="status" aria-busy="true">
                <span className={styles.spinner} aria-hidden="true" />
                {t("loadingTags")}
              </p>
            )}
            {tagsError && <p role="status">{t("tagsUnavailable")}</p>}
            <div className={styles.tagList}>
              {tags.map((tag) => (
                <label key={tag.id} className={styles.tagOption}>
                  <input
                    type="checkbox"
                    checked={selectedTagIds.includes(tag.id)}
                    onChange={() => toggleTag(tag.id)}
                    disabled={
                      !selectedTagIds.includes(tag.id) &&
                      selectedTagIds.length >= 8
                    }
                  />
                  <span>{tag.name}</span>
                </label>
              ))}
            </div>
          </fieldset>
          {createError && (
            <p className={styles.error} role="alert">
              {t("createError")}
            </p>
          )}
          <button
            className={styles.submitButton}
            type="submit"
            disabled={creating}
            aria-busy={creating}
          >
            {creating && <span className={styles.spinner} aria-hidden="true" />}
            {creating ? t("creating") : t("submit")}
          </button>
        </form>
      )}

      {loading && (
        <div className={styles.skeletonList} role="status" aria-busy="true" aria-label={t("loading")}>
          {["first", "second", "third"].map((item) => (
            <div className={styles.skeletonCard} key={item} aria-hidden="true">
              <span className={styles.skeletonLineShort} />
              <span className={styles.skeletonLineTitle} />
              <span className={styles.skeletonLine} />
              <span className={styles.skeletonLineMedium} />
            </div>
          ))}
        </div>
      )}
      {!loading && loadError && (
        <div className={styles.status} role="alert">
          <p>{t("loadError")}</p>
          <button type="button" onClick={retryLoad}>
            {t("retry")}
          </button>
        </div>
      )}
      {!loading && !loadError && goals.length === 0 && (
        <p className={styles.status}>{t("empty")}</p>
      )}
      {!loading && !loadError && goals.length > 0 && (
        <div className={styles.list}>
          {goals.map((goal) => (
            <GoalCard
              key={`${goal.id}:${primaryLanguage}`}
              goal={goal}
              targetLanguage={primaryLanguage}
              locale={locale}
            />
          ))}
          {loadMoreError && (
            <p className={styles.error} role="alert">
              {t("loadMoreError")}
            </p>
          )}
          {nextCursor && (
            <button
              className={styles.loadMoreButton}
              type="button"
              onClick={loadMore}
              disabled={loadingMore}
              aria-busy={loadingMore}
            >
              {loadingMore && <span className={styles.spinner} aria-hidden="true" />}
              {loadingMore ? t("loadingMore") : t("loadMore")}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
