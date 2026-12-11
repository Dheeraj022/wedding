"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { INVITATION_CONFIG } from "@/config/invitationConfig";
import { createPetalShower } from "@/lib/petalShower";

/**
 * Interactive scratch-to-reveal date card matching the original canvas foil
 * texture, glitter, and threshold reveal behavior.
 */
export function ScratchCard() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const revealedRef = useRef(false);
  const cleanupPetalRef = useRef<(() => void) | null>(null);
  const [revealed, setRevealed] = useState(false);

  const prepareCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (revealedRef.current || !canvas || !canvas.isConnected) return;

    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return;

    canvas.width = Math.round(rect.width * ratio);
    canvas.height = Math.round(rect.height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);

    const width = rect.width;
    const height = rect.height;
    const { theme } = INVITATION_CONFIG;

    const gradient = context.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, theme.ivory);
    gradient.addColorStop(0.45, theme.lavender);
    gradient.addColorStop(0.72, theme.lavender);
    gradient.addColorStop(1, theme.mauve);

    context.globalCompositeOperation = "source-over";
    context.globalAlpha = 1;
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);

    const shimmer = context.createLinearGradient(0, 0, width, height);
    shimmer.addColorStop(0, "rgba(255,255,255,0)");
    shimmer.addColorStop(0.35, "rgba(228,218,205,0.08)");
    shimmer.addColorStop(0.5, "rgba(255,255,255,0.13)");
    shimmer.addColorStop(0.65, "rgba(216,199,181,0.07)");
    shimmer.addColorStop(1, "rgba(255,255,255,0)");

    context.fillStyle = shimmer;
    context.fillRect(0, 0, width, height);

    const glitterCount = Math.min(1100, Math.round((width * height) / 120));
    for (let i = 0; i < glitterCount; i += 1) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const size = 0.25 + Math.random() * 1.15;
      const brightness = 0.15 + Math.random() * 0.55;

      context.globalAlpha = brightness;
      context.fillStyle = Math.random() > 0.18 ? theme.champagne : theme.ivory;
      context.beginPath();
      context.arc(x, y, size, 0, Math.PI * 2);
      context.fill();
    }

    const sparkleCount = Math.max(20, Math.round(width / 12));
    for (let i = 0; i < sparkleCount; i += 1) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const size = 1 + Math.random() * 2.1;

      context.globalAlpha = 0.3 + Math.random() * 0.5;
      context.strokeStyle = Math.random() > 0.25 ? theme.champagne : theme.ivory;
      context.lineWidth = 0.55;

      context.beginPath();
      context.moveTo(x - size, y);
      context.lineTo(x + size, y);
      context.moveTo(x, y - size);
      context.lineTo(x, y + size);
      context.stroke();
    }

    for (let i = 0; i < 350; i += 1) {
      const x = Math.random() * width;
      const y = Math.random() * height;

      context.globalAlpha = 0.06 + Math.random() * 0.1;
      context.fillStyle = theme.ivory;
      context.fillRect(
        x,
        y,
        Math.random() * 0.7 + 0.15,
        Math.random() * 0.7 + 0.15,
      );
    }

    context.globalAlpha = 1;
    context.globalCompositeOperation = "destination-out";
    context.lineCap = "round";
    context.lineJoin = "round";
    context.lineWidth = 42;
  }, []);

  useEffect(() => {
    prepareCanvas();
    window.addEventListener("resize", prepareCanvas);
    return () => {
      window.removeEventListener("resize", prepareCanvas);
      cleanupPetalRef.current?.();
    };
  }, [prepareCanvas]);

  const finishReveal = useCallback(() => {
    if (revealedRef.current) return;
    revealedRef.current = true;
    drawingRef.current = false;
    setRevealed(true);
    cleanupPetalRef.current = createPetalShower();
  }, []);

  const getPointerPosition = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  };

  const getScratchCompletion = (
    context: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
  ) => {
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let transparentSamples = 0;
    let totalSamples = 0;

    for (let alphaIndex = 3; alphaIndex < pixels.length; alphaIndex += 64) {
      totalSamples += 1;
      if (pixels[alphaIndex] < 30) transparentSamples += 1;
    }

    return transparentSamples / totalSamples;
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (revealedRef.current || !canvas) return;

    drawingRef.current = true;
    canvas.setPointerCapture(event.pointerId);

    const position = getPointerPosition(event);
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return;

    context.beginPath();
    context.moveTo(position.x, position.y);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!drawingRef.current || revealedRef.current || !canvas) return;

    const position = getPointerPosition(event);
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return;

    context.lineTo(position.x, position.y);
    context.stroke();

    if (getScratchCompletion(context, canvas) > 0.42) {
      finishReveal();
    }
  };

  const stopDrawing = () => {
    drawingRef.current = false;
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLCanvasElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      finishReveal();
    }
  };

  return (
    <section id="date" className="scratch-section section-pad">
      <div className="section-shell">
        <header className="section-heading reveal">
          <span className="eyebrow">Save the Wedding Date</span>
          <h2 id="scratchHeading">
            {revealed ? "Dheeraj ❤️ Gitanjali" : "Scratch to Reveal"}
          </h2>
          <span className="ornament" aria-hidden="true">
            <i />
          </span>
        </header>

        <div className="scratch-frame-shell reveal">
          <img
            src="/assets/images/scratch-frame.webp"
            alt=""
            className="scratch-frame-overlay"
            aria-hidden="true"
          />

          <div
            id="scratchCard"
            className={`scratch-wrap${revealed ? " is-revealed is-visible" : ""}`}
          >
            <div className="date-reveal" aria-live="polite">
              <span className="date-kicker">Wedding of Dheeraj and Gitanjali</span>
              <strong className="date-main">{INVITATION_CONFIG.wedding.date}</strong>
              <div className="date-day">
                <span>{INVITATION_CONFIG.wedding.day}</span>{" "}
                <a aria-hidden="true">⬩</a>{" "}
                <span>{INVITATION_CONFIG.wedding.venue}</span>
              </div>
            </div>

            {!revealed && (
              <canvas
                ref={canvasRef}
                id="scratchCanvas"
                className="scratch-canvas"
                role="button"
                tabIndex={0}
                aria-label="Scratch to reveal the wedding date of Dheeraj and Gitanjali. Press Enter to reveal."
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={stopDrawing}
                onPointerCancel={stopDrawing}
                onKeyDown={handleKeyDown}
              />
            )}
          </div>
        </div>

        <p id="scratchNote" className="scratch-note reveal">
          {revealed
            ? "Reception on 3 February 2027 at Yadhuvanshi Farm House."
            : "Use your finger or cursor to uncover the wedding date."}
        </p>
      </div>
    </section>
  );
}
