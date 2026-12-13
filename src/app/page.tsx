"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import {
  demoCommunityPosts,
  demoStudents,
  type DemoCommunityPost,
  type DemoStudent,
} from "@/data/demo-community";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  CalendarDays,
  Check,
  CircleHelp,
  House,
  LogOut,
  MessageCircle,
  Globe2,
  ImagePlus,
  MapPin,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Send,
  Settings,
  Shield,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useInterfaceLocale } from "@/components/locale-provider";
import { GoalFeed } from "@/components/goals/goal-feed";
import {
  ApiRequestError,
  getMyProfile,
  saveMyProfile,
} from "@/lib/api/client";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type { Goal } from "@/schemas/goal";
import type { Profile, ProfileInput } from "@/schemas/profile";
import styles from "./page.module.css";

type CommunityMember = DemoStudent;

type ChatMessage = {
  id: string;
  sender: "me" | "them";
  text: string;
  time: string;
  read?: boolean;
};

type LocalPost = {
  id: string;
  authorName: string;
  authorPhoto: string;
  content: string;
  photo: string | null;
  location: string | null;
};

type PostDraft = Pick<LocalPost, "content" | "photo" | "location">;

type EditableProfileField = "fullName" | "bio";
type SettingsNotice = "privacy" | "help";

function profileToInput(
  profile: Profile,
  interfaceLanguage = profile.interfaceLanguage,
): ProfileInput | null {
  const otherLanguages: ProfileInput["otherLanguages"] = [];
  for (const language of profile.otherLanguages) {
    if (!language.proficiencyLevel) return null;
    otherLanguages.push({
      languageCode: language.languageCode,
      proficiencyLevel: language.proficiencyLevel,
    });
  }

  return {
    fullName: profile.fullName,
    universityId: profile.university.id,
    countryCode: profile.countryCode,
    bio: profile.bio,
    interfaceLanguage,
    primaryLanguage: profile.primaryLanguage,
    otherLanguages,
    interestTagIds: profile.interests.map((interest) => interest.id),
  };
}

const settingsNoticeMessages = {
  privacy: {
    title: "privacyNoticeTitle",
    message: "privacyNoticeMessage",
  },
  help: {
    title: "helpNoticeTitle",
    message: "helpNoticeMessage",
  },
} as const;

const profileInterestGroups = [
  {
    id: "creative",
    label: "interestCategoryCreative",
    interests: ["Desain", "Fotografi", "Ilustrasi", "Zine", "Ekraf", "Film", "Musik"],
  },
  {
    id: "language-culture",
    label: "interestCategoryLanguageCulture",
    interests: ["Bahasa", "Budaya", "Travel", "Sejarah"],
  },
  {
    id: "learning",
    label: "interestCategoryLearning",
    interests: ["Buku", "Menulis", "Teknologi", "Sains", "Bisnis"],
  },
  {
    id: "lifestyle",
    label: "interestCategoryLifestyle",
    interests: ["Olahraga", "Kuliner", "Kopi", "Volunteer", "Gaming"],
  },
] as const;
const demoCommunity = demoStudents;

const demoChatMessages: ChatMessage[] = [
  {
    id: "dimas-1",
    sender: "them",
    text: "Nara, kamu jadi ke Pasar Kreatif hari ini?",
    time: "13.20",
  },
  {
    id: "dimas-2",
    sender: "me",
    text: "Jadi! Aku lagi siapin zine buat booth di plaza.",
    time: "13.21",
  },
  {
    id: "dimas-3",
    sender: "them",
    text: "Sip, aku mampir habis kelas. Booth-nya di sebelah mana?",
    time: "13.23",
  },
  {
    id: "dimas-4",
    sender: "me",
    text: "Dekat pintu masuk plaza. Nanti aku tunggu, ya!",
    time: "13.24",
    read: true,
  },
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
  imageUrl?: string | null;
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
                imageUrl={goal.author.avatarUrl}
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

function LocaleSwitch({
  onChange,
  pending,
  error,
}: {
  onChange: (locale: "id" | "en") => void;
  pending: boolean;
  error: boolean;
}) {
  const t = useTranslations("navigation");
  const profileT = useTranslations("profile");
  const { locale } = useInterfaceLocale();

  return (
    <div>
      <div className={styles.localeSwitch} role="group" aria-label={t("language")}>
      {(["id", "en"] as const).map((option) => (
        <button
          key={option}
          type="button"
          className={locale === option ? styles.localeSelected : ""}
          aria-pressed={locale === option}
          onClick={() => onChange(option)}
          disabled={pending || locale === option}
        >
          {option.toUpperCase()}
        </button>
      ))}
      </div>
      {error && (
        <span className={styles.languageSaveError} role="alert">
          {profileT("languageSaveError")}
        </span>
      )}
    </div>
  );
}

type CommunityActivityType = DemoCommunityPost["activityType"] | "community";

const activityTypeLabels = {
  creative: "activityCreative",
  market: "activityMarket",
  outdoor: "activityOutdoor",
  language: "activityLanguage",
  community: "activityCommunity",
} as const satisfies Record<
  CommunityActivityType,
  | "activityCreative"
  | "activityMarket"
  | "activityOutdoor"
  | "activityLanguage"
  | "activityCommunity"
>;

function CommunityActivityCard({
  activityAt,
  activityType,
  authorContext,
  authorImageUrl,
  authorName,
  authorPhotoPosition,
  content,
  imageUrl,
  location,
  onSelectAuthor,
  title,
}: {
  activityAt: string | null;
  activityType: CommunityActivityType;
  authorContext: string;
  authorImageUrl?: string;
  authorName: string;
  authorPhotoPosition?: string;
  content: string;
  imageUrl: string;
  location: string | null;
  onSelectAuthor?: () => void;
  title: string;
}) {
  const postT = useTranslations("post");
  const homeT = useTranslations("home");
  const { locale } = useInterfaceLocale();
  const formattedActivityAt = activityAt
    ? new Intl.DateTimeFormat(locale, {
        timeZone: "Asia/Jakarta",
        weekday: "short",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(activityAt))
    : null;
  const authorContent = (
    <>
      <Avatar
        name={authorName}
        small
        photoPosition={authorPhotoPosition}
        imageUrl={authorImageUrl}
      />
      <span>
        <strong>{authorName}</strong>
        <span>{authorContext}</span>
      </span>
    </>
  );

  return (
    <article className={styles.communityPostCard}>
      <Image
        className={styles.communityPostCover}
        src={imageUrl}
        alt=""
        fill
        sizes="(max-width: 700px) 74vw, 286px"
        unoptimized
      />
      <span className={styles.communityPostShade} aria-hidden="true" />
      <div className={styles.communityPostCardContent}>
        <header className={styles.communityPostHeader}>
          {onSelectAuthor ? (
            <button
              className={styles.communityPostAuthor}
              type="button"
              onClick={onSelectAuthor}
              aria-label={homeT("openStudentProfile", { name: authorName })}
            >
              {authorContent}
            </button>
          ) : (
            <div className={styles.communityPostAuthor}>{authorContent}</div>
          )}
          <span className={styles.communityPostType}>
            {postT(activityTypeLabels[activityType])}
          </span>
        </header>
        <div className={styles.communityPostCopy}>
          <span>{postT("campusInvite")}</span>
          <h3>{title}</h3>
          <p>{content}</p>
        </div>
        <div className={styles.communityPostDetails}>
          {formattedActivityAt && activityAt && (
            <span>
              <CalendarDays aria-hidden="true" />
              <time dateTime={activityAt}>{formattedActivityAt}</time>
            </span>
          )}
          {location && (
            <span>
              <MapPin aria-hidden="true" />
              {location}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

function CommunityPostCard({
  post,
  onSelectStudent,
}: {
  post: DemoCommunityPost;
  onSelectStudent: (member: CommunityMember) => void;
}) {
  const author = demoCommunity.find((member) => member.id === post.authorId);

  if (!author) {
    throw new Error(`Demo post author not found for ${post.id}`);
  }

  return (
    <CommunityActivityCard
      activityAt={post.activityAt}
      activityType={post.activityType}
      authorContext={`${author.username} · ${author.studyProgram}`}
      authorName={author.fullName}
      authorPhotoPosition={author.photoPosition}
      content={post.content}
      imageUrl={post.imageUrl}
      location={post.location}
      onSelectAuthor={() => onSelectStudent(author)}
      title={post.title}
    />
  );
}

function HomeView({
  profile,
  onGoalsChange,
  onSelectStudent,
  localPost,
}: {
  profile: Profile;
  onGoalsChange: (goals: Goal[]) => void;
  onSelectStudent: (member: CommunityMember) => void;
  localPost: LocalPost | null;
}) {
  const t = useTranslations("home");
  const postT = useTranslations("post");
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
            <button
              className={`${styles.communityMember} ${styles.communityMemberButton}`}
              key={member.id}
              type="button"
              onClick={() => onSelectStudent(member)}
              aria-label={t("openStudentProfile", { name: member.name })}
            >
              <span className={styles.communityPhotoWrap}>
                <Avatar
                  name={member.name}
                  small
                  photoPosition={member.photoPosition}
                />
                <span className={styles.onlineDot} aria-hidden="true" />
              </span>
              <span className={styles.communityName}>{member.name}</span>
            </button>
          ))}
        </div>
        <p className={styles.communityFeedNotice}>
          {t("demoCommunityNotice")}
        </p>
      </section>

      <GoalFeed
        primaryLanguage={profile.primaryLanguage}
        onGoalsChange={onGoalsChange}
      />
      <section className={styles.communityFeed}>
        <div className={styles.sectionHeading}>
          <h2>{postT("activityFeedTitle")}</h2>
          <span className={`${styles.counter} ${styles.communityFeedSwipeHint}`}>
            <ArrowRight aria-hidden="true" />
            {postT("swipeHint")}
          </span>
        </div>
        <p className={styles.communityFeedNotice}>
          {postT("communityFeedNotice")}
        </p>
        <div
          className={styles.communityFeedTrack}
          role="list"
          aria-label={postT("scrollableActivityFeed")}
          tabIndex={0}
        >
          {localPost && (
            <div
              className={styles.communityFeedSlide}
              key={localPost.id}
              role="listitem"
            >
              <CommunityActivityCard
                activityAt={null}
                activityType="community"
                authorContext={postT("campusCommunity")}
                authorImageUrl={localPost.authorPhoto}
                authorName={localPost.authorName}
                content={localPost.content}
                imageUrl={
                  localPost.photo ?? "/image/demo/campus-friends.jpg"
                }
                location={localPost.location}
                title={postT("yourPostTitle")}
              />
            </div>
          )}
          {demoCommunityPosts.map((post) => (
            <div
              className={styles.communityFeedSlide}
              key={post.id}
              role="listitem"
            >
              <CommunityPostCard
                post={post}
                onSelectStudent={onSelectStudent}
              />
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

function StudentProfileView({
  member,
  posts,
  onChat,
}: {
  member: CommunityMember;
  posts: DemoCommunityPost[];
  onChat: () => void;
}) {
  const t = useTranslations("profile");
  const displayedName = member.fullName ?? member.name;

  return (
    <section className={styles.profileView}>
      <section className={styles.profileHero}>
        <span
          className={styles.studentProfilePhoto}
          role="img"
          aria-label={displayedName}
          style={{
            backgroundImage: "url('/image/demo/campus-friends.jpg')",
            backgroundPosition: member.photoPosition,
          }}
        />
        <span className={styles.profileStatus}>{t("studentBadge")}</span>
        <h1>{displayedName}</h1>
        {member.university && <p>{member.university}</p>}
        <button
          className={styles.studentProfileChatButton}
          type="button"
          onClick={onChat}
        >
          <MessageCircle aria-hidden="true" />
          {t("chatWithStudent")}
        </button>
      </section>
      <section className={styles.profileCard}>
        <h2 className={styles.eyebrow}>
          {t("aboutTitle", { name: member.name })}
        </h2>
        <p className={styles.communityProfileIdentity}>
          {member.username} <span aria-hidden="true">·</span>{" "}
          {member.studyProgram}
        </p>
        <p className={styles.bio}>{member.bio}</p>
        <div className={styles.profileDetails}>
          <div>
            <span>{t("universityLabel")}</span>
            <strong>{member.university}</strong>
          </div>
          <div>
            <span>{t("countryLabel")}</span>
            <strong>{member.country}</strong>
          </div>
          <div>
            <span>{t("languagesLabel")}</span>
            <strong>
              {[member.primaryLanguage, ...member.otherLanguages].join(", ")}
            </strong>
          </div>
        </div>
        <div className={styles.interestSection}>
          <span className={styles.eyebrow}>{t("interestsLabel")}</span>
          <div className={styles.tagRow}>
            {member.interests.map((interest) => (
              <span className={styles.tag} key={interest}>
                {interest}
              </span>
            ))}
          </div>
        </div>
        <p className={styles.studentProfileNotice}>
          {t("studentProfileDemoNotice")}
        </p>
        {posts.length > 0 && (
          <div className={styles.studentProfileActivity}>
            <span className={styles.eyebrow}>{t("activityTitle")}</span>
            {posts.map((post) => (
              <strong key={post.id}>{post.content}</strong>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}

function ChatListView({
  members,
  conversations,
  onSelectMember,
}: {
  members: CommunityMember[];
  conversations: Record<string, ChatMessage[]>;
  onSelectMember: (member: CommunityMember) => void;
}) {
  const t = useTranslations("chat");
  const { locale } = useInterfaceLocale();
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLocaleLowerCase(locale);
  const filteredMembers = members.filter((member) =>
    [member.name, member.fullName, member.university]
      .filter((value): value is string => typeof value === "string")
      .some((value) => value.toLocaleLowerCase(locale).includes(normalizedQuery)),
  );

  return (
    <section className={styles.chatListView} aria-labelledby="chat-title">
      <div className={styles.chatIntro}>
        <span className={styles.eyebrow}>{t("eyebrow")}</span>
        <h1 id="chat-title">{t("title")}</h1>
      </div>
      <label className={styles.chatSearch}>
        <Search aria-hidden="true" />
        <span className={styles.visuallyHidden}>{t("searchLabel")}</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
          placeholder={t("searchPlaceholder")}
        />
      </label>
      <p className={styles.chatDemoNotice}>{t("demoNotice")}</p>
      <div className={styles.chatContactList}>
        {filteredMembers.length ? (
          filteredMembers.map((member) => {
            const messages = conversations[member.id] ?? [];
            const lastMessage = messages[messages.length - 1];

            return (
              <button
                className={styles.chatContact}
                key={member.id}
                type="button"
                onClick={() => onSelectMember(member)}
              >
                <span
                  className={styles.chatContactAvatar}
                  role="img"
                  aria-label={member.name}
                  style={{
                    backgroundImage: "url('/image/demo/campus-friends.jpg')",
                    backgroundPosition: member.photoPosition,
                  }}
                />
                <span className={styles.chatContactCopy}>
                  <strong>{member.fullName ?? member.name}</strong>
                  <span>{lastMessage?.text ?? t("startConversation")}</span>
                </span>
                <span className={styles.chatContactMeta}>
                  {lastMessage?.time ?? t("onlineNow")}
                  {lastMessage?.sender === "me" && lastMessage.read && (
                    <span>{t("read")}</span>
                  )}
                </span>
              </button>
            );
          })
        ) : (
          <p className={styles.chatEmptyState}>{t("noResults")}</p>
        )}
      </div>
    </section>
  );
}

function SearchStudentsView({
  members,
  onSelectMember,
}: {
  members: CommunityMember[];
  onSelectMember: (member: CommunityMember) => void;
}) {
  const t = useTranslations("search");
  const { locale } = useInterfaceLocale();
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLocaleLowerCase(locale);
  const filteredMembers = members.filter((member) =>
    [
      member.name,
      member.fullName,
      member.username,
      member.studyProgram,
      member.university,
      member.country,
      member.primaryLanguage,
      ...member.otherLanguages,
      ...member.interests,
    ].some((value) => value.toLocaleLowerCase(locale).includes(normalizedQuery)),
  );

  return (
    <section
      className={styles.chatListView}
      aria-labelledby="student-search-title"
    >
      <div className={styles.chatIntro}>
        <span className={styles.eyebrow}>{t("eyebrow")}</span>
        <h1 id="student-search-title">{t("title")}</h1>
      </div>
      <label className={styles.chatSearch}>
        <Search aria-hidden="true" />
        <span className={styles.visuallyHidden}>{t("searchLabel")}</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
          placeholder={t("searchPlaceholder")}
        />
      </label>
      <p className={styles.chatDemoNotice}>{t("demoNotice")}</p>
      <p className={styles.searchResultCount}>
        {t("resultsCount", { count: filteredMembers.length })}
      </p>
      <div className={styles.chatContactList}>
        {filteredMembers.length ? (
          filteredMembers.map((member) => (
            <button
              className={`${styles.chatContact} ${styles.searchStudent}`}
              key={member.id}
              type="button"
              onClick={() => onSelectMember(member)}
              aria-label={t("openProfile", { name: member.name })}
            >
              <span
                className={styles.chatContactAvatar}
                role="img"
                aria-label={member.name}
                style={{
                  backgroundImage: "url('/image/demo/campus-friends.jpg')",
                  backgroundPosition: member.photoPosition,
                }}
              />
              <span className={styles.chatContactCopy}>
                <strong>{member.fullName}</strong>
                <span>
                  {member.username} <span aria-hidden="true">·</span>{" "}
                  {member.studyProgram}
                </span>
                <span>{member.university}</span>
              </span>
              <ArrowRight
                className={styles.searchResultArrow}
                aria-hidden="true"
              />
            </button>
          ))
        ) : (
          <p className={styles.chatEmptyState}>{t("noResults")}</p>
        )}
      </div>
    </section>
  );
}

function ChatRoomView({
  member,
  messages,
  draft,
  onDraftChange,
  onSubmit,
}: {
  member: CommunityMember;
  messages: ChatMessage[];
  draft: string;
  onDraftChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const t = useTranslations("chat");

  return (
    <section className={styles.chatRoomView} aria-label={t("conversation")}>
      <p className={styles.chatDemoNotice}>{t("demoNotice")}</p>
      <div className={styles.chatMessages} aria-live="polite">
        <span className={styles.chatDateDivider}>{t("today")}</span>
        {messages.length ? (
          messages.map((message) => (
            <article
              className={`${styles.chatMessage} ${message.sender === "me" ? styles.chatMessageMine : ""}`}
              key={message.id}
            >
              {message.sender === "them" && (
                <span
                  className={styles.chatMessageAvatar}
                  aria-hidden="true"
                  style={{
                    backgroundImage: "url('/image/demo/campus-friends.jpg')",
                    backgroundPosition: member.photoPosition,
                  }}
                />
              )}
              <div className={styles.chatBubbleGroup}>
                <p className={styles.chatBubble}>{message.text}</p>
                <span className={styles.chatMessageMeta}>
                  {message.time}
                  {message.read && ` · ${t("read")}`}
                </span>
              </div>
            </article>
          ))
        ) : (
          <p className={styles.chatEmptyState}>{t("emptyConversation")}</p>
        )}
      </div>
      <form className={styles.chatComposer} onSubmit={onSubmit}>
        <input
          value={draft}
          onChange={(event) => onDraftChange(event.currentTarget.value)}
          placeholder={t("messagePlaceholder")}
          aria-label={t("messageLabel")}
        />
        <button
          type="submit"
          disabled={!draft.trim()}
          aria-label={t("sendMessage")}
        >
          <Send aria-hidden="true" />
        </button>
      </form>
    </section>
  );
}

function CreatePostView({
  profile,
  profilePhoto,
  onPublish,
}: {
  profile: Profile;
  profilePhoto: string;
  onPublish: (post: PostDraft) => void;
}) {
  const t = useTranslations("post");
  const [content, setContent] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [location, setLocation] = useState("");
  const [showLocationField, setShowLocationField] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [isReadingPhoto, setIsReadingPhoto] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const readerRef = useRef<FileReader | null>(null);

  useEffect(
    () => () => {
      if (readerRef.current?.readyState === FileReader.LOADING) {
        readerRef.current.abort();
      }
    },
    [],
  );

  function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";

    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setPhotoError(t("photoTypeError"));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError(t("photoSizeError"));
      return;
    }

    setPhotoError(null);
    setIsReadingPhoto(true);
    const reader = new FileReader();
    readerRef.current = reader;
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhoto(reader.result);
      } else {
        setPhotoError(t("photoReadError"));
      }
      setIsReadingPhoto(false);
      if (readerRef.current === reader) readerRef.current = null;
    };
    reader.onerror = () => {
      setPhotoError(t("photoReadError"));
      setIsReadingPhoto(false);
      if (readerRef.current === reader) readerRef.current = null;
    };
    reader.readAsDataURL(file);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedContent = content.trim();
    if (!trimmedContent || isReadingPhoto) return;
    onPublish({
      content: trimmedContent,
      photo,
      location: location.trim() || null,
    });
  }

  return (
    <section className={styles.createPostView}>
      <div className={styles.createPostIntro}>
        <span className={styles.eyebrow}>{t("eyebrow")}</span>
        <h1>{t("title")}</h1>
        <p>{t("description")}</p>
      </div>
      <form className={styles.createPostForm} onSubmit={handleSubmit}>
        <div className={styles.createPostCard}>
          <div className={styles.createPostAuthor}>
            <Avatar
              name={profile.fullName}
              small
              imageUrl={profilePhoto || profile.avatarUrl}
            />
            <span>
              <strong>{profile.fullName}</strong>
              <span>{t("campusCommunity")}</span>
            </span>
          </div>
          <label className={styles.visuallyHidden} htmlFor="post-content">
            {t("contentLabel")}
          </label>
          <textarea
            id="post-content"
            maxLength={500}
            placeholder={t("contentPlaceholder")}
            value={content}
            onChange={(event) => setContent(event.currentTarget.value)}
            required
          />
          {photo && (
            <div className={styles.postPhotoPreview}>
              <Image src={photo} alt={t("attachedPhoto")} fill unoptimized />
              <button
                type="button"
                onClick={() => setPhoto(null)}
                aria-label={t("removePhoto")}
              >
                <X aria-hidden="true" />
              </button>
            </div>
          )}
          {showLocationField && (
            <label className={styles.postLocationField}>
              <MapPin aria-hidden="true" />
              <span className={styles.visuallyHidden}>{t("locationLabel")}</span>
              <input
                type="text"
                maxLength={80}
                placeholder={t("locationPlaceholder")}
                value={location}
                onChange={(event) => setLocation(event.currentTarget.value)}
              />
            </label>
          )}
          {photoError && (
            <p className={styles.postPhotoError} role="alert">
              {photoError}
            </p>
          )}
          {isReadingPhoto && (
            <p className={styles.postPhotoError} role="status">
              {t("readingPhoto")}
            </p>
          )}
          <div className={styles.createPostTools}>
            <input
              ref={fileInputRef}
              className={styles.visuallyHidden}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotoChange}
              aria-hidden="true"
              tabIndex={-1}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
            >
              <ImagePlus aria-hidden="true" />
              {t("photoButton")}
            </button>
            <button
              type="button"
              onClick={() => setShowLocationField((visible) => !visible)}
              aria-expanded={showLocationField}
            >
              <MapPin aria-hidden="true" />
              {t("locationButton")}
            </button>
            <span>{content.length}/500</span>
          </div>
        </div>
        <div className={styles.postAudienceCard}>
          <span className={styles.postAudienceIcon}>
            <Globe2 aria-hidden="true" />
          </span>
          <span>
            <strong>{t("audienceTitle")}</strong>
            <span>{t("audienceDescription")}</span>
          </span>
        </div>
        <p className={styles.postDemoNotice}>{t("demoNotice")}</p>
        <div className={styles.postPublishBar}>
          <button
            className={styles.postPublishButton}
            type="submit"
            disabled={!content.trim() || isReadingPhoto}
          >
            <ArrowRight aria-hidden="true" />
            {t("publishButton")}
          </button>
        </div>
      </form>
    </section>
  );
}

function ProfileView({
  profile,
  profilePhoto,
  goals,
  profileSavedNotice,
  showDemoSavedNotice,
  onPhotoClick,
  selectedGoal,
  onSelectGoal,
}: {
  profile: Profile;
  profilePhoto: string;
  goals: Goal[];
  profileSavedNotice: boolean;
  showDemoSavedNotice: boolean;
  onPhotoClick: () => void;
  selectedGoal: string | null;
  onSelectGoal: (goalId: string) => void;
}) {
  const t = useTranslations("profile");
  const { locale } = useInterfaceLocale();
  const ownGoals = goals.filter((goal) => goal.author.id === profile.id);
  const countryName =
    new Intl.DisplayNames([locale], { type: "region" }).of(profile.countryCode) ??
    profile.countryCode;
  const languageNames = new Intl.DisplayNames([locale], { type: "language" });

  return (
    <section className={styles.profileView}>
      {profileSavedNotice && (
        <p className={styles.profileSaveNotice} role="status">
          {t("savedNotice")}
        </p>
      )}
      {showDemoSavedNotice && (
        <p className={styles.profileSaveNotice} role="status">
          {t("demoProfileSaveNotice")}
        </p>
      )}
      <section className={styles.profileHero}>
        <button
          className={styles.profileHeroPhotoButton}
          type="button"
          onClick={onPhotoClick}
          aria-label={t("openPhotoActions")}
        >
          {profilePhoto || profile.avatarUrl ? (
            <Image
              className={styles.profileHeroImage}
              src={profilePhoto || profile.avatarUrl || ""}
              alt=""
              fill
              sizes="(max-width: 700px) calc(100vw - 44px), 780px"
              unoptimized
            />
          ) : (
            <span className={styles.profileHeroInitials} aria-hidden="true">
              {profile.fullName
                .split(" ")
                .slice(0, 2)
                .map((part) => part[0])
                .join("")}
            </span>
          )}
          <span className={styles.profileHeroShade} aria-hidden="true" />
        </button>
        <span className={styles.profileStatus}>{t("studentBadge")}</span>
        <h1>{profile.fullName}</h1>
        <p>
          {profile.university.name} <span aria-hidden="true">·</span>{" "}
          {countryName}
        </p>
      </section>

      <section
        className={styles.profileCard}
        aria-labelledby="profile-about-title"
      >
        <h2 className={styles.eyebrow} id="profile-about-title">
          {t("aboutTitle", { name: profile.fullName.split(" ")[0] })}
        </h2>
        <p className={styles.bio}>{profile.bio || t("bioEmpty")}</p>
        <div className={styles.profileDetails}>
          <div>
            <strong>{profile.university.name}</strong>
            <span>{t("universityLabel")}</span>
          </div>
          <div>
            <strong>{countryName}</strong>
            <span>{t("countryLabel")}</span>
          </div>
          <div>
            <strong>
              {[profile.primaryLanguage, ...profile.otherLanguages.map((item) => item.languageCode)]
                .map((code) => languageNames.of(code) ?? code)
                .join(", ")}
            </strong>
            <span>{t("languagesLabel")}</span>
          </div>
        </div>
        <section className={styles.profileInterests}>
          <div className={styles.profileInterestHeading}>
            <div>
              <h2 className={styles.eyebrow}>{t("interestsLabel")}</h2>
              <p>{t("interestsSummary")}</p>
            </div>
            <span
              className={styles.profileInterestCount}
              aria-label={t("selectedInterestsCount", {
                count: profile.interests.length,
              })}
            >
              {profile.interests.length}
            </span>
          </div>
          {profile.interests.length ? (
            <div className={styles.profileInterestTags}>
              {profile.interests.map((interest) => (
                <span className={styles.profileInterestTag} key={interest.id}>
                  <Sparkles aria-hidden="true" />
                  {interest.name}
                </span>
              ))}
            </div>
          ) : (
            <p className={styles.profileInterestEmpty}>
              {t("noSelectedInterests")}
            </p>
          )}
        </section>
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
  isSaving,
  saveError,
  selectedInterests,
  onProfileChange,
  onInterestsChange,
  onPhotoFileChange,
  onSubmit,
}: {
  profile: Profile;
  profilePhoto: string;
  photoError: string | null;
  isPhotoReading: boolean;
  isSaving: boolean;
  saveError: boolean;
  selectedInterests: string[];
  onProfileChange: (field: EditableProfileField, value: string) => void;
  onInterestsChange: (interests: string[]) => void;
  onPhotoFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const t = useTranslations("profile");
  const photoInputRef = useRef<HTMLInputElement>(null);

  function toggleInterest(interest: string) {
    onInterestsChange(
      selectedInterests.includes(interest)
        ? selectedInterests.filter((selected) => selected !== interest)
        : [...selectedInterests, interest],
    );
  }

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
            {profilePhoto ? (
              <Image
                src={profilePhoto}
                alt=""
                fill
                sizes="58px"
                unoptimized={profilePhoto.startsWith("data:")}
              />
            ) : (
              <span className={styles.profileHeroInitials} aria-hidden="true">
                {profile.fullName
                  .split(" ")
                  .slice(0, 2)
                  .map((part) => part[0])
                  .join("")}
              </span>
            )}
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
          <span>{t("bioLabel")}</span>
          <textarea
            name="bio"
            rows={3}
            maxLength={300}
            value={profile.bio ?? ""}
            onChange={(event) =>
              onProfileChange("bio", event.currentTarget.value)
            }
          />
        </label>

        <fieldset className={styles.interestPicker}>
          <legend>
            <span>{t("interestsLabel")}</span>
            <span className={styles.interestPickerCount}>
              {t("selectedInterestsCount", {
                count: selectedInterests.length,
              })}
            </span>
          </legend>
          <p className={styles.interestPickerDescription}>
            {t("interestPickerDescription")}
          </p>
          <div className={styles.selectedInterestList}>
            {selectedInterests.length ? (
              selectedInterests.map((interest) => (
                <button
                  className={styles.selectedInterestChip}
                  key={interest}
                  type="button"
                  onClick={() => toggleInterest(interest)}
                  aria-label={t("removeInterest", { interest })}
                >
                  {interest}
                  <X aria-hidden="true" />
                </button>
              ))
            ) : (
              <span className={styles.interestSelectionEmpty}>
                {t("noSelectedInterests")}
              </span>
            )}
          </div>
          <div className={styles.interestCategories}>
            {profileInterestGroups.map((group) => (
              <section className={styles.interestCategory} key={group.id}>
                <h3 className={styles.eyebrow}>{t(group.label)}</h3>
                <div className={styles.interestOptionList}>
                  {group.interests.map((interest) => {
                    const isSelected = selectedInterests.includes(interest);

                    return (
                      <button
                        className={`${styles.interestOption} ${isSelected ? styles.interestOptionSelected : ""}`}
                        key={interest}
                        type="button"
                        onClick={() => toggleInterest(interest)}
                        aria-pressed={isSelected}
                      >
                        {isSelected ? (
                          <Check aria-hidden="true" />
                        ) : (
                          <Plus aria-hidden="true" />
                        )}
                        {interest}
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </fieldset>

        <p className={styles.demoModeNotice}>{t("demoOnlyNotice")}</p>

        {saveError && (
          <p className={styles.photoError} role="alert">
            {t("saveError")}
          </p>
        )}

        <div className={styles.editProfileSaveBar}>
          <button
            className={styles.editProfileSaveButton}
            type="submit"
            disabled={isSaving || isPhotoReading}
          >
            <Check aria-hidden="true" />
            {isSaving ? t("savingChanges") : t("saveChanges")}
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
  profileSavedNotice,
  isSigningOut,
  signOutError,
  onEditProfile,
  onToggleNotifications,
  onPrivacyClick,
  onHelpClick,
  onLogoutClick,
}: {
  profile: Profile;
  profilePhoto: string;
  notificationsEnabled: boolean;
  profileSavedNotice: boolean;
  isSigningOut: boolean;
  signOutError: boolean;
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
          <Avatar
            name={profile.fullName}
            imageUrl={profilePhoto || profile.avatarUrl}
            small
          />
        </span>
        <span className={styles.settingsProfileCopy}>
          <strong>{profile.fullName}</strong>
          <span>{profile.university.name}</span>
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

      {profileSavedNotice && (
        <p className={styles.profileSaveNotice} role="status">
          {t("savedNotice")}
        </p>
      )}
      <p className={styles.settingsDemoNotice}>{t("settingsDemoNotice")}</p>
      {signOutError && (
        <p className={styles.photoError} role="alert">
          {t("logoutError")}
        </p>
      )}
      <div className={styles.settingsLogoutBar}>
        <button
          className={styles.settingsLogoutButton}
          type="button"
          onClick={onLogoutClick}
          disabled={isSigningOut}
        >
          <LogOut aria-hidden="true" />
          {isSigningOut ? t("logoutPending") : t("logoutButton")}
        </button>
      </div>
    </section>
  );
}

export default function Home() {
  const t = useTranslations("navigation");
  const profileT = useTranslations("profile");
  const chatT = useTranslations("chat");
  const searchT = useTranslations("search");
  const postT = useTranslations("post");
  const { locale, setLocale } = useInterfaceLocale();
  const prefersReducedMotion = useReducedMotion();
  const router = useRouter();
  const [activeView, setActiveView] = useState<
    | "home"
    | "profile"
    | "edit-profile"
    | "settings"
    | "student-profile"
    | "search"
    | "chats"
    | "chat-room"
    | "create-post"
  >("home");
  const [studentProfileReturnView, setStudentProfileReturnView] = useState<
    "home" | "search" | "chat-room"
  >("home");
  const [profileEditReturnView, setProfileEditReturnView] = useState<
    "profile" | "settings"
  >("profile");
  const [selectedGoal, setSelectedGoal] = useState<string | null>(null);
  const [selectedCommunityMember, setSelectedCommunityMember] =
    useState<CommunityMember | null>(null);
  const [selectedChatMember, setSelectedChatMember] =
    useState<CommunityMember | null>(null);
  const [chatDraft, setChatDraft] = useState("");
  const [chatConversations, setChatConversations] = useState<
    Record<string, ChatMessage[]>
  >({ "student-dimas": demoChatMessages });
  const [localPost, setLocalPost] = useState<LocalPost | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileDraft, setProfileDraft] = useState<Profile | null>(null);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [profilePhoto, setProfilePhoto] = useState("");
  const [draftProfilePhoto, setDraftProfilePhoto] = useState("");
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [isPhotoReading, setIsPhotoReading] = useState(false);
  const [showDemoSavedNotice, setShowDemoSavedNotice] = useState(false);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [profileLoadState, setProfileLoadState] = useState<
    "loading" | "ready" | "error"
  >("loading");
  const [profileRetry, setProfileRetry] = useState(0);
  const [isPhotoActionsOpen, setIsPhotoActionsOpen] = useState(false);
  const [settingsNotice, setSettingsNotice] = useState<SettingsNotice | null>(
    null,
  );
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [profileSavedNotice, setProfileSavedNotice] = useState(false);
  const [profileSaveError, setProfileSaveError] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [languageSaveError, setLanguageSaveError] = useState(false);
  const [isSavingLanguage, setIsSavingLanguage] = useState(false);
  const [signOutError, setSignOutError] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const photoActionsDialogRef = useRef<HTMLDialogElement>(null);
  const settingsNoticeDialogRef = useRef<HTMLDialogElement>(null);
  const photoReaderRef = useRef<FileReader | null>(null);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      setProfileLoadState("loading");
      const supabase = createBrowserSupabaseClient();
      if (!supabase) {
        console.error("Supabase browser client is not configured.");
        if (active) setProfileLoadState("error");
        return;
      }

      let timedOut = false;
      const timeoutId = window.setTimeout(() => {
        if (!active) return;
        timedOut = true;
        console.error("Loading the signed-in profile timed out.");
        setProfileLoadState("error");
      }, 15_000);

      try {
        const { data, error } = await supabase.auth.getUser();
        if (!active || timedOut) return;
        if (error?.name === "AuthSessionMissingError" || (!error && !data.user)) {
          router.replace("/login");
          return;
        }
        if (error) throw error;
        if (!data.user) {
          router.replace("/login");
          return;
        }

        const result = await getMyProfile();
        if (!active || timedOut) return;
        if (!result.profile.onboardingCompletedAt) {
          router.replace("/onboarding");
          return;
        }
        if (!active) return;

        setProfile(result.profile);
        setProfileDraft(result.profile);
        setProfilePhoto(result.profile.avatarUrl ?? "");
        setDraftProfilePhoto(result.profile.avatarUrl ?? "");
        setSelectedInterests(result.profile.interests.map((interest) => interest.name));
        setLocale(result.profile.interfaceLanguage);
        setProfileLoadState("ready");
      } catch (error) {
        if (!active) return;
        if (error instanceof ApiRequestError && error.status === 401) {
          router.replace("/login");
          return;
        }
        if (error instanceof ApiRequestError && error.code === "PROFILE_NOT_FOUND") {
          router.replace("/onboarding");
          return;
        }
        console.error("Could not load the signed-in profile", error);
        setProfileLoadState("error");
      } finally {
        window.clearTimeout(timeoutId);
      }
    }

    void loadProfile();
    return () => {
      active = false;
    };
  }, [profileRetry, router, setLocale]);

  useEffect(
    () => () => {
      if (photoReaderRef.current?.readyState === FileReader.LOADING) {
        photoReaderRef.current.abort();
      }
    },
    [],
  );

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

  if (profileLoadState === "loading") {
    return (
      <main className={styles.appShell} aria-busy="true">
        <div className={`${styles.appCanvas} ${styles.appStateCanvas}`}>
          <div className={styles.loadState} role="status">
            <span className={styles.loadSpinner} aria-hidden="true" />
            <p>{profileT("profileLoading")}</p>
          </div>
        </div>
      </main>
    );
  }

  if (profileLoadState === "error" || !profile) {
    return (
      <main className={styles.appShell}>
        <div className={`${styles.appCanvas} ${styles.appStateCanvas}`}>
          <div className={styles.loadState} role="alert">
            <p>{profileT("profileLoadError")}</p>
            <button
              className={styles.loadRetry}
              type="button"
              onClick={() => {
                setProfileLoadState("loading");
                setProfileRetry((attempt) => attempt + 1);
              }}
            >
              {profileT("retry")}
            </button>
          </div>
        </div>
      </main>
    );
  }

  const signedInProfile = profile;

  function beginProfileEdit(returnView: "profile" | "settings" = "profile") {
    setProfileEditReturnView(returnView);
    setProfileDraft(signedInProfile);
    setDraftProfilePhoto(profilePhoto);
    setSelectedInterests(
      signedInProfile.interests.map((interest) => interest.name),
    );
    setPhotoError(null);
    setShowDemoSavedNotice(false);
    setProfileSaveError(false);
    setProfileSavedNotice(false);
    setActiveView("edit-profile");
    photoActionsDialogRef.current?.close();
  }

  function cancelProfileEdit() {
    if (photoReaderRef.current?.readyState === FileReader.LOADING) {
      photoReaderRef.current.abort();
    }
    setIsPhotoReading(false);
    setPhotoError(null);
    setProfileSaveError(false);
    setProfileDraft(signedInProfile);
    setDraftProfilePhoto(profilePhoto);
    setSelectedInterests(
      signedInProfile.interests.map((interest) => interest.name),
    );
    setActiveView(profileEditReturnView);
  }

  function handleProfileChange(field: EditableProfileField, value: string) {
    setProfileDraft((current) => (current ? { ...current, [field]: value } : current));
  }

  function handleInterestsChange(interests: string[]) {
    setSelectedInterests(interests);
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

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profileDraft) return;
    const input = profileToInput(profileDraft);
    if (!input) {
      console.error("Profile has a language without a proficiency level.");
      setProfileSaveError(true);
      return;
    }

    setIsSavingProfile(true);
    setProfileSaveError(false);
    try {
      const result = await saveMyProfile(input);
      setProfile(result.profile);
      setProfileDraft(result.profile);
      setProfilePhoto(draftProfilePhoto);
      setShowDemoSavedNotice(
        draftProfilePhoto !== profilePhoto ||
          JSON.stringify(selectedInterests) !==
            JSON.stringify(
              result.profile.interests.map((interest) => interest.name),
            ),
      );
      setProfileSavedNotice(true);
      setActiveView(profileEditReturnView);
    } catch (error) {
      console.error("Could not save the signed-in profile", error);
      if (error instanceof ApiRequestError && error.status === 401) {
        router.replace("/login");
      } else if (
        error instanceof ApiRequestError &&
        error.code === "PROFILE_NOT_FOUND"
      ) {
        router.replace("/onboarding");
      } else {
        setProfileSaveError(true);
      }
    } finally {
      setIsSavingProfile(false);
    }
  }

  function openSettings() {
    setActiveView("settings");
    photoActionsDialogRef.current?.close();
  }

  async function changeInterfaceLanguage(nextLocale: "id" | "en") {
    setIsSavingLanguage(true);
    setLanguageSaveError(false);
    const input = profileToInput(signedInProfile, nextLocale);
    if (!input) {
      console.error("Profile has a language without a proficiency level.");
      setLanguageSaveError(true);
      setIsSavingLanguage(false);
      return;
    }

    try {
      const result = await saveMyProfile(input);
      setProfile(result.profile);
      setProfileDraft((current) =>
        current ? { ...current, interfaceLanguage: nextLocale } : current,
      );
      setLocale(nextLocale);
    } catch (error) {
      console.error("Could not save interface language", error);
      if (error instanceof ApiRequestError && error.status === 401) {
        router.replace("/login");
      } else if (
        error instanceof ApiRequestError &&
        error.code === "PROFILE_NOT_FOUND"
      ) {
        router.replace("/onboarding");
      } else {
        setLanguageSaveError(true);
      }
    } finally {
      setIsSavingLanguage(false);
    }
  }

  async function signOut() {
    setIsSigningOut(true);
    setSignOutError(false);
    try {
      const supabase = createBrowserSupabaseClient();
      if (!supabase) throw new Error("Supabase browser client is not configured.");
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Could not sign out", error);
      setSignOutError(true);
    } finally {
      setIsSigningOut(false);
    }
  }

  function openCommunityProfile(
    member: CommunityMember,
    returnView: "home" | "search" = "home",
  ) {
    if (member.id === signedInProfile.id) {
      setActiveView("profile");
      return;
    }

    setSelectedCommunityMember(member);
    setStudentProfileReturnView(returnView);
    setActiveView("student-profile");
  }

  function openChat(member: CommunityMember) {
    setSelectedChatMember(member);
    setChatDraft("");
    setActiveView("chat-room");
  }

  function sendChatMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = chatDraft.trim();
    if (!selectedChatMember || !text) {
      return;
    }

    const time = new Intl.DateTimeFormat(locale, {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date());
    setChatConversations((current) => ({
      ...current,
      [selectedChatMember.id]: [
        ...(current[selectedChatMember.id] ?? []),
        {
          id: `local-${Date.now()}`,
          sender: "me",
          text,
          time,
        },
      ],
    }));
    setChatDraft("");
  }

  function publishPost(post: PostDraft) {
    setLocalPost({
      ...post,
      id: `demo-post-${Date.now()}`,
      authorName: signedInProfile.fullName,
      authorPhoto: signedInProfile.avatarUrl ?? "",
    });
    setActiveView("home");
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
            className={`${styles.railButton} ${activeView === "search" ? styles.railActive : ""}`}
            type="button"
            onClick={() => setActiveView("search")}
            aria-pressed={activeView === "search"}
          >
            <Search aria-hidden="true" />
            <span>{t("search")}</span>
          </button>
          <button
            className={`${styles.railButton} ${activeView === "create-post" ? styles.railActive : ""}`}
            type="button"
            onClick={() => setActiveView("create-post")}
            aria-pressed={activeView === "create-post"}
          >
            <Plus aria-hidden="true" />
            <span>{postT("navTitle")}</span>
          </button>
          <button
            className={`${styles.railButton} ${activeView === "chats" || activeView === "chat-room" ? styles.railActive : ""}`}
            type="button"
            onClick={() => setActiveView("chats")}
            aria-pressed={activeView === "chats" || activeView === "chat-room"}
          >
            <MessageCircle aria-hidden="true" />
            <span>{chatT("title")}</span>
          </button>
          <button
            className={`${styles.railButton} ${["profile", "edit-profile", "settings", "student-profile"].includes(activeView) ? styles.railActive : ""}`}
            type="button"
            onClick={() => setActiveView("profile")}
            aria-pressed={["profile", "edit-profile", "settings", "student-profile"].includes(activeView)}
          >
            <UserRound aria-hidden="true" />
            <span>{t("profile")}</span>
          </button>
        </nav>
      </aside>

      <div
        className={`${styles.appCanvas} ${activeView === "chat-room" ? styles.chatCanvas : ""}`}
      >
        <header
          className={`${styles.topBar} ${activeView === "profile" ? styles.profileTopBar : ""} ${activeView === "edit-profile" || activeView === "settings" || activeView === "student-profile" || activeView === "chat-room" || activeView === "create-post" ? styles.editTopBar : ""} ${activeView === "chat-room" ? styles.chatRoomTopBar : ""}`}
        >
          {activeView === "chat-room" && selectedChatMember ? (
            <>
              <button
                className={styles.backButton}
                type="button"
                onClick={() => setActiveView("chats")}
                aria-label={chatT("backToChats")}
              >
                <ArrowLeft aria-hidden="true" />
              </button>
              <span
                className={styles.chatHeaderAvatar}
                aria-hidden="true"
                style={{
                  backgroundImage: "url('/image/demo/campus-friends.jpg')",
                  backgroundPosition: selectedChatMember.photoPosition,
                }}
              />
              <div className={styles.chatHeaderCopy}>
                <strong>
                  {selectedChatMember.fullName ?? selectedChatMember.name}
                </strong>
                <span>{chatT("onlineNow")}</span>
              </div>
              <button
                className={styles.chatHeaderMore}
                type="button"
                onClick={() => {
                  setSelectedCommunityMember(selectedChatMember);
                  setStudentProfileReturnView("chat-room");
                  setActiveView("student-profile");
                }}
                aria-label={chatT("viewProfile")}
              >
                <MoreHorizontal aria-hidden="true" />
              </button>
            </>
          ) : activeView === "edit-profile" ||
          activeView === "settings" ||
          activeView === "student-profile" ||
          activeView === "create-post" ? (
            <>
              <button
                className={styles.backButton}
                type="button"
                onClick={
                  activeView === "settings"
                    ? () => setActiveView("profile")
                    : activeView === "student-profile"
                      ? () => setActiveView(studentProfileReturnView)
                      : activeView === "create-post"
                        ? () => setActiveView("home")
                        : cancelProfileEdit
                }
                aria-label={
                  activeView === "create-post"
                    ? t("backToHome")
                    : activeView === "student-profile"
                      ? studentProfileReturnView === "chat-room"
                        ? chatT("backToChats")
                        : studentProfileReturnView === "search"
                          ? searchT("backToSearch")
                          : t("backToHome")
                      : profileT("backToProfile")
                }
              >
                <ArrowLeft aria-hidden="true" />
              </button>
              <div className={styles.editHeaderCopy}>
                <span>
                  {activeView === "settings"
                    ? profileT("settingsTitle")
                    : activeView === "student-profile"
                      ? profileT("studentProfileTitle")
                      : activeView === "create-post"
                        ? postT("title")
                        : profileT("editTitle")}
                </span>
                <span>
                  {activeView === "student-profile"
                    ? profileT("profileLabel")
                    : activeView === "create-post"
                      ? postT("homeLabel")
                    : profileT("editEyebrow")}
                </span>
              </div>
              <div className={styles.topActions}>
                <LocaleSwitch
                  onChange={changeInterfaceLanguage}
                  pending={isSavingLanguage || isSavingProfile}
                  error={languageSaveError}
                />
              </div>
            </>
          ) : (
            <>
              <Brand
                tagline={
                  activeView === "profile"
                    ? profileT("profileLabel")
                    : activeView === "chats"
                      ? chatT("subtitle")
                      : activeView === "search"
                        ? searchT("eyebrow")
                        : undefined
                }
              />
              <div className={styles.topActions}>
                {(activeView === "profile" ||
                  activeView === "chats" ||
                  activeView === "search") && (
                  <LocaleSwitch
                    onChange={changeInterfaceLanguage}
                    pending={isSavingLanguage || isSavingProfile}
                    error={languageSaveError}
                  />
                )}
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
                      imageUrl={profilePhoto || profile.avatarUrl}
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

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeView}
            className={styles.content}
            initial={
              prefersReducedMotion ? false : { opacity: 0, x: 16, scale: 0.99 }
            }
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 1, x: 0 }
                : { opacity: 0, x: -12, scale: 0.99 }
            }
            transition={{
              duration: prefersReducedMotion ? 0 : 0.22,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {activeView === "home" ? (
              <HomeView
                profile={profile}
                onGoalsChange={setGoals}
                onSelectStudent={(member) => openCommunityProfile(member, "home")}
                localPost={localPost}
              />
            ) : activeView === "search" ? (
              <SearchStudentsView
                members={demoCommunity.filter((member) => member.id !== profile.id)}
                onSelectMember={(member) => openCommunityProfile(member, "search")}
              />
            ) : activeView === "create-post" ? (
              <CreatePostView
                profile={profile}
                profilePhoto={profilePhoto}
                onPublish={publishPost}
              />
            ) : activeView === "chats" ? (
              <ChatListView
                members={demoCommunity.filter((member) => member.id !== profile.id)}
                conversations={chatConversations}
                onSelectMember={openChat}
              />
            ) : activeView === "chat-room" ? (
              selectedChatMember ? (
                <ChatRoomView
                  member={selectedChatMember}
                  messages={chatConversations[selectedChatMember.id] ?? []}
                  draft={chatDraft}
                  onDraftChange={setChatDraft}
                  onSubmit={sendChatMessage}
                />
              ) : (
                <p role="alert">{chatT("conversationUnavailable")}</p>
              )
            ) : activeView === "profile" ? (
              <ProfileView
                profile={profile}
                profilePhoto={profilePhoto}
                goals={goals}
                profileSavedNotice={profileSavedNotice}
                showDemoSavedNotice={showDemoSavedNotice}
                onPhotoClick={() => setIsPhotoActionsOpen(true)}
                selectedGoal={selectedGoal}
                onSelectGoal={(goalId) =>
                  setSelectedGoal(selectedGoal === goalId ? null : goalId)
                }
              />
            ) : activeView === "student-profile" ? (
              selectedCommunityMember ? (
                <StudentProfileView
                  member={selectedCommunityMember}
                  posts={demoCommunityPosts.filter(
                    (post) => post.authorId === selectedCommunityMember.id,
                  )}
                  onChat={() => openChat(selectedCommunityMember)}
                />
              ) : (
                <p role="alert">{profileT("studentProfileUnavailable")}</p>
              )
            ) : activeView === "settings" ? (
              <SettingsView
                profile={profile}
                profilePhoto={profilePhoto}
                notificationsEnabled={notificationsEnabled}
                profileSavedNotice={profileSavedNotice}
                isSigningOut={isSigningOut}
                signOutError={signOutError}
                onEditProfile={() => beginProfileEdit("settings")}
                onToggleNotifications={() =>
                  setNotificationsEnabled((enabled) => !enabled)
                }
                onPrivacyClick={() => setSettingsNotice("privacy")}
                onHelpClick={() => setSettingsNotice("help")}
                onLogoutClick={signOut}
              />
            ) : (
              <EditProfileView
                profile={profileDraft ?? profile}
                profilePhoto={draftProfilePhoto}
                photoError={photoError}
                isPhotoReading={isPhotoReading}
                isSaving={isSavingProfile}
                saveError={profileSaveError}
                selectedInterests={selectedInterests}
                onProfileChange={handleProfileChange}
                onInterestsChange={handleInterestsChange}
                onPhotoFileChange={handlePhotoFileChange}
                onSubmit={saveProfile}
              />
            )}
          </motion.div>
        </AnimatePresence>

        {activeView !== "edit-profile" &&
          activeView !== "settings" &&
          activeView !== "student-profile" &&
          activeView !== "chat-room" &&
          activeView !== "create-post" && (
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
              className={activeView === "search" ? styles.navSelected : ""}
              type="button"
              onClick={() => setActiveView("search")}
              aria-pressed={activeView === "search"}
            >
              <Search aria-hidden="true" />
              <span>{t("search")}</span>
            </button>
            <button
              className={styles.createPostNavButton}
              type="button"
              onClick={() => setActiveView("create-post")}
              aria-label={postT("navTitle")}
            >
              <span className={styles.createPostNavIcon}>
                <Plus aria-hidden="true" />
              </span>
              <span>{postT("navTitle")}</span>
            </button>
            <button
              className={`${styles.chatNavButton} ${activeView === "chats" ? styles.navSelected : ""}`}
              type="button"
              onClick={() => setActiveView("chats")}
              aria-pressed={activeView === "chats"}
            >
              <MessageCircle aria-hidden="true" />
              <span>{chatT("title")}</span>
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
        )}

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
