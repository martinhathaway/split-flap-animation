import {
  BLANK,
  DEFAULT_CHARSET,
  nextChar,
  padText,
  stepsToTarget,
} from "./charset.js";
import { createFlap, type Flap, type FlapOptions } from "./flap.js";
import { prefersReducedMotion } from "./motion.js";
import {
  delay,
  getFlapStaggerDelay,
  getFlipTiming,
  resolveTiming,
  type TimingOptions,
} from "./timing.js";

export interface FlipToTextOptions extends TimingOptions {
  /** Character set used when stepping. Defaults to A–Z and 0–9. */
  charset?: string;
  /** Row index used for vertical stagger across a multi-row board. */
  rowIndex?: number;
}

function countSteps(from: string, to: string, charset: string): number {
  if (from === to || !charset.includes(to)) {
    return 0;
  }

  if (!charset.includes(from)) {
    const entry = charset[0] ?? BLANK;
    if (entry === to) {
      return 1;
    }
    return 1 + stepsToTarget(entry, to, charset);
  }

  return stepsToTarget(from, to, charset);
}

function displayName(text: string): string {
  return text.trim() === "" ? "blank" : text;
}

/**
 * Animate a sequence of flaps to spell `text` (padded/truncated to flap count).
 * Each flap runs on its own timeline after a single stagger delay.
 */
export async function flipToText(
  flaps: Flap[],
  text: string,
  options: FlipToTextOptions = {},
): Promise<void> {
  const charset = options.charset ?? DEFAULT_CHARSET;
  const timing = resolveTiming(options);
  const rowIndex = options.rowIndex ?? 0;
  const targets = padText(text, flaps.length, BLANK, charset).split("");

  if (prefersReducedMotion()) {
    flaps.forEach((flap, index) => {
      flap.setChar(targets[index]!);
    });
    return;
  }

  await Promise.all(
    flaps.map(async (flap, index) => {
      const target = targets[index]!;

      if (!charset.includes(target)) {
        flap.setChar(target);
        return;
      }

      if (flap.getChar() === target) {
        return;
      }

      const stagger = getFlapStaggerDelay(rowIndex, index, timing);
      if (stagger > 0) {
        await delay(stagger);
      }

      const totalSteps = Math.max(
        countSteps(flap.getChar(), target, charset),
        1,
      );
      const maxSteps = Math.max(charset.length, 1) + 2;
      let stepIndex = 0;

      while (flap.getChar() !== target && stepIndex < maxSteps) {
        const current = flap.getChar();
        const { durationMs, easing } = getFlipTiming(
          stepIndex,
          totalSteps,
          timing,
        );
        stepIndex += 1;
        await flap.flipTo(nextChar(current, charset), durationMs, easing);

        if (flap.getChar() !== target && timing.stepGapMs > 0) {
          await delay(timing.stepGapMs);
        }
      }

      if (flap.getChar() !== target) {
        flap.setChar(target);
      }
    }),
  );
}

export interface SplitFlapOptions extends FlapOptions {
  /** Number of character flaps. */
  length: number;
  /** Initial text (padded/truncated to `length`). */
  text?: string;
  /** Extra class names on the flaps container. */
  className?: string;
}

export interface SplitFlapDisplay {
  readonly element: HTMLElement;
  readonly flaps: Flap[];
  getText(): string;
  setText(text: string, options?: FlipToTextOptions): Promise<void>;
}

/**
 * Create a horizontal strip of split-flap cells that can animate to new text.
 */
export function createSplitFlap(options: SplitFlapOptions): SplitFlapDisplay {
  const {
    length,
    text = "",
    className = "",
    charset = DEFAULT_CHARSET,
  } = options;
  const initial = padText(text, length, BLANK, charset);
  const element = document.createElement("div");
  element.className = ["split-flap", className].filter(Boolean).join(" ");
  element.setAttribute("role", "img");

  const flapOptions: FlapOptions = { ...options, charset };
  const flaps: Flap[] = [];
  const syncLabel = () => {
    element.setAttribute(
      "aria-label",
      displayName(flaps.map((flap) => flap.getChar()).join("")),
    );
  };

  for (const char of initial.split("")) {
    const flap = createFlap(char, flapOptions);
    flap.element.setAttribute("aria-hidden", "true");

    const setChar = flap.setChar;
    const flipTo = flap.flipTo;
    flap.setChar = (next) => {
      setChar(next);
      syncLabel();
    };
    flap.flipTo = (toChar, durationMs, easing) =>
      flipTo(toChar, durationMs, easing).then(() => {
        syncLabel();
      });

    element.appendChild(flap.element);
    flaps.push(flap);
  }

  syncLabel();

  return {
    element,
    flaps,
    getText: () => flaps.map((flap) => flap.getChar()).join(""),
    setText: (nextText, flipOptions = {}) =>
      flipToText(flaps, nextText, { charset, ...options, ...flipOptions }),
  };
}
