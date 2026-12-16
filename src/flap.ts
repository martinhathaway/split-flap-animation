import { BLANK, DEFAULT_CHARSET, resolveGlyph } from "./charset.js";
import { prefersReducedMotion } from "./motion.js";
import {
  resolveTiming,
  splitFlipDuration,
  type ResolvedTiming,
  type TimingOptions,
} from "./timing.js";

export interface FlapOptions extends TimingOptions {
  /** Character set used when stepping through glyphs. Defaults to A–Z and 0–9. */
  charset?: string;
}

export interface Flap {
  readonly element: HTMLElement;
  getChar(): string;
  setChar(char: string): void;
  flipTo(toChar: string, durationMs?: number, easing?: string): Promise<void>;
}

function flapName(char: string): string {
  return char === BLANK ? "blank" : char;
}

function setFlapChar(
  parts: {
    element: HTMLElement;
    staticTop: HTMLElement;
    staticBottom: HTMLElement;
    flipperFront: HTMLElement;
    flipperBack: HTMLElement;
  },
  char: string,
): void {
  const isBlank = char === BLANK;
  parts.element.classList.toggle("flap--blank", isBlank);
  parts.element.setAttribute("aria-label", flapName(char));

  const display = isBlank ? "" : char;
  parts.staticTop.textContent = display;
  parts.staticBottom.textContent = display;
  parts.flipperFront.textContent = display;
  parts.flipperBack.textContent = display;
}

export function createFlap(
  char: string = BLANK,
  options: FlapOptions = {},
): Flap {
  const charset = options.charset ?? DEFAULT_CHARSET;
  const timing: ResolvedTiming = resolveTiming(options);

  const flap = document.createElement("div");
  flap.className = "flap";
  flap.setAttribute("role", "img");
  flap.innerHTML = `
    <div class="flap-half flap-static flap-top" aria-hidden="true">
      <span class="flap-char"></span>
    </div>
    <div class="flap-half flap-static flap-bottom" aria-hidden="true">
      <span class="flap-char"></span>
    </div>
    <div class="flap-flipper" aria-hidden="true">
      <div class="flap-face flap-face-front">
        <span class="flap-char"></span>
      </div>
      <div class="flap-face flap-face-back">
        <span class="flap-char"></span>
      </div>
    </div>
    <div class="flap-divider" aria-hidden="true"></div>
  `;

  const flipper = flap.querySelector(".flap-flipper") as HTMLElement;
  const staticTop = flap.querySelector(
    ".flap-static.flap-top .flap-char",
  ) as HTMLElement;
  const staticBottom = flap.querySelector(
    ".flap-static.flap-bottom .flap-char",
  ) as HTMLElement;
  const flipperFront = flap.querySelector(
    ".flap-face-front .flap-char",
  ) as HTMLElement;
  const flipperBack = flap.querySelector(
    ".flap-face-back .flap-char",
  ) as HTMLElement;

  const parts = {
    element: flap,
    staticTop,
    staticBottom,
    flipperFront,
    flipperBack,
  };
  let isFlipping = false;
  let currentChar = resolveGlyph(char, charset);

  setFlapChar(parts, currentChar);

  const api: Flap = {
    element: flap,
    getChar: () => currentChar,
    setChar: (next: string) => {
      currentChar = next;
      setFlapChar(parts, next);
    },
    flipTo: (
      toChar,
      durationMs = timing.flipDurationMaxMs,
      easing = "ease-in",
    ) => {
      const fromChar = currentChar;

      if (isFlipping || fromChar === toChar) {
        return Promise.resolve();
      }

      if (prefersReducedMotion()) {
        currentChar = toChar;
        setFlapChar(parts, toChar);
        return Promise.resolve();
      }

      isFlipping = true;

      const fromDisplay = fromChar === BLANK ? "" : fromChar;
      const toDisplay = toChar === BLANK ? "" : toChar;

      if (fromChar === BLANK) {
        flap.classList.remove("flap--blank");
      }
      flipperFront.textContent = fromDisplay;
      flipperBack.textContent = toDisplay;
      staticTop.textContent = toDisplay;

      flipper.getAnimations().forEach((animation) => animation.cancel());
      flipper.style.transform = "rotateX(0deg)";

      const { tipMs, fallMs } = splitFlipDuration(durationMs, timing);

      const tipAnimation = flipper.animate(
        [{ transform: "rotateX(0deg)" }, { transform: "rotateX(-90deg)" }],
        { duration: tipMs, easing: "ease-in", fill: "forwards" },
      );

      return tipAnimation.finished
        .then(
          () =>
            flipper.animate(
              [
                { transform: "rotateX(-90deg)" },
                { transform: "rotateX(-180deg)" },
              ],
              { duration: fallMs, easing, fill: "forwards" },
            ).finished,
        )
        .then(() => {
          flipper.getAnimations().forEach((animation) => animation.cancel());
          flipper.style.transform = "";
          currentChar = toChar;
          setFlapChar(parts, toChar);
          isFlipping = false;
        })
        .catch(() => {
          flipper.getAnimations().forEach((animation) => animation.cancel());
          flipper.style.transform = "";
          currentChar = toChar;
          setFlapChar(parts, toChar);
          isFlipping = false;
        });
    },
  };

  return api;
}
