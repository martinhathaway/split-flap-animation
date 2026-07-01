const board = document.querySelector('.board');

const words = [
  'ANNOUNCEMENT',
  'NOTIFICATION',
  'TRAINSTATION',
  'DEPARTURETIME',
  'ARRIVALBOARD',
];
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const pauseAfterWordMs = 2500;
const stepGapMs = 5;
const flapStaggerMs = 40;
const flipDurationMinMs = 18;
const flipDurationMaxMs = 270;
const tipDurationMs = 85;
const minFallDurationMs = 25;

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function nextChar(char) {
  const index = alphabet.indexOf(char);
  return alphabet[(index + 1) % alphabet.length];
}

function stepsToTarget(from, to) {
  if (from === to) {
    return 0;
  }

  const fromIndex = alphabet.indexOf(from);
  const toIndex = alphabet.indexOf(to);
  return (toIndex - fromIndex + alphabet.length) % alphabet.length;
}

function getSpeedFactor(progress) {
  if (progress <= 0.5) {
    const t = progress * 2;
    return t ** 0.45;
  }

  return Math.sin(progress * Math.PI) ** 2;
}

function getFlipTiming(stepIndex, totalSteps) {
  if (totalSteps <= 1) {
    return { durationMs: flipDurationMaxMs, easing: 'ease-in-out' };
  }

  const progress = stepIndex / (totalSteps - 1);
  const speedFactor = getSpeedFactor(progress);
  const durationMs = Math.round(
    flipDurationMaxMs - (flipDurationMaxMs - flipDurationMinMs) * speedFactor
  );

  let easing = 'linear';
  if (progress < 0.3) {
    easing = 'ease-in';
  } else if (progress > 0.7) {
    easing = 'ease-out';
  }

  return { durationMs, easing };
}

function createFlap(char) {
  const flap = document.createElement('div');
  flap.className = 'flap';
  flap.innerHTML = `
    <div class="flap-half flap-static flap-top">
      <span class="flap-char">${char}</span>
    </div>
    <div class="flap-half flap-static flap-bottom">
      <span class="flap-char">${char}</span>
    </div>
    <div class="flap-flipper">
      <div class="flap-face flap-face-front">
        <span class="flap-char">${char}</span>
      </div>
      <div class="flap-face flap-face-back">
        <span class="flap-char">${char}</span>
      </div>
    </div>
    <div class="flap-divider" aria-hidden="true"></div>
  `;

  const flipper = flap.querySelector('.flap-flipper');
  const staticTop = flap.querySelector('.flap-static.flap-top .flap-char');
  const staticBottom = flap.querySelector('.flap-static.flap-bottom .flap-char');
  const flipperFront = flap.querySelector('.flap-face-front .flap-char');
  const flipperBack = flap.querySelector('.flap-face-back .flap-char');

  let isFlipping = false;

  function getChar() {
    return staticTop.textContent;
  }

  function flipTo(toChar, durationMs = flipDurationMaxMs, easing = 'ease-in') {
    const fromChar = getChar();

    if (isFlipping || fromChar === toChar) {
      return Promise.resolve();
    }

    isFlipping = true;

    flipperFront.textContent = fromChar;
    flipperBack.textContent = toChar;
    staticTop.textContent = toChar;

    flipper.getAnimations().forEach((animation) => animation.cancel());
    flipper.style.transform = 'rotateX(0deg)';

    const fallDurationMs = Math.max(minFallDurationMs, durationMs - tipDurationMs);

    const tipAnimation = flipper.animate(
      [
        { transform: 'rotateX(0deg)' },
        { transform: 'rotateX(-90deg)' },
      ],
      { duration: tipDurationMs, easing: 'ease-in', fill: 'forwards' }
    );

    return tipAnimation.finished
      .then(() => flipper.animate(
        [
          { transform: 'rotateX(-90deg)' },
          { transform: 'rotateX(-180deg)' },
        ],
        { duration: fallDurationMs, easing, fill: 'forwards' }
      ).finished)
      .then(() => {
        flipper.getAnimations().forEach((animation) => animation.cancel());
        flipper.style.transform = '';

        staticBottom.textContent = toChar;
        flipperFront.textContent = toChar;
        flipperBack.textContent = toChar;

        isFlipping = false;
      });
  }

  return { element: flap, getChar, flipTo };
}

const flaps = words[0].split('').map((char) => {
  const flap = createFlap(char);
  board.appendChild(flap.element);
  return flap;
});

let wordIndex = 0;
let isCycling = false;

function updateBoardLabel(word) {
  board.setAttribute('aria-label', `Split-flap display showing ${word}`);
}

async function flipToWord(targetWord) {
  const targets = targetWord.split('');
  const journeys = flaps.map((flap, index) => ({
    totalSteps: stepsToTarget(flap.getChar(), targets[index]),
    currentStep: 0,
  }));

  while (flaps.some((flap, index) => flap.getChar() !== targets[index])) {
    await Promise.all(
      flaps.map((flap, index) => {
        const current = flap.getChar();
        const target = targets[index];
        const journey = journeys[index];

        if (current === target) {
          return Promise.resolve();
        }

        const { durationMs, easing } = getFlipTiming(journey.currentStep, journey.totalSteps);
        journey.currentStep += 1;

        return delay(index * flapStaggerMs).then(() =>
          flap.flipTo(nextChar(current), durationMs, easing)
        );
      })
    );

    await delay(stepGapMs);
  }
}

async function cycleWord() {
  if (isCycling) {
    return;
  }

  isCycling = true;

  const nextIndex = (wordIndex + 1) % words.length;
  const nextWord = words[nextIndex];

  await flipToWord(nextWord);
  updateBoardLabel(nextWord);
  wordIndex = nextIndex;

  isCycling = false;
}

async function runDemo() {
  updateBoardLabel(words[wordIndex]);

  while (true) {
    await delay(pauseAfterWordMs);
    await cycleWord();
  }
}

board.addEventListener('click', cycleWord);
runDemo();
