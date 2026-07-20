import { afterEach, describe, expect, it, vi } from "vitest";
import { createFlap } from "../src/flap.js";
import { createSplitFlap, flipToText } from "../src/display.js";
import * as motion from "../src/motion.js";

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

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
});

describe("flipToText", () => {
  it("writes the padded target across flaps without animation when reduced", async () => {
    vi.spyOn(motion, "prefersReducedMotion").mockReturnValue(true);
    const flaps = ["A", "B", "C"].map((char) => createFlap(char));
    await flipToText(flaps, "Z");
    expect(flaps.map((flap) => flap.getChar()).join("")).toBe("Z  ");
  });
});
