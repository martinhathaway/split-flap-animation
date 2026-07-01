const BLANK = ' ';
const alphabet = ` ${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'}1234567890`;
const FLIGHT_WIDTH = 7;
const DESTINATION_WIDTH = 16;
const ROW_COUNT = 6;

const pauseAfterBoardMs = 3500;
const stepGapMs = 3;
const flapStaggerMs = 30;
const rowStaggerMs = flapStaggerMs / 2;
const flipDurationMinMs = 13;
const flipDurationMaxMs = 200;
const tipDurationMs = 64;
const minFallDurationMs = 18;

const departureSets = [
  [
    { flight: 'QF 085', destination: 'HONG KONG' },
    { flight: 'NZ 008', destination: 'AUCKLAND' },
    { flight: 'CX 104', destination: 'KUALA LUMPUR' },
    { flight: 'MH 148', destination: 'SINGAPORE' },
    { flight: 'KL 412', destination: 'AMSTERDAM' },
    { flight: 'AI 614', destination: 'MUMBAI' },
  ],
  [
    { flight: 'BA 178', destination: 'LONDON' },
    { flight: 'AF 459', destination: 'PARIS' },
    { flight: 'LH 760', destination: 'FRANKFURT' },
    { flight: 'EK 205', destination: 'DUBAI' },
    { flight: 'SQ 321', destination: 'BANGKOK' },
    { flight: 'JL 402', destination: 'TOKYO' },
  ],
  [
    { flight: 'TK 198', destination: 'ISTANBUL' },
    { flight: 'QR 908', destination: 'DOHA' },
    { flight: 'EY 454', destination: 'ABU DHABI' },
    { flight: 'CA 934', destination: 'BEIJING' },
    { flight: 'KE 902', destination: 'SEOUL' },
    { flight: 'TG 476', destination: 'BANGKOK' },
  ],
];

const rowsContainer = document.querySelector('.departure-board__rows');
const departureBoard = document.querySelector('.departure-board');

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function padText(text, width) {
  return text.toUpperCase().padEnd(width, BLANK);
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

function setFlapChar(flap, char) {
  const isBlank = char === BLANK;
  flap.element.classList.toggle('flap--blank', isBlank);

  const display = isBlank ? '' : char;
  flap.staticTop.textContent = display;
  flap.staticBottom.textContent = display;
  flap.flipperFront.textContent = display;
  flap.flipperBack.textContent = display;
}

function createFlap(char) {
  const flap = document.createElement('div');
  flap.className = 'flap';
  flap.innerHTML = `
    <div class="flap-half flap-static flap-top">
      <span class="flap-char"></span>
    </div>
    <div class="flap-half flap-static flap-bottom">
      <span class="flap-char"></span>
    </div>
    <div class="flap-flipper">
      <div class="flap-face flap-face-front">
        <span class="flap-char"></span>
      </div>
      <div class="flap-face flap-face-back">
        <span class="flap-char"></span>
      </div>
    </div>
    <div class="flap-divider" aria-hidden="true"></div>
  `;

  const flipper = flap.querySelector('.flap-flipper');
  const staticTop = flap.querySelector('.flap-static.flap-top .flap-char');
  const staticBottom = flap.querySelector('.flap-static.flap-bottom .flap-char');
  const flipperFront = flap.querySelector('.flap-face-front .flap-char');
  const flipperBack = flap.querySelector('.flap-face-back .flap-char');

  const flapApi = {
    element: flap,
    staticTop,
    staticBottom,
    flipperFront,
    flipperBack,
    isFlipping: false,
  };

  setFlapChar(flapApi, char);

  flapApi.getChar = () => (flapApi.staticTop.textContent === '' ? BLANK : flapApi.staticTop.textContent);

  flapApi.flipTo = (toChar, durationMs = flipDurationMaxMs, easing = 'ease-in') => {
    const fromChar = flapApi.getChar();

    if (flapApi.isFlipping || fromChar === toChar) {
      return Promise.resolve();
    }

    flapApi.isFlipping = true;

    const fromDisplay = fromChar === BLANK ? '' : fromChar;
    const toDisplay = toChar === BLANK ? '' : toChar;

    flapApi.element.classList.toggle('flap--blank', toChar === BLANK);
    flapApi.flipperFront.textContent = fromDisplay;
    flapApi.flipperBack.textContent = toDisplay;
    flapApi.staticTop.textContent = toDisplay;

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
        setFlapChar(flapApi, toChar);
        flapApi.isFlipping = false;
      })
      .catch(() => {
        flipper.getAnimations().forEach((animation) => animation.cancel());
        flipper.style.transform = '';
        setFlapChar(flapApi, toChar);
        flapApi.isFlipping = false;
      });
  };

  return flapApi;
}

function createRow(flight, destination) {
  const row = document.createElement('div');
  row.className = 'board-row';

  const flightFlaps = document.createElement('div');
  flightFlaps.className = 'board-row__flaps board-row__flaps--flight';

  const destinationFlaps = document.createElement('div');
  destinationFlaps.className = 'board-row__flaps board-row__flaps--destination';

  const flightText = padText(flight, FLIGHT_WIDTH);
  const destinationText = padText(destination, DESTINATION_WIDTH);
  const flaps = [];

  flightText.split('').forEach((char) => {
    const flap = createFlap(char);
    flightFlaps.appendChild(flap.element);
    flaps.push(flap);
  });

  destinationText.split('').forEach((char) => {
    const flap = createFlap(char);
    destinationFlaps.appendChild(flap.element);
    flaps.push(flap);
  });

  row.appendChild(flightFlaps);
  row.appendChild(destinationFlaps);
  rowsContainer.appendChild(row);

  return {
    element: row,
    flaps,
    targetText: flightText + destinationText,
  };
}

function buildBoard(departures) {
  rowsContainer.replaceChildren();
  return departures.slice(0, ROW_COUNT).map((entry) => createRow(entry.flight, entry.destination));
}

let rows = buildBoard(departureSets[0]);
let boardIndex = 1;
let isCycling = false;

function updateBoardLabel(departures) {
  const summary = departures
    .map((entry) => `${entry.flight} to ${entry.destination}`)
    .join(', ');
  departureBoard.setAttribute('aria-label', `Departures board showing ${summary}`);
}

function getFlapStaggerDelay(rowIndex, flapIndex) {
  return flapIndex * flapStaggerMs + rowIndex * rowStaggerMs;
}

async function flipRowToText(row, targetText, rowIndex) {
  const targets = targetText.split('');
  const journeys = row.flaps.map((flap, index) => ({
    totalSteps: stepsToTarget(flap.getChar(), targets[index]),
    currentStep: 0,
  }));

  while (row.flaps.some((flap, index) => flap.getChar() !== targets[index])) {
    await Promise.all(
      row.flaps.map((flap, index) => {
        const current = flap.getChar();
        const target = targets[index];
        const journey = journeys[index];

        if (current === target) {
          return Promise.resolve();
        }

        const { durationMs, easing } = getFlipTiming(journey.currentStep, journey.totalSteps);
        journey.currentStep += 1;

        return delay(getFlapStaggerDelay(rowIndex, index)).then(() =>
          flap.flipTo(nextChar(current), durationMs, easing)
        );
      })
    );

    await delay(stepGapMs);
  }

  row.targetText = targetText;
}

async function flipBoardTo(departures) {
  const rowUpdates = rows.map((row, rowIndex) => {
    const entry = departures[rowIndex];
    const targetText = padText(entry.flight, FLIGHT_WIDTH) + padText(entry.destination, DESTINATION_WIDTH);
    return flipRowToText(row, targetText, rowIndex);
  });

  await Promise.all(rowUpdates);
}

async function showDepartures() {
  if (isCycling) {
    return;
  }

  isCycling = true;

  try {
    const departures = departureSets[boardIndex];
    await flipBoardTo(departures);
    updateBoardLabel(departures);
    boardIndex = (boardIndex + 1) % departureSets.length;
  } finally {
    isCycling = false;
  }
}

async function runDemo() {
  updateBoardLabel(departureSets[0]);

  while (true) {
    await delay(pauseAfterBoardMs);
    await showDepartures();
  }
}

departureBoard.addEventListener('click', showDepartures);
runDemo();
