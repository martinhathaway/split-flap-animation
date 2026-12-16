import { describe, expect, it } from "vitest";
import {
  DEFAULT_TIMING,
  getFlapStaggerDelay,
  getFlipTiming,
  getSpeedFactor,
  resolveTiming,
  splitFlipDuration,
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

describe("splitFlipDuration", () => {
  it("keeps the default slow flip as a 64ms tip and a 136ms fall", () => {
    expect(splitFlipDuration(DEFAULT_TIMING.flipDurationMaxMs)).toEqual({
      tipMs: DEFAULT_TIMING.tipDurationMs,
      fallMs: DEFAULT_TIMING.flipDurationMaxMs - DEFAULT_TIMING.tipDurationMs,
    });
  });

  it("makes a short flip last exactly as long as requested", () => {
    const split = splitFlipDuration(DEFAULT_TIMING.flipDurationMinMs);
    expect(split.tipMs + split.fallMs).toBe(DEFAULT_TIMING.flipDurationMinMs);
  });

  it("applies the fall floor only when the requested duration can hold it", () => {
    expect(splitFlipDuration(20)).toEqual({ tipMs: 2, fallMs: 18 });
  });
});

describe("getFlapStaggerDelay", () => {
  it("combines flap and row stagger", () => {
    expect(getFlapStaggerDelay(2, 3)).toBe(
      3 * DEFAULT_TIMING.flapStaggerMs + 2 * DEFAULT_TIMING.rowStaggerMs,
    );
  });
});
