"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useTranslations } from "next-intl";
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

function CommunityPostCard({
  post,
  onSelectStudent,
}: {
  post: DemoCommunityPost;
  onSelectStudent: (member: CommunityMember) => void;
}) {
  const postT = useTranslations("post");
  const homeT = useTranslations("home");
  const { locale } = useInterfaceLocale();
  const author = demoCommunity.find((member) => member.id === post.authorId);

  if (!author) {
    throw new Error(`Demo post author not found for ${post.id}`);
  }

  const formattedDate = new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(post.createdAt));

  return (
    <article className={styles.demoPostCard}>
      <header className={styles.demoPostHeader}>
        <button
          className={styles.communityPostAuthor}
          type="button"
          onClick={() => onSelectStudent(author)}
          aria-label={homeT("openStudentProfile", { name: author.name })}
        >
          <Avatar
            name={author.name}
            small
            photoPosition={author.photoPosition}
          />
          <span>
            <strong>{author.fullName}</strong>
            <span>{author.username} · {author.studyProgram}</span>
          </span>
        </button>
        <time className={styles.demoPostTime} dateTime={post.createdAt}>
          {formattedDate}
        </time>
        <span className={styles.demoPostBadge}>{postT("demoBadge")}</span>
      </header>
      <p className={styles.demoPostContent}>{post.content}</p>
      {post.imageUrl && (
        <span className={styles.demoPostPhoto}>
          <Image
            src={post.imageUrl}
            alt={postT("attachedPhoto")}
            fill
            sizes="(max-width: 700px) 100vw, 780px"
            unoptimized
          />
        </span>
      )}
      {post.location && (
        <span className={styles.demoPostLocation}>
          <MapPin aria-hidden="true" />
          {post.location}
        </span>
      )}
    </article>
  );
}

function HomeView({
  onSelectStudent,
  localPost,
}: {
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
      </section>

      {localPost && (
        <article className={styles.demoPostCard}>
          <div className={styles.demoPostHeader}>
            <Avatar
              name={localPost.authorName}
              small
              imageUrl={localPost.authorPhoto}
            />
            <div>
              <strong>{localPost.authorName}</strong>
              <span>{postT("campusCommunity")}</span>
            </div>
            <span className={styles.demoPostBadge}>{postT("demoBadge")}</span>
          </div>
          <p className={styles.demoPostContent}>{localPost.content}</p>
          {localPost.photo && (
            <span className={styles.demoPostPhoto}>
              <Image
                src={localPost.photo}
                alt={postT("attachedPhoto")}
                fill
                sizes="(max-width: 700px) 100vw, 780px"
                unoptimized
              />
            </span>
          )}
          {localPost.location && (
            <span className={styles.demoPostLocation}>
              <MapPin aria-hidden="true" />
              {localPost.location}
            </span>
          )}
          <p className={styles.demoPostNotice}>{postT("demoPublishedNotice")}</p>
        </article>
      )}

      <section className={styles.communityFeed}>
        <div className={styles.sectionHeading}>
          <h2>{postT("communityFeedTitle")}</h2>
          <span className={styles.counter}>{postT("demoBadge")}</span>
        </div>
        <p className={styles.communityFeedNotice}>
          {postT("communityFeedNotice")}
        </p>
        {demoCommunityPosts.map((post) => (
          <CommunityPostCard
            key={post.id}
            post={post}
            onSelectStudent={onSelectStudent}
          />
        ))}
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
  profile: ProfileData;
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
            <Avatar name={profile.fullName} small imageUrl={profilePhoto} />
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
  const chatT = useTranslations("chat");
  const postT = useTranslations("post");
  const { locale } = useInterfaceLocale();
  const [activeView, setActiveView] = useState<
    | "home"
    | "profile"
    | "edit-profile"
    | "settings"
    | "student-profile"
    | "chats"
    | "chat-room"
    | "create-post"
  >("home");
  const [studentProfileReturnView, setStudentProfileReturnView] = useState<
    "home" | "chat-room"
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

  function openCommunityProfile(member: CommunityMember) {
    if (member.id === profile.id) {
      setActiveView("profile");
      return;
    }

    setSelectedCommunityMember(member);
    setStudentProfileReturnView("home");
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
      authorName: profile.fullName,
      authorPhoto: profilePhoto,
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
            className={`${styles.railButton} ${activeView === "chats" || activeView === "chat-room" ? styles.railActive : ""}`}
            type="button"
            onClick={() => setActiveView("chats")}
            aria-pressed={activeView === "chats" || activeView === "chat-room"}
          >
            <MessageCircle aria-hidden="true" />
            <span>{chatT("title")}</span>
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
        className={`${styles.phoneCanvas} ${activeView === "chat-room" ? styles.chatCanvas : ""}`}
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
                <LocaleSwitch />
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
                    : undefined
                }
              />
              <div className={styles.topActions}>
                {(activeView === "profile" || activeView === "chats") && (
                  <LocaleSwitch />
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
            <HomeView
              onSelectStudent={openCommunityProfile}
              localPost={localPost}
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
              className={`${styles.chatNavButton} ${activeView === "chats" ? styles.navSelected : ""}`}
              type="button"
              onClick={() => setActiveView("chats")}
              aria-pressed={activeView === "chats"}
            >
              <MessageCircle aria-hidden="true" />
              <span>{chatT("title")}</span>
            </button>
            <button
              className={styles.createPostNavButton}
              type="button"
              onClick={() => setActiveView("create-post")}
              aria-label={postT("navTitle")}
            >
              <Plus aria-hidden="true" />
              <span>{postT("navTitle")}</span>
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
