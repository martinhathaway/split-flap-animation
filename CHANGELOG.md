# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- TypeScript library API (`createFlap`, `createSplitFlap`, `flipToText`)
- Bundled flap stylesheet (`split-flap-animation/styles.css`)
- Vite-powered departures-board demo with GitHub Pages deploy workflow
- Unit tests (Vitest), ESLint, Prettier, and CI workflow
- `prefers-reduced-motion` support and an autoplay pause control

### Fixed

- Characters outside the charset become blank, after an uppercase match, and the flip always resolves
- Each flap staggers once, then runs its own sequence
- A requested flip duration is the total of the tip and the fall
- Blanking keeps the outgoing glyph visible until the flap settles

### Changed

- Renamed project from Arrivals Board to Split-Flap Animation
- Flaps and strips expose a single accessible name. Split faces are hidden from assistive technology
- The demo advances from a Next departures button. The board summary is a polite live region
