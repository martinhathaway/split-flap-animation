export interface TimingOptions {
  stepGapMs?: number;
  flapStaggerMs?: number;
  rowStaggerMs?: number;
  flipDurationMinMs?: number;
  flipDurationMaxMs?: number;
  tipDurationMs?: number;
  minFallDurationMs?: number;
}

export interface ResolvedTiming {
  stepGapMs: number;
  flapStaggerMs: number;
  rowStaggerMs: number;
  flipDurationMinMs: number;
  flipDurationMaxMs: number;
  tipDurationMs: number;
  minFallDurationMs: number;
}

export const DEFAULT_TIMING: ResolvedTiming = {
  stepGapMs: 3,
  flapStaggerMs: 30,
  rowStaggerMs: 15,
  flipDurationMinMs: 13,
  flipDurationMaxMs: 200,
  tipDurationMs: 64,
  minFallDurationMs: 18,
};

export function resolveTiming(options: TimingOptions = {}): ResolvedTiming {
  return {
    ...DEFAULT_TIMING,
    ...options,
    rowStaggerMs:
      options.rowStaggerMs ??
      (options.flapStaggerMs !== undefined
        ? options.flapStaggerMs / 2
        : DEFAULT_TIMING.rowStaggerMs),
  };
}

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Split one requested flip into a tip and a fall that sum to `durationMs`.
 * The tip keeps its share of `tipDurationMs / flipDurationMaxMs`.
 * `minFallDurationMs` applies only when the requested duration can still
 * leave at least 1ms for the tip.
 */
export function splitFlipDuration(
  durationMs: number,
  timing: Pick<
    ResolvedTiming,
    "tipDurationMs" | "minFallDurationMs" | "flipDurationMaxMs"
  > = DEFAULT_TIMING,
): { tipMs: number; fallMs: number } {
  const total = Math.max(0, Math.round(durationMs));
  if (total === 0) {
    return { tipMs: 0, fallMs: 0 };
  }

  const reference = Math.max(timing.flipDurationMaxMs, 1);
  const tipRatio = Math.min(
    0.85,
    Math.max(0, timing.tipDurationMs) / reference,
  );
  let tipMs = Math.round(total * tipRatio);
  let fallMs = total - tipMs;

  const minFall = timing.minFallDurationMs;
  if (minFall > 0 && fallMs < minFall && total - minFall >= 1) {
    fallMs = minFall;
    tipMs = total - fallMs;
  }

  if (tipMs < 0) {
    tipMs = 0;
    fallMs = total;
  }

  return { tipMs, fallMs };
}

export function getSpeedFactor(progress: number): number {
  if (progress <= 0.5) {
    const t = progress * 2;
    return t ** 0.45;
  }

  return Math.sin(progress * Math.PI) ** 2;
}

export function getFlipTiming(
  stepIndex: number,
  totalSteps: number,
  timing: Pick<
    ResolvedTiming,
    "flipDurationMinMs" | "flipDurationMaxMs"
  > = DEFAULT_TIMING,
): { durationMs: number; easing: string } {
  const { flipDurationMinMs, flipDurationMaxMs } = timing;

  if (totalSteps <= 1) {
    return { durationMs: flipDurationMaxMs, easing: "ease-in-out" };
  }

  const progress = stepIndex / (totalSteps - 1);
  const speedFactor = getSpeedFactor(progress);
  const durationMs = Math.round(
    flipDurationMaxMs - (flipDurationMaxMs - flipDurationMinMs) * speedFactor,
  );

  let easing = "linear";
  if (progress < 0.3) {
    easing = "ease-in";
  } else if (progress > 0.7) {
    easing = "ease-out";
  }

  return { durationMs, easing };
}

export function getFlapStaggerDelay(
  rowIndex: number,
  flapIndex: number,
  timing: Pick<
    ResolvedTiming,
    "flapStaggerMs" | "rowStaggerMs"
  > = DEFAULT_TIMING,
): number {
  return flapIndex * timing.flapStaggerMs + rowIndex * timing.rowStaggerMs;
}
