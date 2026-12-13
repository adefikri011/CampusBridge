"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import {
  House,
  MessageCircle,
  Plus,
  Search,
  Sparkles,
  UserRound,
} from "lucide-react";
import styles from "./page.module.css";

function SkeletonBlock({ className }: { className: string }) {
  return (
    <span
      className={`${styles.skeletonBlock} ${styles.skeletonPulse} ${className}`}
      aria-hidden="true"
    />
  );
}

export default function Loading() {
  const navigationT = useTranslations("navigation");
  const brandT = useTranslations("brand");
  const homeT = useTranslations("home");
  const chatT = useTranslations("chat");
  const postT = useTranslations("post");

  return (
    <main
      className={styles.appShell}
      aria-busy="true"
      aria-label={homeT("loadingLabel")}
    >
      <aside className={styles.desktopRail} aria-hidden="true">
        <nav className={styles.railNav}>
          <div className={`${styles.railButton} ${styles.railActive}`}>
            <House aria-hidden="true" />
            <span>{navigationT("home")}</span>
          </div>
          <div className={styles.railButton}>
            <Search aria-hidden="true" />
            <span>{navigationT("search")}</span>
          </div>
          <div className={styles.railButton}>
            <Plus aria-hidden="true" />
            <span>{postT("navTitle")}</span>
          </div>
          <div className={styles.railButton}>
            <MessageCircle aria-hidden="true" />
            <span>{chatT("title")}</span>
          </div>
          <div className={styles.railButton}>
            <UserRound aria-hidden="true" />
            <span>{navigationT("profile")}</span>
          </div>
        </nav>
      </aside>

      <div className={`${styles.phoneCanvas} ${styles.homeSkeleton}`}>
        <header className={styles.topBar}>
          <div className={styles.brand}>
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
            <span className={styles.brandCopy}>
              <span className={styles.brandName}>
                Campus<span>Bridge</span>
                <Sparkles className={styles.brandSparkle} aria-hidden="true" />
              </span>
              <span className={styles.brandTagline}>{brandT("tagline")}</span>
            </span>
          </div>
          <SkeletonBlock className={styles.skeletonProfileAvatar} />
        </header>

        <section
          className={styles.communityStrip}
          aria-label={homeT("campusIntroLabel")}
        >
          <div className={styles.communityHeadingRow}>
            <span className={styles.eyebrow}>{homeT("communityHeading")}</span>
            <SkeletonBlock className={styles.skeletonCounter} />
          </div>
          <div className={styles.skeletonCommunityAvatars} aria-hidden="true">
            {["one", "two", "three", "four", "five"].map((item) => (
              <span className={styles.skeletonCommunityMember} key={item}>
                <SkeletonBlock className={styles.skeletonCommunityPhoto} />
                <SkeletonBlock className={styles.skeletonCommunityName} />
              </span>
            ))}
          </div>
        </section>

        <section
          className={`${styles.communityFeed} ${styles.skeletonSection}`}
          aria-hidden="true"
        >
          <div className={styles.sectionHeading}>
            <SkeletonBlock className={styles.skeletonHeading} />
            <SkeletonBlock className={styles.skeletonCounter} />
          </div>
          <SkeletonBlock className={styles.skeletonFeedNotice} />
          <div className={styles.communityFeedTrack}>
            {["first", "second"].map((item) => (
              <div className={styles.communityFeedSlide} key={item}>
                <div
                  className={`${styles.communityPostCard} ${styles.skeletonCommunityPost}`}
                >
                  <div className={styles.skeletonCommunityPostHeader}>
                    <SkeletonBlock
                      className={styles.skeletonCommunityPostAuthor}
                    />
                    <SkeletonBlock
                      className={styles.skeletonCommunityPostType}
                    />
                  </div>
                  <div className={styles.skeletonCommunityPostCopy}>
                    <SkeletonBlock
                      className={styles.skeletonCommunityPostLabel}
                    />
                    <SkeletonBlock
                      className={styles.skeletonCommunityPostTitle}
                    />
                    <SkeletonBlock
                      className={styles.skeletonCommunityPostDescription}
                    />
                    <SkeletonBlock
                      className={styles.skeletonCommunityPostDescriptionShort}
                    />
                  </div>
                  <SkeletonBlock className={styles.skeletonCommunityPostMeta} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.skeletonSection} aria-hidden="true">
          <div className={styles.sectionHeading}>
            <SkeletonBlock className={styles.skeletonHeading} />
            <SkeletonBlock className={styles.skeletonCounter} />
          </div>
          <div className={styles.skeletonSpotlightCard}>
            <SkeletonBlock className={styles.skeletonSpotlightLabel} />
            <SkeletonBlock className={styles.skeletonSpotlightTitle} />
            <SkeletonBlock className={styles.skeletonSpotlightCopy} />
            <SkeletonBlock className={styles.skeletonSpotlightCopy} />
          </div>
        </section>

        <section className={styles.skeletonSection} aria-hidden="true">
          <div className={styles.sectionHeading}>
            <SkeletonBlock className={styles.skeletonHeading} />
            <SkeletonBlock className={styles.skeletonCounter} />
          </div>
          <div className={styles.agendaList}>
            {["first", "second"].map((item) => (
              <div className={styles.skeletonAgendaItem} key={item}>
                <SkeletonBlock className={styles.skeletonAgendaDate} />
                <span className={styles.skeletonAgendaCopy}>
                  <SkeletonBlock className={styles.skeletonAgendaTitle} />
                  <SkeletonBlock className={styles.skeletonAgendaMeta} />
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <nav
        className={`${styles.bottomNav} ${styles.skeletonNavButton}`}
        aria-label={navigationT("primary")}
        aria-hidden="true"
      >
        <button className={styles.navSelected} type="button" disabled tabIndex={-1}>
          <House aria-hidden="true" />
          <span>{navigationT("home")}</span>
        </button>
        <button type="button" disabled tabIndex={-1}>
          <Search aria-hidden="true" />
          <span>{navigationT("search")}</span>
        </button>
        <button className={styles.createPostNavButton} type="button" disabled tabIndex={-1}>
          <span className={styles.createPostNavIcon}>
            <Plus aria-hidden="true" />
          </span>
          <span>{postT("navTitle")}</span>
        </button>
        <button type="button" disabled tabIndex={-1}>
          <MessageCircle aria-hidden="true" />
          <span>{chatT("title")}</span>
        </button>
        <button type="button" disabled tabIndex={-1}>
          <UserRound aria-hidden="true" />
          <span>{navigationT("profile")}</span>
        </button>
      </nav>
      <span className={styles.homeIndicator} aria-hidden="true" />
    </main>
  );
}
