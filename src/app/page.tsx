"use client";

import Image from "next/image";
import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  ArrowLeft,
  ArrowRight,
  BatteryFull,
  BookOpen,
  House,
  Languages,
  MapPin,
  Signal,
  Sparkles,
  UserRound,
  Wifi,
} from "lucide-react";
import { useInterfaceLocale } from "@/components/locale-provider";
import styles from "./page.module.css";

type Goal = {
  id: string;
  title: string;
  description: string;
  originalLanguage: string;
  visibility: "public" | "university";
  status: "open";
  author: { id: string; fullName: string; avatarUrl: string | null };
  university: { id: string; name: string; countryCode: string };
  tags: { id: string; name: string; slug: string }[];
  createdAt: string;
  translation: null;
};

// UI-only example records; fields follow GET /api/v1/goals in API_CONTRACTS.md.
const demoGoals: Goal[] = [
  {
    id: "goal-english-study",
    title: "Latihan bahasa Inggris bareng",
    description:
      "Cari teman buat latihan ngobrol santai dan saling bantu lebih percaya diri.",
    originalLanguage: "id",
    visibility: "public",
    status: "open",
    author: { id: "student-nara", fullName: "Nara Prameswari", avatarUrl: null },
    university: {
      id: "campus-ui",
      name: "Universitas Indonesia",
      countryCode: "ID",
    },
    tags: [
      { id: "language-exchange", name: "Language Exchange", slug: "language-exchange" },
      { id: "new-friends", name: "Teman Baru", slug: "teman-baru" },
    ],
    createdAt: "2026-12-13T05:00:00Z",
    translation: null,
  },
  {
    id: "goal-zine-club",
    title: "Bikin zine kecil tentang hidup di kampus",
    description:
      "Aku lagi cari teman yang suka ilustrasi, foto, atau nulis untuk bikin zine bareng.",
    originalLanguage: "id",
    visibility: "public",
    status: "open",
    author: { id: "student-dimas", fullName: "Dimas Aditya", avatarUrl: null },
    university: {
      id: "campus-ugm",
      name: "Universitas Gadjah Mada",
      countryCode: "ID",
    },
    tags: [
      { id: "design", name: "Desain", slug: "desain" },
      { id: "creative", name: "Kreatif", slug: "kreatif" },
    ],
    createdAt: "2026-12-12T08:30:00Z",
    translation: null,
  },
];

const demoProfile = {
  id: "student-nara",
  fullName: "Nara Prameswari",
  bio: "Anak desain yang suka bikin zine, motret, dan ngulik acara kampus.",
  university: "Universitas Indonesia",
  country: "Indonesia",
  primaryLanguage: "Bahasa Indonesia",
  otherLanguages: ["English"],
  interests: ["Desain", "Fotografi", "Ekraf"],
};

const demoCommunity = [
  { name: "Nara", photoPosition: "7% 60%" },
  { name: "Dimas", photoPosition: "27% 60%" },
  { name: "Citra", photoPosition: "47% 60%" },
  { name: "Raka", photoPosition: "68% 60%" },
  { name: "Alya", photoPosition: "91% 60%" },
];

function Brand({ compact = false }: { compact?: boolean }) {
  const t = useTranslations("brand");

  return (
    <div className={`${styles.brand} ${compact ? styles.brandCompact : ""}`}>
      <span className={styles.brandMark}>
        <Image
          src="/image/logo/campusbridge-mark.png"
          alt=""
          aria-hidden="true"
          width={58}
          height={38}
          unoptimized
        />
      </span>
      {!compact && (
        <span className={styles.brandCopy}>
          <span className={styles.brandName}>
            Campus<span>Bridge</span>
            <Sparkles className={styles.brandSparkle} aria-hidden="true" />
          </span>
          <span className={styles.brandTagline}>{t("tagline")}</span>
        </span>
      )}
    </div>
  );
}

function Avatar({
  name,
  small = false,
  large = false,
  photoPosition,
}: {
  name: string;
  small?: boolean;
  large?: boolean;
  photoPosition?: string;
}) {
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("");

  return (
    <span
      className={`${styles.avatar} ${small ? styles.avatarSmall : ""} ${large ? styles.avatarLarge : ""}`}
      role="img"
      aria-label={name}
      style={
        photoPosition
          ? {
              backgroundImage: "url('/image/demo/campus-friends.jpg')",
              backgroundPosition: photoPosition,
              backgroundSize: "600% auto",
            }
          : undefined
      }
    >
      {!photoPosition && initials}
    </span>
  );
}

function GoalList({
  goals,
  selectedGoal,
  onSelect,
}: {
  goals: Goal[];
  selectedGoal: string | null;
  onSelect: (goalId: string) => void;
}) {
  const t = useTranslations("home");

  return (
    <div className={styles.goalList}>
      {goals.map((goal, index) => {
        const isSelected = selectedGoal === goal.id;

        return (
          <article
            key={goal.id}
            className={`${styles.goalCard} ${index === 0 ? styles.goalFeatured : ""}`}
          >
            <div className={styles.goalTopline}>
              <span className={styles.goalCategory}>
                {index === 0 ? <Languages aria-hidden="true" /> : <BookOpen aria-hidden="true" />}
                {goal.tags[0]?.name}
              </span>
              <span className={styles.visibilityBadge}>
                {goal.visibility === "public" ? t("public") : t("university")}
              </span>
            </div>
            <button
              className={styles.goalTitleButton}
              type="button"
              onClick={() => onSelect(goal.id)}
              aria-expanded={isSelected}
            >
              <span>{goal.title}</span>
              <ArrowRight aria-hidden="true" />
            </button>
            <p className={styles.goalDescription}>{goal.description}</p>
            {isSelected && (
              <p className={styles.goalExpanded}>
                {t("originalLanguage")}: {goal.originalLanguage.toUpperCase()}
                <span> · </span>
                {t("openStatus")}
              </p>
            )}
            <div className={styles.tagRow}>
              {goal.tags.map((tag) => (
                <span className={styles.tag} key={tag.id}>
                  {tag.name}
                </span>
              ))}
            </div>
            <div className={styles.goalFooter}>
              <Avatar name={goal.author.fullName} small />
              <div className={styles.authorCopy}>
                <span>{goal.author.fullName}</span>
                <span>
                  <MapPin aria-hidden="true" />
                  {goal.university.name}
                </span>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

function LocaleSwitch() {
  const t = useTranslations("navigation");
  const { locale, setLocale } = useInterfaceLocale();

  return (
    <div className={styles.localeSwitch} role="group" aria-label={t("language")}>
      {(["id", "en"] as const).map((option) => (
        <button
          key={option}
          type="button"
          className={locale === option ? styles.localeSelected : ""}
          aria-pressed={locale === option}
          onClick={() => setLocale(option)}
        >
          {option.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

function HomeView() {
  const t = useTranslations("home");
  const agendaItems = [
    {
      day: "18",
      title: t("agendaStudy"),
      place: t("agendaStudyPlace"),
      time: "15.30",
    },
    {
      day: "21",
      title: t("agendaFilm"),
      place: t("agendaFilmPlace"),
      time: "18.00",
    },
  ];

  return (
    <>
      <section className={styles.communityStrip} aria-label={t("campusIntroLabel")}>
        <div className={styles.communityHeadingRow}>
          <span className={styles.eyebrow}>{t("communityHeading")}</span>
          <span className={styles.onlineCount}>{t("onlineCount")}</span>
        </div>
        <div className={styles.communityAvatars}>
          {demoCommunity.map((member) => (
            <div className={styles.communityMember} key={member.name}>
              <span className={styles.communityPhotoWrap}>
                <Avatar
                  name={member.name}
                  small
                  photoPosition={member.photoPosition}
                />
                <span className={styles.onlineDot} aria-hidden="true" />
              </span>
              <span className={styles.communityName}>{member.name}</span>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.sectionBlock}>
        <div className={styles.sectionHeading}>
          <div>
            <h1>{t("campusNowTitle")}</h1>
          </div>
          <span className={styles.counter}>{t("spotlightCount")}</span>
        </div>
        <article className={styles.spotlightCard}>
          <Image
            src="/image/demo/creative-market.jpg"
            alt=""
            fill
            priority
            sizes="(max-width: 700px) 100vw, 780px"
            className={styles.spotlightImage}
            unoptimized
          />
          <div className={styles.spotlightShade} />
          <span className={styles.livePill}>
            <span aria-hidden="true" />
            {t("liveNow")}
          </span>
          <div className={styles.spotlightCopy}>
            <span className={styles.spotlightCategory}>{t("eventCategory")}</span>
            <h2>{t("eventTitle")}</h2>
            <p>{t("eventDescription")}</p>
            <span className={styles.spotlightMeta}>
              {t("eventHost")} <span aria-hidden="true">·</span>{" "}
              {t("eventAttendance")}
            </span>
          </div>
        </article>
      </section>

      <section className={styles.sectionBlock}>
        <div className={styles.sectionHeading}>
          <h2>{t("agendaTitle")}</h2>
          <span className={styles.counter}>{t("thisWeek")}</span>
        </div>
        <div className={styles.agendaList}>
          {agendaItems.map((item) => (
            <article className={styles.agendaItem} key={item.title}>
              <span className={styles.agendaDate} aria-hidden="true">
                <span>{item.day}</span>
                <span>{t("agendaMonth")}</span>
              </span>
              <span className={styles.agendaCopy}>
                <span className={styles.agendaTitle}>{item.title}</span>
                <span className={styles.agendaMeta}>
                  {item.place} <span aria-hidden="true">·</span> {item.time}
                </span>
              </span>
            </article>
          ))}
        </div>
      </section>

      <footer className={styles.footerNote}>
        <Sparkles aria-hidden="true" />
        {t("footerNote")}
      </footer>
    </>
  );
}

function ProfileView({
  selectedGoal,
  onSelectGoal,
}: {
  selectedGoal: string | null;
  onSelectGoal: (goalId: string) => void;
}) {
  const t = useTranslations("profile");
  const ownGoals = demoGoals.filter((goal) => goal.author.id === demoProfile.id);

  return (
    <section className={styles.profileView}>
      <div className={styles.profileHero}>
        <span className={styles.profileStatus}>{t("profileLabel")}</span>
        <Avatar name={demoProfile.fullName} large />
        <h1>{demoProfile.fullName}</h1>
        <p>
          {demoProfile.university} <span aria-hidden="true">·</span>{" "}
          {demoProfile.country}
        </p>
      </div>

      <div className={styles.profileCard}>
        <span className={styles.eyebrow}>{t("aboutTitle")}</span>
        <p className={styles.bio}>{demoProfile.bio}</p>
        <div className={styles.profileDetails}>
          <div>
            <span>{t("universityLabel")}</span>
            <strong>{demoProfile.university}</strong>
          </div>
          <div>
            <span>{t("countryLabel")}</span>
            <strong>{demoProfile.country}</strong>
          </div>
          <div>
            <span>{t("languagesLabel")}</span>
            <strong>
              {demoProfile.primaryLanguage}, {demoProfile.otherLanguages.join(", ")}
            </strong>
          </div>
        </div>
        <div className={styles.interestSection}>
          <span className={styles.eyebrow}>{t("interestsLabel")}</span>
          <div className={styles.tagRow}>
            {demoProfile.interests.map((interest) => (
              <span className={styles.tag} key={interest}>
                {interest}
              </span>
            ))}
          </div>
        </div>
      </div>

      <section className={styles.activityBlock}>
        <div className={styles.sectionHeading}>
          <h2>{t("goalsTitle")}</h2>
          <span className={styles.counter}>{t("recentLabel")}</span>
        </div>
        <GoalList
          goals={ownGoals}
          selectedGoal={selectedGoal}
          onSelect={onSelectGoal}
        />
      </section>
    </section>
  );
}

export default function Home() {
  const t = useTranslations("navigation");
  const [activeView, setActiveView] = useState<"home" | "profile">("home");
  const [selectedGoal, setSelectedGoal] = useState<string | null>(null);

  return (
    <main className={styles.appShell}>
      <aside className={styles.desktopRail}>
        <nav className={styles.railNav} aria-label={t("primary")}>
          <button
            className={`${styles.railButton} ${activeView === "home" ? styles.railActive : ""}`}
            type="button"
            onClick={() => setActiveView("home")}
            aria-pressed={activeView === "home"}
          >
            <House aria-hidden="true" />
            <span>{t("home")}</span>
          </button>
          <button
            className={`${styles.railButton} ${activeView === "profile" ? styles.railActive : ""}`}
            type="button"
            onClick={() => setActiveView("profile")}
            aria-pressed={activeView === "profile"}
          >
            <UserRound aria-hidden="true" />
            <span>{t("profile")}</span>
          </button>
        </nav>
      </aside>

      <div className={styles.phoneCanvas}>
        <div className={styles.statusBar} aria-hidden="true">
          <span>9:41</span>
          <span className={styles.statusIcons}>
            <Signal />
            <Wifi />
            <BatteryFull />
          </span>
        </div>
        <header className={styles.topBar}>
          <Brand />
          <div className={styles.topActions}>
            {activeView === "profile" && <LocaleSwitch />}
            {activeView === "home" ? (
              <button
                className={styles.profileShortcut}
                type="button"
                onClick={() => setActiveView("profile")}
                aria-label={t("openProfile")}
              >
                <Avatar
                  name={demoProfile.fullName}
                  small
                  photoPosition="7% 60%"
                />
                <span className={styles.profileOnlineDot} />
              </button>
            ) : (
              <button
                className={styles.backButton}
                type="button"
                onClick={() => setActiveView("home")}
                aria-label={t("backToHome")}
              >
                <ArrowLeft aria-hidden="true" />
              </button>
            )}
          </div>
        </header>

        <div className={styles.content}>
          {activeView === "home" ? (
            <HomeView />
          ) : (
            <ProfileView
              selectedGoal={selectedGoal}
              onSelectGoal={(goalId) =>
                setSelectedGoal(selectedGoal === goalId ? null : goalId)
              }
            />
          )}
        </div>

        <nav className={styles.bottomNav} aria-label={t("primary")}>
          <button
            className={activeView === "home" ? styles.navSelected : ""}
            type="button"
            onClick={() => {
              setActiveView("home");
              setSelectedGoal(null);
            }}
            aria-pressed={activeView === "home"}
          >
            <House aria-hidden="true" />
            <span>{t("home")}</span>
          </button>
          <button
            className={activeView === "profile" ? styles.navSelected : ""}
            type="button"
            onClick={() => setActiveView("profile")}
            aria-pressed={activeView === "profile"}
          >
            <UserRound aria-hidden="true" />
            <span>{t("profile")}</span>
          </button>
        </nav>
        <div className={styles.homeIndicator} aria-hidden="true">
          <span />
        </div>
      </div>
    </main>
  );
}
