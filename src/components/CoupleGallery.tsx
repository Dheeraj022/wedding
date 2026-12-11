"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { INVITATION_CONFIG } from "@/config/invitationConfig";

/**
 * Continuous auto-moving couple photo gallery with tap-to-zoom swipeable lightbox.
 */
export function CoupleGallery() {
  const photos = INVITATION_CONFIG.media.coupleGallery;
  const [paused, setPaused] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const touchStartXRef = useRef(0);
  const touchStartYRef = useRef(0);

  const isOpen = activeIndex !== null;

  const closeLightbox = useCallback(() => {
    setActiveIndex(null);
    setPaused(false);
  }, []);

  const showPrevious = useCallback(() => {
    setActiveIndex((current) =>
      current === null ? 0 : (current - 1 + photos.length) % photos.length,
    );
  }, [photos.length]);

  const showNext = useCallback(() => {
    setActiveIndex((current) =>
      current === null ? 0 : (current + 1) % photos.length,
    );
  }, [photos.length]);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") showPrevious();
      if (event.key === "ArrowRight") showNext();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, closeLightbox, showPrevious, showNext]);

  if (photos.length === 0) return null;

  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;

  const handleLightboxPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    touchStartXRef.current = event.clientX;
    touchStartYRef.current = event.clientY;
  };

  const handleLightboxPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const deltaX = touchStartXRef.current - event.clientX;
    const deltaY = touchStartYRef.current - event.clientY;
    if (Math.abs(deltaX) >= 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX > 0) showNext();
      else showPrevious();
    }
  };

  return (
    <section
      id="couple"
      className="gallery-section couple-gallery-section section-pad"
      aria-label="Couple Gallery"
    >
      <div className="section-shell">
        <header className="section-heading reveal">
          <span className="eyebrow">Dheeraj ❤️ Gitanjali</span>
          <h2>Moments, softly held</h2>
          <span className="ornament" aria-hidden="true">
            <i />
          </span>
        </header>
      </div>

      <div className="reveal">
        <div
          className={`couple-marquee${paused || isOpen ? " is-paused" : ""}`}
          onPointerDown={() => setPaused(true)}
          onPointerUp={() => setPaused(false)}
          onPointerCancel={() => setPaused(false)}
          onPointerLeave={() => setPaused(false)}
        >
          <div className="couple-marquee-track">
            {[0, 1].map((copyIndex) => (
              <div
                key={copyIndex}
                className="couple-marquee-group"
                aria-hidden={copyIndex === 1 ? "true" : undefined}
              >
                {photos.map((photo, index) => (
                  <figure
                    key={`${copyIndex}-${photo.src}`}
                    className="couple-card"
                  >
                    <button
                      type="button"
                      className="couple-card-button"
                      tabIndex={copyIndex === 1 ? -1 : 0}
                      aria-label={
                        copyIndex === 0
                          ? `View photo ${index + 1}: ${photo.alt}`
                          : undefined
                      }
                      onClick={() => setActiveIndex(index)}
                    >
                      <div className="couple-card-inner">
                        <img
                          src={photo.src}
                          alt={copyIndex === 0 ? photo.alt : ""}
                          loading={copyIndex === 0 && index < 3 ? "eager" : "lazy"}
                        />
                      </div>
                    </button>
                  </figure>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {activePhoto && activeIndex !== null && (
        <div
          className="couple-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Couple photo viewer"
        >
          <div
            className="couple-lightbox-backdrop"
            onClick={closeLightbox}
          />

          <button
            type="button"
            className="couple-lightbox-close"
            aria-label="Close photo viewer"
            onClick={closeLightbox}
          >
            ×
          </button>

          <button
            type="button"
            className="couple-lightbox-nav couple-lightbox-prev"
            aria-label="Previous photo"
            onClick={showPrevious}
          >
            ‹
          </button>

          <div
            className="couple-lightbox-stage"
            onPointerDown={handleLightboxPointerDown}
            onPointerUp={handleLightboxPointerUp}
          >
            <div className="couple-lightbox-frame">
              <img src={activePhoto.src} alt={activePhoto.alt} />
            </div>
            <div className="couple-lightbox-caption">
              <span>{activePhoto.alt}</span>
              <small>
                {activeIndex + 1} / {photos.length}
              </small>
            </div>
          </div>

          <button
            type="button"
            className="couple-lightbox-nav couple-lightbox-next"
            aria-label="Next photo"
            onClick={showNext}
          >
            ›
          </button>
        </div>
      )}
    </section>
  );
}
