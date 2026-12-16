export {
  BLANK,
  DEFAULT_CHARSET,
  nextChar,
  padText,
  resolveGlyph,
  stepsToTarget,
} from "./charset.js";

export {
  DEFAULT_TIMING,
  delay,
  getFlapStaggerDelay,
  getFlipTiming,
  getSpeedFactor,
  resolveTiming,
} from "./timing.js";
export type { ResolvedTiming, TimingOptions } from "./timing.js";

export { createFlap } from "./flap.js";
export type { Flap, FlapOptions } from "./flap.js";

export { prefersReducedMotion } from "./motion.js";

export { createSplitFlap, flipToText } from "./display.js";
export type {
  FlipToTextOptions,
  SplitFlapDisplay,
  SplitFlapOptions,
} from "./display.js";
