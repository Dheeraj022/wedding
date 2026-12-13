"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { INVITATION_CONFIG } from "@/config/invitationConfig";
import { createPetalShower } from "@/lib/petalShower";
import { CoupleGallery } from "@/components/CoupleGallery";
import { ScratchCard } from "@/components/ScratchCard";

interface CountdownValues {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
}

function splitName(fullName: string) {
  const [firstName, ...remainingNames] = fullName.split(" ");
  return {
    firstName,
    rest: remainingNames.length > 0 ? ` ${remainingNames.join(" ")}` : "",
  };
}

function getCountdownValues(targetTimestamp: number): CountdownValues {
  const difference = Math.max(0, targetTimestamp - Date.now());
  return {
    days: String(Math.floor(difference / 86400000)).padStart(2, "0"),
    hours: String(Math.floor((difference / 3600000) % 24)).padStart(2, "0"),
    minutes: String(Math.floor((difference / 60000) % 60)).padStart(2, "0"),
    seconds: String(Math.floor((difference / 1000) % 60)).padStart(2, "0"),
  };
}

function FloralDivider() {
  return (
    <div className="floral-divider" aria-hidden="true">
      <img src="/assets/images/floral-divider.webp" alt="" />
    </div>
  );
}

/**
 * Fine-line Mangal Kalash motif displayed above the Hindi Ganesh invocation.
 */
function SacredKalashMotif({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`kalash-motif${className ? ` ${className}` : ""}`}
      viewBox="0 0 64 56"
      fill="none"
      aria-hidden="true"
    >
      {/* Mango leaves */}
      <path
        d="M32 16C26 10 19 9 14 12C18 15 24 18 29 19"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M32 16C38 10 45 9 50 12C46 15 40 18 35 19"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M25 18C22 14 21 9 23 5C26 8 28 12 29 17"
        stroke="currentColor"
        strokeWidth="1.05"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M39 18C42 14 43 9 41 5C38 8 36 12 35 17"
        stroke="currentColor"
        strokeWidth="1.05"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Sacred coconut */}
      <path
        d="M26 20C26 15.2 28.7 12 32 12C35.3 12 38 15.2 38 20"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <circle cx="32" cy="17" r="1.2" fill="currentColor" />
      {/* Kalash rim & neck */}
      <path
        d="M22 21H42C41 23 40 24.5 40 25.5H24C24 24.5 23 23 22 21Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Kalash vessel */}
      <path
        d="M24 25.5C18.5 28.5 17 36.5 20.5 42C22.8 45.6 27 47.5 32 47.5C37 47.5 41.2 45.6 43.5 42C47 36.5 45.5 28.5 40 25.5"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Swastika / sacred bindu ornament on vessel */}
      <path
        d="M32 32V40M28 36H36"
        stroke="currentColor"
        strokeWidth="1.05"
        strokeLinecap="round"
      />
      <circle cx="29.5" cy="33.5" r="0.7" fill="currentColor" />
      <circle cx="34.5" cy="33.5" r="0.7" fill="currentColor" />
      <circle cx="29.5" cy="38.5" r="0.7" fill="currentColor" />
      <circle cx="34.5" cy="38.5" r="0.7" fill="currentColor" />
      {/* Base pedestal */}
      <path
        d="M24 47.5L22 51H42L40 47.5"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function InvitationPage() {
  const config = INVITATION_CONFIG;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const heroPetalTimerRef = useRef<number | null>(null);
  const cleanupHeroPetalsRef = useRef<(() => void) | null>(null);

  const [opened, setOpened] = useState(false);
  const [videoFallback, setVideoFallback] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const shareTimerRef = useRef<number | null>(null);
  const videoFallbackTimerRef = useRef<number | null>(null);
  const [countdown, setCountdown] = useState<CountdownValues>({
    days: "00",
    hours: "00",
    minutes: "00",
    seconds: "00",
  });

  const groom = splitName(config.couple.groom.name);
  const bride = splitName(config.couple.bride.name);
  const groomFirst = config.couple.groom.name.split(" ")[0];
  const brideFirst = config.couple.bride.name.split(" ")[0];

  useEffect(() => {
    const handleContextMenu = (event: MouseEvent) => {
      event.preventDefault();
    };
    const handleDragStart = (event: DragEvent) => {
      if (event.target instanceof HTMLImageElement) {
        event.preventDefault();
      }
    };

    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("dragstart", handleDragStart);

    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("dragstart", handleDragStart);
    };
  }, []);

  useEffect(() => {
    Object.entries(config.theme).forEach(([name, value]) => {
      document.documentElement.style.setProperty(`--${name}`, value);
    });
  }, [config.theme]);

  useEffect(() => {
    let viewportWidth = 0;
    let orientationTimer: number | null = null;

    const syncViewportHeight = (force = false) => {
      const viewport = window.visualViewport;
      const width = Math.round(viewport?.width || window.innerWidth);
      if (!force && Math.abs(width - viewportWidth) < 2) return;

      viewportWidth = width;
      const height = Math.round(viewport?.height || window.innerHeight);
      document.documentElement.style.setProperty(
        "--invite-visible-height",
        `${height}px`,
      );
    };

    const handleResize = () => syncViewportHeight(false);
    const handleOrientation = () => {
      if (orientationTimer !== null) window.clearTimeout(orientationTimer);
      orientationTimer = window.setTimeout(() => syncViewportHeight(true), 120);
    };

    syncViewportHeight(true);
    window.addEventListener("resize", handleResize);
    window.addEventListener("orientationchange", handleOrientation);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleOrientation);
      if (orientationTimer !== null) window.clearTimeout(orientationTimer);
    };
  }, []);

  useEffect(() => {
    const forceTop = () => {
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      window.scrollTo(0, 0);
    };

    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }

    if (window.location.hash) {
      history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}`,
      );
    }

    forceTop();
    const raf1 = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(forceTop);
    });
    const handleTop = () => window.setTimeout(forceTop, 0);

    if (document.readyState !== "complete") {
      window.addEventListener("load", handleTop, { once: true });
    }
    window.addEventListener("pageshow", handleTop, { once: true });

    return () => {
      window.cancelAnimationFrame(raf1);
      window.removeEventListener("load", handleTop);
      window.removeEventListener("pageshow", handleTop);
    };
  }, []);

  useEffect(() => {
    const revealElements = Array.from(document.querySelectorAll(".reveal"));

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      revealElements.forEach((element) => element.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.13 },
    );

    revealElements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const targetDate = new Date(config.wedding.isoDate).getTime();
    setCountdown(getCountdownValues(targetDate));

    const timer = window.setInterval(() => {
      setCountdown(getCountdownValues(targetDate));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [config.wedding.isoDate]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const syncMusicState = () => {
      setIsPlaying(!audio.paused);
    };

    audio.addEventListener("play", syncMusicState);
    audio.addEventListener("pause", syncMusicState);
    syncMusicState();

    return () => {
      audio.removeEventListener("play", syncMusicState);
      audio.removeEventListener("pause", syncMusicState);
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.setAttribute("webkit-playsinline", "true");
      video.setAttribute("x5-playsinline", "true");
      video.setAttribute("x5-video-player-type", "h5");
    }

    return () => {
      if (heroPetalTimerRef.current !== null) {
        window.clearTimeout(heroPetalTimerRef.current);
      }
      if (shareTimerRef.current !== null) {
        window.clearTimeout(shareTimerRef.current);
      }
      if (videoFallbackTimerRef.current !== null) {
        window.clearTimeout(videoFallbackTimerRef.current);
      }
      cleanupHeroPetalsRef.current?.();
    };
  }, []);

  const handleShareInvitation = useCallback(
    async (event: React.MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation();
      const shareUrl = window.location.href;
      const shareText =
        "You are warmly invited to the Wedding of Dheeraj and Gitanjali · 2 February 2027 (Kondli Barat Ghar) & Reception on 3 February 2027 (Yadhuvanshi Farm House).";

      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        try {
          await navigator.share({
            title: config.site.title,
            text: shareText,
            url: shareUrl,
          });
          return;
        } catch (error) {
          if (error instanceof DOMException && error.name === "AbortError") {
            return;
          }
        }
      }

      try {
        await navigator.clipboard.writeText(shareUrl);
      } catch {
        const input = document.createElement("input");
        input.value = shareUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        input.remove();
      }

      setShareCopied(true);
      if (shareTimerRef.current !== null) {
        window.clearTimeout(shareTimerRef.current);
      }
      shareTimerRef.current = window.setTimeout(() => setShareCopied(false), 2400);
    },
    [config.site.title],
  );

  const openInvitation = useCallback(() => {
    if (opened) return;
    setOpened(true);
    document.body.classList.remove("intro-locked");

    const video = videoRef.current;
    if (video) {
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;

      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          setVideoFallback(true);
        });
      }

      if (videoFallbackTimerRef.current !== null) {
        window.clearTimeout(videoFallbackTimerRef.current);
      }
      videoFallbackTimerRef.current = window.setTimeout(() => {
        if (video.paused || video.currentTime < 0.05) {
          setVideoFallback(true);
        }
      }, 1500);
    }

    heroPetalTimerRef.current = window.setTimeout(() => {
      cleanupHeroPetalsRef.current = createPetalShower({ mode: "hero" });
    }, 3500);

    const audio = audioRef.current;
    if (audio) {
      audio
        .play()
        .then(() => setIsPlaying(!audio.paused))
        .catch(() => setIsPlaying(!audio.paused));
    }
  }, [opened]);

  const handleHeroKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openInvitation();
    }
  };

  const handleMusicToggle = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      try {
        await audio.play();
      } catch {
        // Playback can fail if blocked or media is unavailable.
      }
    } else {
      audio.pause();
    }

    setIsPlaying(!audio.paused);
  };

  return (
    <main id="invitation">
      <audio
        ref={audioRef}
        id="backgroundMusic"
        src={config.media.music}
        loop
        preload="none"
      />

      {opened && (
        <button
          id="shareToggle"
          className={`share-toggle${shareCopied ? " is-copied" : ""}`}
          type="button"
          aria-label="Share wedding invitation"
          onClick={handleShareInvitation}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
          </svg>
          <span>{shareCopied ? "Copied" : "Share"}</span>
        </button>
      )}

      <button
        id="musicToggle"
        className={`music-toggle${isPlaying ? " is-playing" : ""}`}
        type="button"
        aria-label={
          isPlaying ? "Pause background music" : "Play background music"
        }
        onClick={handleMusicToggle}
      >
        <span className="music-bars" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span id="musicLabel">Music</span>
      </button>

      {/* Opening / hero */}
      <section
        id="hero"
        className={`hero ${opened ? "is-open" : "is-closed"}${videoFallback ? " hero--fallback" : ""}`}
        role={opened ? undefined : "button"}
        tabIndex={opened ? -1 : 0}
        aria-label={
          opened
            ? undefined
            : "Tap to open the wedding invitation of Dheeraj and Gitanjali"
        }
        onClick={openInvitation}
        onKeyDown={handleHeroKeyDown}
      >
        <video
          ref={videoRef}
          id="introVideo"
          className="hero-video"
          src={config.media.introVideo}
          muted
          playsInline
          disablePictureInPicture
          preload="auto"
          poster={config.media.introPoster}
          onPlaying={() => {
            if (videoFallbackTimerRef.current !== null) {
              window.clearTimeout(videoFallbackTimerRef.current);
            }
            setVideoFallback(false);
          }}
          onTimeUpdate={() => {
            const video = videoRef.current;
            if (video && video.currentTime > 0.05) {
              if (videoFallbackTimerRef.current !== null) {
                window.clearTimeout(videoFallbackTimerRef.current);
              }
              setVideoFallback(false);
            }
          }}
        >
          <source
            id="introVideoSource"
            src={config.media.introVideo}
            type="video/mp4"
          />
        </video>

        <img
          src={config.media.introFallback}
          alt=""
          className="hero-fallback-image"
          aria-hidden="true"
        />

        <div className="hero-veil" />

        <div
          id="openingMark"
          className="opening-mark"
          aria-hidden={opened ? "true" : undefined}
        >
          <span className="opening-label" />
          <span className="opening-ripple" />
        </div>

        <div className="hero-content">
          <p className="ganesh-invocation" lang="hi">
            {config.copy.ganeshInvocation}
          </p>

          <div className="hero-divider">
            <span>✦</span>
          </div>
          <p className="hero-welcome">{config.copy.welcomeLine}</p>

          <div className="couple-names">
            <div>
              <h1 id="groomName">
                <span>{groom.firstName}</span>
                {groom.rest}
              </h1>
              <p>{config.couple.groom.relation}</p>
              <small>{config.couple.groom.parents}</small>
            </div>

            <span className="name-ampersand">&amp;</span>

            <div>
              <h1 id="brideName">
                <span>{bride.firstName}</span>
                {bride.rest}
              </h1>
              <p>{config.couple.bride.relation}</p>
              <small>{config.couple.bride.parents}</small>
            </div>
          </div>

          <p className="hero-closing">{config.copy.heroClosing}</p>
        </div>

        <a
          className="scroll-cue"
          href="#welcome"
          onClick={(event) => event.stopPropagation()}
        >
          <span>Scroll</span>
          <i aria-hidden="true" />
        </a>
      </section>

      <FloralDivider />

      {/* Welcome */}
      <section id="welcome" className="welcome-section section-pad">
        <div className="section-shell welcome-shell">
          <div className="welcome-copy reveal">
            <span className="eyebrow">Wedding of Dheeraj and Gitanjali</span>
            <h2>{config.copy.welcomeTitle}</h2>
            <SacredKalashMotif className="kalash-motif--welcome" />
            <p className="welcome-hindi-invocation" lang="hi">
              {config.copy.ganeshInvocation}
            </p>
            <p>{config.copy.welcomeBody}</p>
            <p className="welcome-hindi-blessing" lang="hi">
              {config.copy.welcomeHindiBlessing}
            </p>

            <div className="family-blessings" aria-label="Family details and elders' blessings">
              <div className="family-card">
                <span className="family-card-eyebrow">Groom&apos;s Family</span>
                <h3>{config.couple.groom.name}</h3>
                <div className="family-line">
                  <span>{config.couple.groom.grandparentsRelation}</span>
                  <strong>{config.couple.groom.grandparents}</strong>
                </div>
                <div className="family-line">
                  <span>Son of</span>
                  <strong>{config.couple.groom.parents}</strong>
                </div>
              </div>

              <div className="family-card">
                <span className="family-card-eyebrow">Bride&apos;s Family</span>
                <h3>{config.couple.bride.name}</h3>
                <div className="family-line">
                  <span>{config.couple.bride.grandparentsRelation}</span>
                  <strong>{config.couple.bride.grandparents}</strong>
                </div>
                <div className="family-line">
                  <span>Daughter of</span>
                  <strong>{config.couple.bride.parents}</strong>
                </div>
              </div>
            </div>

            <div id="welcomeSignature" className="signature">
              {groomFirst} <span aria-label="and">❤️</span> {brideFirst}
            </div>
          </div>
        </div>
      </section>

      <FloralDivider />

      {/* Scratch-to-reveal date */}
      <ScratchCard />

      <FloralDivider />

      {/* Couple auto-moving gallery */}
      <CoupleGallery />

      <FloralDivider />

      {/* Countdown */}
      <section className="countdown-section section-pad">
        <div className="section-shell countdown-shell">
          <header className="section-heading reveal">
            <span className="eyebrow">Until 2 February 2027</span>
            <h2>Counting every heartbeat</h2>
            <span className="ornament" aria-hidden="true">
              <i />
            </span>
          </header>

          <div className="countdown reveal" aria-label="Wedding countdown">
            <div>
              <strong id="countdownDays">{countdown.days}</strong>
              <span>days</span>
            </div>
            <div>
              <strong id="countdownHours">{countdown.hours}</strong>
              <span>hours</span>
            </div>
            <div>
              <strong id="countdownMinutes">{countdown.minutes}</strong>
              <span>minutes</span>
            </div>
            <div>
              <strong id="countdownSeconds">{countdown.seconds}</strong>
              <span>seconds</span>
            </div>
          </div>

          <p className="countdown-meta reveal">
            Wedding: {config.wedding.date} · Reception: {config.wedding.receptionDate}
          </p>
        </div>
      </section>

      <FloralDivider />

      {/* Program */}
      <section className="program-section section-pad">
        <div className="section-shell program-shell">
          <header className="section-heading reveal">
            <span className="eyebrow">The celebrations</span>
            <h2>Wedding &amp; Reception</h2>
            <span className="ornament" aria-hidden="true">
              <i />
            </span>
          </header>

          <div id="programTimeline" className="timeline reveal">
            {config.program.map((item, index) => (
              <article key={`${item.date}-${item.title}`}>
                <span className="timeline-index">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <time>
                  {item.shortDate}
                  {item.time ? (
                    <>
                      <br />
                      {item.time}
                    </>
                  ) : null}
                </time>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.note}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <FloralDivider />

      {/* Venues */}
      <section className="venue-section section-pad">
        <div className="section-shell">
          <header className="section-heading reveal">
            <span className="eyebrow">The venues</span>
            <h2>Where we celebrate</h2>
            <span className="ornament" aria-hidden="true">
              <i />
            </span>
          </header>

          <div className="venue-grid">
            {config.venues.map((venue) => (
              <div key={venue.id} className="venue-card reveal">
                <div className="venue-card-body">
                  <svg
                    className="venue-crest"
                    viewBox="0 0 80 28"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 20C18 20 28 12 40 4C52 12 62 20 76 20"
                      stroke="currentColor"
                      strokeWidth="0.9"
                      strokeOpacity="0.65"
                    />
                    <path
                      d="M22 22C29 19 35 14 40 9C45 14 51 19 58 22"
                      stroke="currentColor"
                      strokeWidth="0.8"
                      strokeOpacity="0.4"
                    />
                    <path
                      d="M40 13L43.5 18L40 23L36.5 18L40 13Z"
                      stroke="currentColor"
                      strokeWidth="0.95"
                    />
                    <circle cx="40" cy="18" r="1.2" fill="currentColor" />
                  </svg>

                  <span className="venue-badge">{venue.eyebrow}</span>

                  <div className="venue-divider" aria-hidden="true">
                    <span>✦</span>
                  </div>

                  <h2>{venue.name}</h2>

                  <p className="venue-date-pill">{venue.dateLabel}</p>
                </div>

                <a
                  className="venue-map-button"
                  href={venue.mapUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="venue-pin-badge" aria-hidden="true">
                    <svg
                      className="venue-pin-icon"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 21s-6-5.35-6-10.5a6 6 0 1 1 12 0C18 15.65 12 21 12 21Z" />
                      <circle cx="12" cy="10.5" r="2.2" />
                    </svg>
                  </span>
                  <span className="venue-map-label">View on Google Maps</span>
                  <svg
                    className="venue-arrow-icon"
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M6 14L14 6" />
                    <path d="M7.5 6H14V12.5" />
                  </svg>
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FloralDivider />

      {/* Dress code */}
      <section className="dress-section section-pad">
        <div className="section-shell dress-shell">
          <div className="dress-copy reveal">
            <span className="eyebrow">Dress code</span>
            <h2>{config.dressCode.title}</h2>
            <p>{config.dressCode.description}</p>
          </div>

          <div
            id="dressPalette"
            className="palette reveal"
            aria-label="Suggested colour palette"
          >
            {config.dressCode.swatches.map((color, index) => (
              <i
                key={color}
                style={
                  {
                    background: color,
                    "--swatch-delay": `${index * 0.08}s`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        </div>
      </section>

      <FloralDivider />

      {/* Closing */}
      <footer className="closing-section">
        <div className="closing-arch reveal">
          <span className="ornament light" aria-hidden="true">
            <i />
          </span>
          <SacredKalashMotif className="kalash-motif--closing" />
          <p className="ganesh-invocation" lang="hi">
            {config.copy.closingHindi}
          </p>
          <p lang="hi">{config.copy.closing}</p>
          <div id="closingNames" className="closing-names">
            {groomFirst} <span aria-label="and">❤️</span> {brideFirst}
          </div>
          <small id="closingDetails">
            {`Wedding: ${config.wedding.date} · ${config.wedding.venue}  |  Reception: ${config.wedding.receptionDate} · ${config.wedding.receptionVenue}`}
          </small>

          <div className="closing-compliments">
            <span className="closing-compliments-label">
              {config.copy.closingComplimentsLabel}
            </span>
            <strong className="closing-compliments-from">
              {config.copy.closingComplimentsFrom}
            </strong>
            <p className="closing-compliments-note">
              &ldquo;{config.copy.closingComplimentsNote}&rdquo;
            </p>
          </div>

          <button
            type="button"
            className="share-invite-button"
            onClick={handleShareInvitation}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
            <span>{shareCopied ? "Invitation Link Copied" : "Share Invitation"}</span>
          </button>
        </div>
      </footer>
    </main>
  );
}
