"use client";

import { useState } from "react";
import { INVITATION_CONFIG } from "@/config/invitationConfig";

/**
 * Continuous auto-moving couple photo gallery using images from /public/media/Couple.
 */
export function CoupleGallery() {
  const photos = INVITATION_CONFIG.media.coupleGallery;
  const [paused, setPaused] = useState(false);

  if (photos.length === 0) return null;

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

      <div
        className={`couple-marquee reveal${paused ? " is-paused" : ""}`}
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
                  <div className="couple-card-inner">
                    <img
                      src={photo.src}
                      alt={copyIndex === 0 ? photo.alt : ""}
                      loading={copyIndex === 0 && index < 3 ? "eager" : "lazy"}
                    />
                  </div>
                </figure>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
