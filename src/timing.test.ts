import { describe, expect, it } from "vitest";
import {
  DEFAULT_TIMING,
  getFlapStaggerDelay,
  getFlipTiming,
  getSpeedFactor,
  resolveTiming,
} from "../src/timing.js";

describe("resolveTiming", () => {
  it("uses defaults when no options are provided", () => {
    expect(resolveTiming()).toEqual(DEFAULT_TIMING);
  });

  it("derives row stagger from flap stagger when row stagger is omitted", () => {
    expect(resolveTiming({ flapStaggerMs: 40 }).rowStaggerMs).toBe(20);
  });

  it("keeps an explicit row stagger", () => {
    expect(
      resolveTiming({ flapStaggerMs: 40, rowStaggerMs: 7 }).rowStaggerMs,
    ).toBe(7);
  });
});

describe("getSpeedFactor", () => {
  it("peaks near the middle of the journey", () => {
    expect(getSpeedFactor(0)).toBe(0);
    expect(getSpeedFactor(0.5)).toBeGreaterThan(getSpeedFactor(0.1));
    expect(getSpeedFactor(0.5)).toBeGreaterThan(getSpeedFactor(0.9));
  });
});

describe("getFlipTiming", () => {
  it("uses the max duration for a single step", () => {
    expect(getFlipTiming(0, 1)).toEqual({
      durationMs: DEFAULT_TIMING.flipDurationMaxMs,
      easing: "ease-in-out",
    });
  });

  it("shortens duration mid-spin and eases at the ends", () => {
    const start = getFlipTiming(0, 10);
    const middle = getFlipTiming(5, 10);
    const end = getFlipTiming(9, 10);

    expect(start.easing).toBe("ease-in");
    expect(middle.durationMs).toBeLessThan(start.durationMs);
    expect(end.easing).toBe("ease-out");
  });
});

describe("getFlapStaggerDelay", () => {
  it("combines flap and row stagger", () => {
    expect(getFlapStaggerDelay(2, 3)).toBe(
      3 * DEFAULT_TIMING.flapStaggerMs + 2 * DEFAULT_TIMING.rowStaggerMs,
    );
  });
});
