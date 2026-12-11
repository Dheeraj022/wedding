export type PetalShowerMode = "hero" | "celebration";

interface Petal {
  element: HTMLElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  wind: number;
  sway: number;
  swaySpeed: number;
  swayPhase: number;
  rotation: number;
  rotationX: number;
  rotationY: number;
  spin: number;
  spinX: number;
  spinY: number;
  scale: number;
  baseOpacity: number;
  delay: number;
  lifetime: number;
}

const PETAL_SHAPES = [
  "80% 20% 70% 30% / 65% 35% 65% 35%",
  "70% 30% 85% 15% / 55% 45% 70% 30%",
  "90% 10% 60% 40% / 70% 30% 80% 20%",
  "60% 40% 75% 25% / 80% 20% 60% 40%",
];

const random = (min: number, max: number) => Math.random() * (max - min) + min;
const randomItem = <T,>(items: T[]): T =>
  items[Math.floor(Math.random() * items.length)];

/**
 * Spawns and animates a temporary petal shower overlay matching the original
 * invitation physics, colors, and timings.
 */
export function createPetalShower(
  { mode = "celebration" }: { mode?: PetalShowerMode } = {},
): () => void {
  if (
    typeof window === "undefined" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return () => undefined;
  }

  document.querySelector(".petal-shower")?.remove();

  const isHeroShower = mode === "hero";
  const shower = document.createElement("div");
  shower.className = `petal-shower${isHeroShower ? " petal-shower--hero" : ""}`;
  shower.setAttribute("aria-hidden", "true");

  const rootStyles = getComputedStyle(document.documentElement);
  const mauve = rootStyles.getPropertyValue("--mauve").trim() || "#8C6254";
  const lavender = rootStyles.getPropertyValue("--lavender").trim() || "#D8C7B5";
  const champagne = rootStyles.getPropertyValue("--champagne").trim() || "#AE845E";

  const colors = [mauve, lavender, mauve, lavender, mauve, champagne];

  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;

  const petalCount = isHeroShower
    ? Math.min(72, Math.max(50, Math.round(viewportWidth / 8)))
    : Math.min(60, Math.max(38, Math.round(viewportWidth / 9)));

  const petals: Petal[] = [];

  for (let index = 0; index < petalCount; index += 1) {
    const element = document.createElement("i");
    const size = isHeroShower ? random(7, 15) : random(7, 14);
    const x = random(-25, viewportWidth + 25);
    const y = random(-100, -25);
    const rotation = random(0, 360);
    const rotationX = random(0, 360);
    const rotationY = random(0, 360);
    const scale = random(0.65, 1.2);

    element.style.width = `${size}px`;
    element.style.height = `${size * random(1.2, 1.7)}px`;
    element.style.background = randomItem(colors);
    element.style.borderRadius = randomItem(PETAL_SHAPES);
    element.style.opacity = "0";
    element.style.transform = `
      translate3d(${x}px, ${y}px, 0)
      rotate(${rotation}deg)
      rotateX(${rotationX}deg)
      rotateY(${rotationY}deg)
      scale(${scale})
    `;

    shower.append(element);

    petals.push({
      element,
      x,
      y,
      vx: random(-30, 30),
      vy: random(65, 120),
      gravity: random(12, 26),
      wind: random(-8, 8),
      sway: random(15, 55),
      swaySpeed: random(1.4, 3.5),
      swayPhase: random(0, Math.PI * 2),
      rotation,
      rotationX,
      rotationY,
      spin: random(-220, 220),
      spinX: random(-190, 190),
      spinY: random(-260, 260),
      scale,
      baseOpacity: isHeroShower ? random(0.72, 0.98) : random(0.55, 0.9),
      delay: random(0, isHeroShower ? 500 : 700),
      lifetime: isHeroShower ? random(4300, 6200) : random(5800, 8600),
    });
  }

  const host = isHeroShower ? document.querySelector("#hero") : document.body;
  (host ?? document.body).append(shower);

  let startTime: number | null = null;
  let previousTime: number | null = null;
  let rafId = 0;

  function animate(currentTime: number) {
    if (startTime === null || previousTime === null) {
      startTime = currentTime;
      previousTime = currentTime;
    }

    const elapsed = currentTime - startTime;
    const delta = Math.min((currentTime - previousTime) / 1000, 0.032);
    previousTime = currentTime;

    petals.forEach((petal) => {
      if (elapsed < petal.delay) {
        petal.element.style.opacity = "0";
        return;
      }

      const age = elapsed - petal.delay;
      if (age >= petal.lifetime) {
        petal.element.style.display = "none";
        return;
      }

      const time = age / 1000;
      petal.vy += petal.gravity * delta;
      petal.vx += Math.sin(time * 0.75 + petal.swayPhase) * petal.wind * delta;
      petal.x += petal.vx * delta;
      petal.y += petal.vy * delta;
      petal.rotation += petal.spin * delta;
      petal.rotationX += petal.spinX * delta;
      petal.rotationY += petal.spinY * delta;

      const sway = Math.sin(time * petal.swaySpeed + petal.swayPhase) * petal.sway;
      const flutterY = Math.sin(time * petal.swaySpeed * 2.2 + petal.swayPhase) * 5;
      const flip =
        0.35 + Math.abs(Math.cos(time * petal.swaySpeed * 1.8 + petal.swayPhase)) * 0.65;

      const fadeInDuration = 250;
      let opacity = petal.baseOpacity * Math.min(1, age / fadeInDuration);

      const fadeStart = viewportHeight * 0.82;
      if (petal.y > fadeStart) {
        const bottomFade =
          1 - (petal.y - fadeStart) / (viewportHeight + 100 - fadeStart);
        opacity *= Math.max(0, bottomFade);
      }

      if (age > petal.lifetime * 0.82) {
        const lifeFade =
          1 - (age - petal.lifetime * 0.82) / (petal.lifetime * 0.18);
        opacity *= Math.max(0, lifeFade);
      }

      petal.element.style.opacity = String(Math.max(0, opacity));
      petal.element.style.transform = `
        translate3d(
          ${petal.x + sway}px,
          ${petal.y + flutterY}px,
          0
        )
        rotate(${petal.rotation}deg)
        rotateX(${petal.rotationX}deg)
        rotateY(${petal.rotationY}deg)
        scale(${petal.scale})
        scaleX(${flip})
      `;

      if (petal.y > viewportHeight + 120) {
        petal.element.style.display = "none";
      }
    });

    if (elapsed < (isHeroShower ? 7600 : 10000)) {
      rafId = requestAnimationFrame(animate);
    } else {
      shower.remove();
    }
  }

  rafId = requestAnimationFrame(animate);

  return () => {
    cancelAnimationFrame(rafId);
    shower.remove();
  };
}
