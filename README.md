# Split-Flap Animation

A JavaScript library for split-flap display animations — the mechanical flap boards found in airports and railway stations.

## Status

Library API extracted into `src/` with a Vite-powered demo. Packaging and docs polish still in progress.

## Development

```bash
npm install
npm run dev
```

Build the publishable package:

```bash
npm run build
```

## Usage (preview)

```js
import { createSplitFlap } from 'split-flap-animation';
import 'split-flap-animation/styles.css';

const display = createSplitFlap({
  length: 12,
  text: 'HELLO WORLD',
});

document.body.appendChild(display.element);
await display.setText('GATE 42');
```
