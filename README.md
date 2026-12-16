# Split-Flap Animation

A lightweight JavaScript library for **split-flap display animations** — the mechanical Solari-style boards you see in airports and railway stations.

[![CI](https://github.com/martinhathaway/split-flap-animation/actions/workflows/ci.yml/badge.svg)](https://github.com/martinhathaway/split-flap-animation/actions/workflows/ci.yml)
[![Live demo](https://img.shields.io/badge/demo-live-brightgreen)](https://martinhathaway.github.io/split-flap-animation/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

[**Live demo →**](https://martinhathaway.github.io/split-flap-animation/)

![Split-flap departures board demo](./docs/demo.png)

## Install

```bash
npm install split-flap-animation
```

> Not published to npm yet — until `0.1.0` ships, clone the repo or link locally with `npm link`.

## Quickstart

```js
import { createSplitFlap } from "split-flap-animation";
import "split-flap-animation/styles.css";

const display = createSplitFlap({
  length: 12,
  text: "HELLO WORLD",
});

document.body.appendChild(display.element);

// Animate to a new message
await display.setText("GATE B42");
```

## API

### `createSplitFlap(options)`

Creates a horizontal strip of flap cells.

| Option      | Type      | Default              | Description                                                                |
| ----------- | --------- | -------------------- | -------------------------------------------------------------------------- |
| `length`    | `number`  | —                    | Number of character flaps (required)                                       |
| `text`      | `string`  | `''`                 | Initial text (padded/truncated to `length`)                                |
| `className` | `string`  | `''`                 | Extra CSS classes on the container                                         |
| `charset`   | `string`  | A–Z, 0–9 + blank     | Glyphs the flaps can show. Other letters try uppercase, then become blank. |
| Timing      | see below | Solari-like defaults | Flip speed and stagger                                                     |

Returns a `SplitFlapDisplay`:

- `element` — mount this in the DOM
- `flaps` — underlying `Flap` instances
- `getText()` / `setText(text, options?)` — read or animate text

### `createFlap(char?, options?)`

Creates a single flap cell. Useful when you want full control of layout.

### `flipToText(flaps, text, options?)`

Animates an array of flaps to spell `text` (with stagger). Use this when several displays share one coordinated flip (e.g. flight + destination on one row).

### Timing options

Shared by the helpers above:

| Option              | Default | Description                                                    |
| ------------------- | ------- | -------------------------------------------------------------- |
| `stepGapMs`         | `3`     | Pause between flip steps                                       |
| `flapStaggerMs`     | `30`    | Delay between adjacent flaps                                   |
| `rowStaggerMs`      | `15`    | Extra delay per board row                                      |
| `flipDurationMinMs` | `13`    | Fastest mid-spin flip. This is the total length of that flip.  |
| `flipDurationMaxMs` | `200`   | Slowest start/end flip. This is the total length of that flip. |
| `tipDurationMs`     | `64`    | Tip length at the slowest flip. Shorter flips scale it down.   |
| `minFallDurationMs` | `18`    | Minimum fall length, used only when it still fits in the flip. |

`flipDurationMinMs` and `flipDurationMaxMs` are the full time of one flap turn (tip plus fall). A character the charset cannot show becomes a blank, and the animation still resolves.

## Styles

Import the bundled stylesheet, then optionally override CSS variables on a parent:

```css
.my-board {
  --flap-width: 3.5rem;
  --flap-height: 4.375rem;
  --flap-gap: 0.2rem;
  --flap-bg: #1a1a1a;
  --flap-text: #e8b923;
}
```

## Accessibility

- Each flap exposes one accessible name. The split faces are hidden from assistive technology.
- A strip exposes the full text as a single name and hides its flaps from the accessibility tree.
- Flips respect `prefers-reduced-motion: reduce` (instant character updates, no spin).
- The demo announces the board through a polite live region. Next departures and pause are buttons.

## Browser support

Modern browsers with **ES modules** and the **Web Animations API** (Chrome, Firefox, Safari, Edge — current versions).

## Development

```bash
npm install
npm run dev          # demo with hot reload
npm run build        # library → dist/
npm run build:demo   # static demo → demo-dist/
npm run typecheck
npm test
npm run lint
npm run format
```

## Community

- [Contributing](./CONTRIBUTING.md)
- [Changelog](./CHANGELOG.md)
- [Security policy](./SECURITY.md)
- [Code of Conduct](./CODE_OF_CONDUCT.md)

## License

[MIT](./LICENSE) © Martin Hathaway
