import {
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

/**
 * Animate a sequence of flaps to spell `text` (padded/truncated to flap count).
 */
export async function flipToText(
  flaps: Flap[],
  text: string,
  options: FlipToTextOptions = {},
): Promise<void> {
  const charset = options.charset ?? DEFAULT_CHARSET;
  const timing = resolveTiming(options);
  const rowIndex = options.rowIndex ?? 0;
  const targetText = padText(text, flaps.length);
  const targets = targetText.split("");

  if (prefersReducedMotion()) {
    flaps.forEach((flap, index) => {
      flap.setChar(targets[index]!);
    });
    return;
  }

  const journeys = flaps.map((flap, index) => ({
    totalSteps: stepsToTarget(flap.getChar(), targets[index]!, charset),
    currentStep: 0,
  }));

  while (flaps.some((flap, index) => flap.getChar() !== targets[index])) {
    await Promise.all(
      flaps.map((flap, index) => {
        const current = flap.getChar();
        const target = targets[index]!;
        const journey = journeys[index]!;

        if (current === target) {
          return Promise.resolve();
        }

        const { durationMs, easing } = getFlipTiming(
          journey.currentStep,
          journey.totalSteps,
          timing,
        );
        journey.currentStep += 1;

        return delay(getFlapStaggerDelay(rowIndex, index, timing)).then(() =>
          flap.flipTo(nextChar(current, charset), durationMs, easing),
        );
      }),
    );

    await delay(timing.stepGapMs);
  }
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
  const initial = padText(text, length);
  const element = document.createElement("div");
  element.className = ["split-flap", className].filter(Boolean).join(" ");

  const flapOptions: FlapOptions = { ...options, charset };
  const flaps = initial.split("").map((char) => {
    const flap = createFlap(char, flapOptions);
    element.appendChild(flap.element);
    return flap;
  });

  return {
    element,
    flaps,
    getText: () => flaps.map((flap) => flap.getChar()).join(""),
    setText: (nextText, flipOptions = {}) =>
      flipToText(flaps, nextText, { charset, ...options, ...flipOptions }),
  };
}
