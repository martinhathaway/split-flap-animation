import { afterEach, describe, expect, it, vi } from "vitest";
import { createFlap } from "../src/flap.js";
import { createSplitFlap, flipToText } from "../src/display.js";
import * as motion from "../src/motion.js";

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
  document.body.replaceChildren();
});

function mockInstantFlips(): void {
  const proto = HTMLElement.prototype;
  proto.animate = () =>
    ({
      finished: Promise.resolve(),
      cancel() {},
    }) as unknown as Animation;
  proto.getAnimations = () => [];
}

describe("createFlap", () => {
  it("renders the initial character", () => {
    const flap = createFlap("A");
    document.body.appendChild(flap.element);
    expect(flap.getChar()).toBe("A");
    expect(flap.element.querySelector(".flap-char")?.textContent).toBe("A");
  });

  it("updates instantly when reduced motion is preferred", async () => {
    vi.spyOn(motion, "prefersReducedMotion").mockReturnValue(true);
    const flap = createFlap("A");
    await flap.flipTo("Z");
    expect(flap.getChar()).toBe("Z");
  });

  it("maps a lowercase initial character onto the default charset", () => {
    const flap = createFlap("a");
    expect(flap.getChar()).toBe("A");
  });

  it("exposes one accessible name and hides the split faces", () => {
    const flap = createFlap("A");
    expect(flap.element.getAttribute("role")).toBe("img");
    expect(flap.element.getAttribute("aria-label")).toBe("A");

    const faces = flap.element.querySelectorAll(".flap-char");
    expect(faces.length).toBeGreaterThan(1);
    for (const face of faces) {
      expect(face.closest("[aria-hidden='true']")).toBeTruthy();
    }
  });

  it("keeps the outgoing glyph visible until a flip to blank settles", async () => {
    mockInstantFlips();
    const flap = createFlap("A");
    const pending = flap.flipTo(" ");

    expect(flap.element.classList.contains("flap--blank")).toBe(false);
    expect(flap.element.getAttribute("aria-label")).toBe("A");
    expect(
      flap.element.querySelector(".flap-face-front .flap-char")?.textContent,
    ).toBe("A");

    await pending;
    expect(flap.getChar()).toBe(" ");
    expect(flap.element.classList.contains("flap--blank")).toBe(true);
    expect(flap.element.getAttribute("aria-label")).toBe("blank");
  });

  it("reveals the incoming glyph when leaving blank", async () => {
    mockInstantFlips();
    const flap = createFlap(" ");
    const pending = flap.flipTo("B");

    expect(flap.element.classList.contains("flap--blank")).toBe(false);
    expect(flap.element.getAttribute("aria-label")).toBe("blank");

    await pending;
    expect(flap.getChar()).toBe("B");
    expect(flap.element.classList.contains("flap--blank")).toBe(false);
    expect(flap.element.getAttribute("aria-label")).toBe("B");
  });
});

describe("createSplitFlap", () => {
  it("pads initial text to the configured length", () => {
    const display = createSplitFlap({ length: 5, text: "Hi" });
    expect(display.getText()).toBe("HI   ");
    expect(display.flaps).toHaveLength(5);
  });

  it("sets text instantly under reduced motion", async () => {
    vi.spyOn(motion, "prefersReducedMotion").mockReturnValue(true);
    const display = createSplitFlap({ length: 4, text: "AAAA" });
    await display.setText("BB");
    expect(display.getText()).toBe("BB  ");
  });

  it("exposes one accessible name for the strip", async () => {
    vi.spyOn(motion, "prefersReducedMotion").mockReturnValue(true);
    const display = createSplitFlap({ length: 4, text: "hi" });

    expect(display.element.getAttribute("role")).toBe("img");
    expect(display.element.getAttribute("aria-label")).toBe("HI  ");
    for (const flap of display.flaps) {
      expect(flap.element.getAttribute("aria-hidden")).toBe("true");
    }

    await display.setText("bye");
    expect(display.element.getAttribute("aria-label")).toBe("BYE ");
  });

  it("turns unknown characters into blanks and finishes", async () => {
    mockInstantFlips();
    vi.useFakeTimers();
    const display = createSplitFlap({ length: 4, text: "AAAA" });
    const pending = display.setText("AB!X");

    await vi.runAllTimersAsync();
    await pending;

    expect(display.getText()).toBe("AB X");
  });

  it("staggers each flap once, then lets it finish its own sequence", async () => {
    mockInstantFlips();
    vi.useFakeTimers();
    const display = createSplitFlap({
      length: 2,
      text: "AA",
      charset: "ABC",
    });
    const pending = display.setText("CC", {
      charset: "ABC",
      flapStaggerMs: 100,
      rowStaggerMs: 0,
      stepGapMs: 0,
    });

    await vi.advanceTimersByTimeAsync(0);
    expect(display.flaps[0]!.getChar()).toBe("C");
    expect(display.flaps[1]!.getChar()).toBe("A");

    await vi.advanceTimersByTimeAsync(100);
    expect(display.flaps[1]!.getChar()).toBe("C");
    await pending;
  });
});

describe("flipToText", () => {
  it("writes the padded target across flaps without animation when reduced", async () => {
    vi.spyOn(motion, "prefersReducedMotion").mockReturnValue(true);
    const flaps = ["A", "B", "C"].map((char) => createFlap(char));
    await flipToText(flaps, "Z");
    expect(flaps.map((flap) => flap.getChar()).join("")).toBe("Z  ");
  });
});
