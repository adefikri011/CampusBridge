"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Check,
  CircleHelp,
  House,
  LogOut,
  Pencil,
  Settings,
  Shield,
  Sparkles,
  UserRound,
  X,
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

type ProfileData = {
  id: string;
  fullName: string;
  username: string;
  studyProgram: string;
  bio: string;
  university: string;
  country: string;
  primaryLanguage: string;
  otherLanguages: string[];
  interests: string[];
};

type EditableProfileField = "fullName" | "username" | "studyProgram" | "bio";
type SettingsNotice = "privacy" | "help" | "logout";

const settingsNoticeMessages = {
  privacy: {
    title: "privacyNoticeTitle",
    message: "privacyNoticeMessage",
  },
  help: {
    title: "helpNoticeTitle",
    message: "helpNoticeMessage",
  },
  logout: {
    title: "logoutNoticeTitle",
    message: "logoutNoticeMessage",
  },
} as const;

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

// Username and study program are mock-only; the current profile API does not include them.
const demoProfile: ProfileData = {
  id: "student-nara",
  fullName: "Nara Prameswari",
  username: "@narapram",
  studyProgram: "DKV ’23",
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

function Brand({
  compact = false,
  tagline,
}: {
  compact?: boolean;
  tagline?: string;
}) {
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
          <span className={styles.brandTagline}>{tagline ?? t("tagline")}</span>
        </span>
      )}
    </div>
  );
}

function Avatar({
  name,
  small = false,
  photoPosition,
  imageUrl,
}: {
  name: string;
  small?: boolean;
  photoPosition?: string;
  imageUrl?: string;
}) {
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("");

  return (
    <span
      className={`${styles.avatar} ${small ? styles.avatarSmall : ""}`}
      role="img"
      aria-label={name}
      style={
        imageUrl
          ? {
              backgroundImage: `url("${imageUrl}")`,
              backgroundPosition: "center",
              backgroundSize: "cover",
            }
          : photoPosition
            ? {
                backgroundImage: "url('/image/demo/campus-friends.jpg')",
                backgroundPosition: photoPosition,
                backgroundSize: "600% auto",
              }
            : undefined
      }
    >
      {!photoPosition && !imageUrl && initials}
    </span>
  );
}

function ProfileActivityList({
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
    <div className={styles.profileActivityList}>
      {goals.map((goal) => {
        const isSelected = selectedGoal === goal.id;
        const descriptionId = `activity-description-${goal.id}`;
        const detailsId = `activity-details-${goal.id}`;

        return (
          <article
            key={goal.id}
            className={styles.profileActivity}
          >
            <div className={styles.activityAvatar}>
              <Avatar
                name={goal.author.fullName}
                small
                photoPosition={
                  goal.author.id === demoProfile.id ? "7% 60%" : undefined
                }
              />
            </div>
            <div className={styles.profileActivityCopy}>
              <button
                className={styles.profileActivityTitle}
                type="button"
                onClick={() => onSelect(goal.id)}
                aria-expanded={isSelected}
                aria-controls={detailsId}
                aria-describedby={descriptionId}
              >
                <span>{goal.title}</span>
                <ArrowRight aria-hidden="true" />
              </button>
              <p
                className={styles.profileActivityDescription}
                id={descriptionId}
              >
                {goal.description}
              </p>
              <p
                className={styles.profileActivityDetails}
                id={detailsId}
                hidden={!isSelected}
              >
                {t("originalLanguage")}: {goal.originalLanguage.toUpperCase()}
                <span aria-hidden="true"> · </span>
                {t("openStatus")}
              </p>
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
  profile,
  profilePhoto,
  showDemoSavedNotice,
  onPhotoClick,
  selectedGoal,
  onSelectGoal,
}: {
  profile: ProfileData;
  profilePhoto: string;
  showDemoSavedNotice: boolean;
  onPhotoClick: () => void;
  selectedGoal: string | null;
  onSelectGoal: (goalId: string) => void;
}) {
  const t = useTranslations("profile");
  const ownGoals = demoGoals.filter((goal) => goal.author.id === demoProfile.id);

  return (
    <section className={styles.profileView}>
      {showDemoSavedNotice && (
        <p className={styles.profileSaveNotice} role="status">
          {t("demoSavedNotice")}
        </p>
      )}
      <section className={styles.profileHero}>
        <button
          className={styles.profileHeroPhotoButton}
          type="button"
          onClick={onPhotoClick}
          aria-label={t("openPhotoActions")}
        >
          <Image
            className={styles.profileHeroImage}
            src={profilePhoto}
            alt=""
            fill
            sizes="(max-width: 700px) calc(100vw - 44px), 780px"
            unoptimized={profilePhoto.startsWith("data:")}
          />
          <span className={styles.profileHeroShade} aria-hidden="true" />
          <span className={styles.profilePhotoEditHint} aria-hidden="true">
            <Pencil />
          </span>
        </button>
        <span className={styles.profileStatus}>{t("studentBadge")}</span>
        <h1>{profile.fullName}</h1>
        <p>
          {profile.username} <span aria-hidden="true">·</span>{" "}
          {profile.studyProgram}
        </p>
        <p>
          {profile.university} <span aria-hidden="true">·</span>{" "}
          {profile.country}
        </p>
      </section>

      <section
        className={styles.profileCard}
        aria-labelledby="profile-about-title"
      >
        <h2 className={styles.eyebrow} id="profile-about-title">
          {t("aboutTitle", { name: profile.fullName.split(" ")[0] })}
        </h2>
        <p className={styles.bio}>{profile.bio}</p>
        <div className={styles.profileDetails}>
          <div>
            <strong>{profile.university}</strong>
            <span>{t("universityLabel")}</span>
          </div>
          <div>
            <strong>{profile.country}</strong>
            <span>{t("countryLabel")}</span>
          </div>
          <div>
            <strong>
              {[profile.primaryLanguage, ...profile.otherLanguages].join(
                ", ",
              )}
            </strong>
            <span>{t("languagesLabel")}</span>
          </div>
        </div>
        <div className={styles.interestSection}>
          <span className={styles.eyebrow}>{t("interestsLabel")}</span>
          <div className={styles.tagRow}>
            {profile.interests.map((interest) => (
              <span className={styles.tag} key={interest}>
                {interest}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.activityBlock}>
        <div className={styles.sectionHeading}>
          <h2>{t("activityTitle")}</h2>
          <span className={styles.counter}>{t("recentLabel")}</span>
        </div>
        <ProfileActivityList
          goals={ownGoals}
          selectedGoal={selectedGoal}
          onSelect={onSelectGoal}
        />
      </section>
    </section>
  );
}

function EditProfileView({
  profile,
  profilePhoto,
  photoError,
  isPhotoReading,
  onProfileChange,
  onPhotoFileChange,
  onSubmit,
}: {
  profile: ProfileData;
  profilePhoto: string;
  photoError: string | null;
  isPhotoReading: boolean;
  onProfileChange: (field: EditableProfileField, value: string) => void;
  onPhotoFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const t = useTranslations("profile");
  const photoInputRef = useRef<HTMLInputElement>(null);

  return (
    <section className={styles.editProfileView} aria-labelledby="edit-profile-title">
      <div className={styles.editProfileIntro}>
        <span className={styles.eyebrow}>{t("editEyebrow")}</span>
        <h1 id="edit-profile-title">{t("editTitle")}</h1>
        <p>{t("editDescription")}</p>
      </div>

      <form className={styles.editProfileForm} onSubmit={onSubmit}>
        <button
          className={styles.editPhotoCard}
          type="button"
          disabled={isPhotoReading}
          onClick={() => photoInputRef.current?.click()}
          aria-label={t("changePhoto")}
        >
          <span className={styles.editPhotoPreview}>
            <Image
              src={profilePhoto}
              alt=""
              fill
              sizes="58px"
              unoptimized={profilePhoto.startsWith("data:")}
            />
          </span>
          <span className={styles.editPhotoCopy}>
            <strong>{t("photoLabel")}</strong>
            <span>{t("changePhoto")}</span>
          </span>
          <span className={styles.editPhotoIcon} aria-hidden="true">
            <Pencil />
          </span>
        </button>
        <input
          ref={photoInputRef}
          className={styles.hiddenFileInput}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={onPhotoFileChange}
          aria-hidden="true"
          tabIndex={-1}
        />
        {photoError && (
          <p className={styles.photoError} role="alert">
            {photoError}
          </p>
        )}
        {isPhotoReading && (
          <p className={styles.photoProcessing} role="status">
            {t("photoProcessing")}
          </p>
        )}

        <label className={styles.profileField}>
          <span>{t("fullNameLabel")}</span>
          <input
            type="text"
            name="fullName"
            autoComplete="name"
            maxLength={80}
            required
            value={profile.fullName}
            onChange={(event) =>
              onProfileChange("fullName", event.currentTarget.value)
            }
          />
        </label>
        <label className={styles.profileField}>
          <span>{t("usernameLabel")}</span>
          <input
            type="text"
            name="username"
            autoComplete="username"
            maxLength={32}
            required
            value={profile.username}
            onChange={(event) =>
              onProfileChange("username", event.currentTarget.value)
            }
          />
        </label>
        <label className={styles.profileField}>
          <span>{t("studyProgramLabel")}</span>
          <input
            type="text"
            name="studyProgram"
            maxLength={80}
            required
            value={profile.studyProgram}
            onChange={(event) =>
              onProfileChange("studyProgram", event.currentTarget.value)
            }
          />
        </label>
        <label className={styles.profileField}>
          <span>{t("bioLabel")}</span>
          <textarea
            name="bio"
            rows={3}
            maxLength={280}
            value={profile.bio}
            onChange={(event) =>
              onProfileChange("bio", event.currentTarget.value)
            }
          />
        </label>

        <p className={styles.demoModeNotice}>{t("demoOnlyNotice")}</p>

        <div className={styles.editProfileSaveBar}>
          <button
            className={styles.editProfileSaveButton}
            type="submit"
            disabled={isPhotoReading}
          >
            <Check aria-hidden="true" />
            {t("saveChanges")}
          </button>
        </div>
      </form>
    </section>
  );
}

function SettingsView({
  profile,
  profilePhoto,
  notificationsEnabled,
  onEditProfile,
  onToggleNotifications,
  onPrivacyClick,
  onHelpClick,
  onLogoutClick,
}: {
  profile: ProfileData;
  profilePhoto: string;
  notificationsEnabled: boolean;
  onEditProfile: () => void;
  onToggleNotifications: () => void;
  onPrivacyClick: () => void;
  onHelpClick: () => void;
  onLogoutClick: () => void;
}) {
  const t = useTranslations("profile");

  return (
    <section className={styles.settingsView} aria-labelledby="settings-title">
      <div className={styles.settingsIntro}>
        <span className={styles.eyebrow}>{t("settingsEyebrow")}</span>
        <h1 id="settings-title">{t("settingsTitle")}</h1>
        <p>{t("settingsDescription")}</p>
      </div>

      <button
        className={styles.settingsProfileCard}
        type="button"
        onClick={onEditProfile}
      >
        <span className={styles.settingsAvatar}>
          <Image
            src={profilePhoto}
            alt=""
            fill
            sizes="52px"
            unoptimized={profilePhoto.startsWith("data:")}
          />
        </span>
        <span className={styles.settingsProfileCopy}>
          <strong>{profile.fullName}</strong>
          <span>
            {profile.username} <span aria-hidden="true">·</span>{" "}
            {profile.studyProgram}
          </span>
        </span>
        <ArrowRight aria-hidden="true" />
      </button>

      <section
        className={styles.settingsSection}
        aria-labelledby="settings-group-title"
      >
        <h2 className={styles.eyebrow} id="settings-group-title">
          {t("settingsGroupTitle")}
        </h2>
        <div className={styles.settingsList}>
          <button
            className={styles.settingsRow}
            type="button"
            onClick={onEditProfile}
          >
            <span className={styles.settingsIcon}>
              <UserRound aria-hidden="true" />
            </span>
            <span className={styles.settingsRowCopy}>
              <strong>{t("editAction")}</strong>
              <span>{t("settingsEditDescription")}</span>
            </span>
            <ArrowRight aria-hidden="true" />
          </button>
          <button
            className={styles.settingsRow}
            type="button"
            onClick={onPrivacyClick}
          >
            <span className={styles.settingsIcon}>
              <Shield aria-hidden="true" />
            </span>
            <span className={styles.settingsRowCopy}>
              <strong>{t("privacyTitle")}</strong>
              <span>{t("privacyDescription")}</span>
            </span>
            <ArrowRight aria-hidden="true" />
          </button>
          <div className={styles.settingsRow}>
            <span className={styles.settingsIcon}>
              <Bell aria-hidden="true" />
            </span>
            <span className={styles.settingsRowCopy}>
              <strong>{t("notificationsTitle")}</strong>
              <span>{t("notificationsDescription")}</span>
            </span>
            <button
              className={styles.settingsSwitch}
              type="button"
              role="switch"
              aria-label={t("notificationsTitle")}
              aria-checked={notificationsEnabled}
              onClick={onToggleNotifications}
            >
              <span />
            </button>
          </div>
          <button
            className={styles.settingsRow}
            type="button"
            onClick={onHelpClick}
          >
            <span className={styles.settingsIcon}>
              <CircleHelp aria-hidden="true" />
            </span>
            <span className={styles.settingsRowCopy}>
              <strong>{t("helpTitle")}</strong>
              <span>{t("helpDescription")}</span>
            </span>
            <ArrowRight aria-hidden="true" />
          </button>
        </div>
      </section>

      <p className={styles.settingsDemoNotice}>{t("settingsDemoNotice")}</p>
      <div className={styles.settingsLogoutBar}>
        <button
          className={styles.settingsLogoutButton}
          type="button"
          onClick={onLogoutClick}
        >
          <LogOut aria-hidden="true" />
          {t("logoutButton")}
        </button>
      </div>
    </section>
  );
}

export default function Home() {
  const t = useTranslations("navigation");
  const profileT = useTranslations("profile");
  const [activeView, setActiveView] = useState<
    "home" | "profile" | "edit-profile" | "settings"
  >("home");
  const [profileEditReturnView, setProfileEditReturnView] = useState<
    "profile" | "settings"
  >("profile");
  const [selectedGoal, setSelectedGoal] = useState<string | null>(null);
  const [profile, setProfile] = useState<ProfileData>(demoProfile);
  const [profileDraft, setProfileDraft] = useState<ProfileData>(demoProfile);
  const [profilePhoto, setProfilePhoto] = useState(
    "/image/demo/profile-nara.jpg",
  );
  const [draftProfilePhoto, setDraftProfilePhoto] = useState(
    "/image/demo/profile-nara.jpg",
  );
  const [isPhotoActionsOpen, setIsPhotoActionsOpen] = useState(false);
  const [settingsNotice, setSettingsNotice] = useState<SettingsNotice | null>(
    null,
  );
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [isPhotoReading, setIsPhotoReading] = useState(false);
  const [showDemoSavedNotice, setShowDemoSavedNotice] = useState(false);
  const photoActionsDialogRef = useRef<HTMLDialogElement>(null);
  const settingsNoticeDialogRef = useRef<HTMLDialogElement>(null);
  const photoReaderRef = useRef<FileReader | null>(null);

  useEffect(() => {
    const dialog = photoActionsDialogRef.current;
    if (isPhotoActionsOpen && dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };
  }, [isPhotoActionsOpen]);

  useEffect(() => {
    const dialog = settingsNoticeDialogRef.current;
    if (settingsNotice && dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };
  }, [settingsNotice]);

  useEffect(
    () => () => {
      if (photoReaderRef.current?.readyState === FileReader.LOADING) {
        photoReaderRef.current.abort();
      }
    },
    [],
  );

  function beginProfileEdit(returnView: "profile" | "settings" = "profile") {
    setProfileEditReturnView(returnView);
    setProfileDraft({ ...profile });
    setDraftProfilePhoto(profilePhoto);
    setPhotoError(null);
    setShowDemoSavedNotice(false);
    setActiveView("edit-profile");
    photoActionsDialogRef.current?.close();
  }

  function cancelProfileEdit() {
    if (photoReaderRef.current?.readyState === FileReader.LOADING) {
      photoReaderRef.current.abort();
    }
    setIsPhotoReading(false);
    setPhotoError(null);
    setProfileDraft({ ...profile });
    setDraftProfilePhoto(profilePhoto);
    setActiveView(profileEditReturnView);
  }

  function handleProfileChange(field: EditableProfileField, value: string) {
    setProfileDraft((current) => ({ ...current, [field]: value }));
  }

  function handlePhotoFileChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";

    if (!file) {
      return;
    }

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setPhotoError(profileT("imageTypeError"));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setPhotoError(profileT("imageSizeError"));
      return;
    }

    setPhotoError(null);
    setIsPhotoReading(true);

    const reader = new FileReader();
    photoReaderRef.current = reader;
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setDraftProfilePhoto(reader.result);
      } else {
        setPhotoError(profileT("imageReadError"));
      }
      setIsPhotoReading(false);
      if (photoReaderRef.current === reader) {
        photoReaderRef.current = null;
      }
    };
    reader.onerror = () => {
      setPhotoError(profileT("imageReadError"));
      setIsPhotoReading(false);
      if (photoReaderRef.current === reader) {
        photoReaderRef.current = null;
      }
    };
    reader.onabort = () => {
      setIsPhotoReading(false);
      if (photoReaderRef.current === reader) {
        photoReaderRef.current = null;
      }
    };
    reader.readAsDataURL(file);
  }

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfile({
      ...profileDraft,
      fullName: profileDraft.fullName.trim(),
      username: profileDraft.username.trim(),
      studyProgram: profileDraft.studyProgram.trim(),
      bio: profileDraft.bio.trim(),
    });
    setProfilePhoto(draftProfilePhoto);
    setShowDemoSavedNotice(true);
    setActiveView(profileEditReturnView);
  }

  function openSettings() {
    setActiveView("settings");
    photoActionsDialogRef.current?.close();
  }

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
            className={`${styles.railButton} ${activeView !== "home" ? styles.railActive : ""}`}
            type="button"
            onClick={() => setActiveView("profile")}
            aria-pressed={activeView !== "home"}
          >
            <UserRound aria-hidden="true" />
            <span>{t("profile")}</span>
          </button>
        </nav>
      </aside>

      <div className={styles.phoneCanvas}>
        <header
          className={`${styles.topBar} ${activeView === "profile" ? styles.profileTopBar : ""} ${activeView === "edit-profile" || activeView === "settings" ? styles.editTopBar : ""}`}
        >
          {activeView === "edit-profile" || activeView === "settings" ? (
            <>
              <button
                className={styles.backButton}
                type="button"
                onClick={
                  activeView === "settings"
                    ? () => setActiveView("profile")
                    : cancelProfileEdit
                }
                aria-label={profileT("backToProfile")}
              >
                <ArrowLeft aria-hidden="true" />
              </button>
              <div className={styles.editHeaderCopy}>
                <span>
                  {activeView === "settings"
                    ? profileT("settingsTitle")
                    : profileT("editTitle")}
                </span>
                <span>{profileT("editEyebrow")}</span>
              </div>
              <div className={styles.topActions}>
                <LocaleSwitch />
              </div>
            </>
          ) : (
            <>
              <Brand
                tagline={
                  activeView === "profile"
                    ? profileT("profileLabel")
                    : undefined
                }
              />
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
                      name={profile.fullName}
                      small
                      imageUrl={profilePhoto}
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
            </>
          )}
        </header>

        <div className={styles.content}>
          {activeView === "home" ? (
            <HomeView />
          ) : activeView === "profile" ? (
            <ProfileView
              profile={profile}
              profilePhoto={profilePhoto}
              showDemoSavedNotice={showDemoSavedNotice}
              onPhotoClick={() => setIsPhotoActionsOpen(true)}
              selectedGoal={selectedGoal}
              onSelectGoal={(goalId) =>
                setSelectedGoal(selectedGoal === goalId ? null : goalId)
              }
            />
          ) : activeView === "settings" ? (
            <SettingsView
              profile={profile}
              profilePhoto={profilePhoto}
              notificationsEnabled={notificationsEnabled}
              onEditProfile={() => beginProfileEdit("settings")}
              onToggleNotifications={() =>
                setNotificationsEnabled((enabled) => !enabled)
              }
              onPrivacyClick={() => setSettingsNotice("privacy")}
              onHelpClick={() => setSettingsNotice("help")}
              onLogoutClick={() => setSettingsNotice("logout")}
            />
          ) : (
            <EditProfileView
              profile={profileDraft}
              profilePhoto={draftProfilePhoto}
              photoError={photoError}
              isPhotoReading={isPhotoReading}
              onProfileChange={handleProfileChange}
              onPhotoFileChange={handlePhotoFileChange}
              onSubmit={saveProfile}
            />
          )}
        </div>

        {activeView !== "edit-profile" && activeView !== "settings" && (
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
              className={activeView !== "home" ? styles.navSelected : ""}
              type="button"
              onClick={() => setActiveView("profile")}
              aria-pressed={activeView !== "home"}
            >
              <UserRound aria-hidden="true" />
              <span>{t("profile")}</span>
            </button>
          </nav>
        )}
        <div className={styles.homeIndicator} aria-hidden="true">
          <span />
        </div>

        {isPhotoActionsOpen && (
          <dialog
            ref={photoActionsDialogRef}
            className={styles.profileActionDialog}
            onClose={() => setIsPhotoActionsOpen(false)}
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                event.currentTarget.close();
              }
            }}
          >
            <div className={styles.profileActionHeader}>
              <div>
                <h2>{profileT("photoMenuTitle")}</h2>
                <p>{profileT("photoMenuDescription")}</p>
              </div>
              <button
                className={styles.profileActionClose}
                type="button"
                onClick={() => photoActionsDialogRef.current?.close()}
                aria-label={profileT("closePhotoMenu")}
              >
                <X aria-hidden="true" />
              </button>
            </div>
            <button
              className={styles.profileActionButton}
              type="button"
              onClick={() => beginProfileEdit("profile")}
            >
              <span className={styles.profileActionIcon}>
                <Pencil aria-hidden="true" />
              </span>
              <span className={styles.profileActionCopy}>
                <strong>{profileT("editAction")}</strong>
                <span>{profileT("editActionDescription")}</span>
              </span>
              <ArrowRight aria-hidden="true" />
            </button>
            <button
              className={styles.profileActionButton}
              type="button"
              onClick={openSettings}
            >
              <span className={styles.profileActionIcon}>
                <Settings aria-hidden="true" />
              </span>
              <span className={styles.profileActionCopy}>
                <strong>{profileT("settingsMenuAction")}</strong>
                <span>{profileT("settingsMenuDescription")}</span>
              </span>
              <ArrowRight aria-hidden="true" />
            </button>
          </dialog>
        )}

        {settingsNotice && (
          <dialog
            ref={settingsNoticeDialogRef}
            className={styles.profileActionDialog}
            onClose={() => setSettingsNotice(null)}
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                event.currentTarget.close();
              }
            }}
          >
            <div className={styles.profileActionHeader}>
              <div>
                <h2>
                  {profileT(settingsNoticeMessages[settingsNotice].title)}
                </h2>
                <p>
                  {profileT(settingsNoticeMessages[settingsNotice].message)}
                </p>
              </div>
              <button
                className={styles.profileActionClose}
                type="button"
                onClick={() => settingsNoticeDialogRef.current?.close()}
                aria-label={profileT("closeNotice")}
              >
                <X aria-hidden="true" />
              </button>
            </div>
            <button
              className={styles.profileActionConfirm}
              type="button"
              onClick={() => settingsNoticeDialogRef.current?.close()}
            >
              {profileT("noticeClose")}
            </button>
          </dialog>
        )}
      </div>
    </main>
  );
}
