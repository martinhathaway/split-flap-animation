import { describe, expect, it } from "vitest";
import {
  BLANK,
  DEFAULT_CHARSET,
  nextChar,
  padText,
  stepsToTarget,
} from "../src/charset.js";

describe("padText", () => {
  it("uppercases and pads to width", () => {
    expect(padText("hi", 5)).toBe("HI   ");
  });

  it("truncates when longer than width", () => {
    expect(padText("TOOLONG", 4)).toBe("TOOL");
  });
});

describe("nextChar", () => {
  it("steps through the default charset", () => {
    expect(nextChar(BLANK)).toBe("A");
    expect(nextChar("A")).toBe("B");
    expect(nextChar("Z")).toBe("1");
    expect(nextChar("0")).toBe(BLANK);
  });

  it("falls back to the first charset character for unknowns", () => {
    expect(nextChar("?", "ABC")).toBe("A");
  });
});

describe("stepsToTarget", () => {
  it("returns 0 when already at the target", () => {
    expect(stepsToTarget("A", "A")).toBe(0);
  });

  it("counts forward distance in the charset", () => {
    expect(stepsToTarget("A", "C")).toBe(2);
    expect(stepsToTarget("Z", "A")).toBe(stepsToTarget("Z", BLANK) + 1);
  });

  it("wraps from the end of the charset", () => {
    const last = DEFAULT_CHARSET.at(-1)!;
    expect(stepsToTarget(last, BLANK)).toBe(1);
  });
});
