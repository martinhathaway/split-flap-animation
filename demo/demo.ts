import {
  createSplitFlap,
  flipToText,
  padText,
  prefersReducedMotion,
  type SplitFlapDisplay,
} from "split-flap-animation";
import "split-flap-animation/styles.css";

const FLIGHT_WIDTH = 7;
const DESTINATION_WIDTH = 16;
const ROW_COUNT = 6;
const pauseAfterBoardMs = 3500;

interface Departure {
  flight: string;
  destination: string;
}

interface BoardRow {
  element: HTMLElement;
  flaps: ReturnType<typeof createSplitFlap>["flaps"];
  flight: SplitFlapDisplay;
  destination: SplitFlapDisplay;
}

const departureSets: Departure[][] = [
  [
    { flight: "QF 085", destination: "HONG KONG" },
    { flight: "NZ 008", destination: "AUCKLAND" },
    { flight: "CX 104", destination: "KUALA LUMPUR" },
    { flight: "MH 148", destination: "SINGAPORE" },
    { flight: "KL 412", destination: "AMSTERDAM" },
    { flight: "AI 614", destination: "MUMBAI" },
  ],
  [
    { flight: "BA 178", destination: "LONDON" },
    { flight: "AF 459", destination: "PARIS" },
    { flight: "LH 760", destination: "FRANKFURT" },
    { flight: "EK 205", destination: "DUBAI" },
    { flight: "SQ 321", destination: "BANGKOK" },
    { flight: "JL 402", destination: "TOKYO" },
  ],
  [
    { flight: "TK 198", destination: "ISTANBUL" },
    { flight: "QR 908", destination: "DOHA" },
    { flight: "EY 454", destination: "ABU DHABI" },
    { flight: "CA 934", destination: "BEIJING" },
    { flight: "KE 902", destination: "SEOUL" },
    { flight: "TG 476", destination: "BANGKOK" },
  ],
];

const rowsContainer = document.querySelector(
  ".departure-board__rows",
) as HTMLElement;
const departureBoard = document.querySelector(
  ".departure-board",
) as HTMLElement;
const pauseButton = document.querySelector(
  ".demo-controls__pause",
) as HTMLButtonElement;

function createRow(flight: string, destination: string): BoardRow {
  const row = document.createElement("div");
  row.className = "board-row";

  const flightDisplay = createSplitFlap({
    length: FLIGHT_WIDTH,
    text: flight,
    className: "board-row__flaps board-row__flaps--flight",
  });

  const destinationDisplay = createSplitFlap({
    length: DESTINATION_WIDTH,
    text: destination,
    className: "board-row__flaps board-row__flaps--destination",
  });

  row.appendChild(flightDisplay.element);
  row.appendChild(destinationDisplay.element);
  rowsContainer.appendChild(row);

  return {
    element: row,
    flaps: [...flightDisplay.flaps, ...destinationDisplay.flaps],
    flight: flightDisplay,
    destination: destinationDisplay,
  };
}

function buildBoard(departures: Departure[]): BoardRow[] {
  rowsContainer.replaceChildren();
  return departures
    .slice(0, ROW_COUNT)
    .map((entry) => createRow(entry.flight, entry.destination));
}

const rows = buildBoard(departureSets[0]!);
let boardIndex = 1;
let isCycling = false;
let autoplayPaused = prefersReducedMotion();
const params = new URLSearchParams(window.location.search);
const staticMode = params.has("static");

function updateBoardLabel(departures: Departure[]): void {
  const summary = departures
    .map((entry) => `${entry.flight} to ${entry.destination}`)
    .join(", ");
  departureBoard.setAttribute(
    "aria-label",
    `Departures board showing ${summary}. Activate to show the next set.`,
  );
}

function syncPauseButton(): void {
  pauseButton.setAttribute("aria-pressed", String(autoplayPaused));
  pauseButton.textContent = autoplayPaused
    ? "Resume autoplay"
    : "Pause autoplay";
  pauseButton.hidden = staticMode;
}

async function flipBoardTo(departures: Departure[]): Promise<void> {
  await Promise.all(
    rows.map((row, rowIndex) => {
      const entry = departures[rowIndex]!;
      const targetText =
        padText(entry.flight, FLIGHT_WIDTH) +
        padText(entry.destination, DESTINATION_WIDTH);
      return flipToText(row.flaps, targetText, { rowIndex });
    }),
  );
}

async function showDepartures(): Promise<void> {
  if (isCycling) {
    return;
  }

  isCycling = true;

  try {
    const departures = departureSets[boardIndex]!;
    await flipBoardTo(departures);
    updateBoardLabel(departures);
    boardIndex = (boardIndex + 1) % departureSets.length;
  } finally {
    isCycling = false;
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runDemo(): Promise<void> {
  updateBoardLabel(departureSets[0]!);
  syncPauseButton();

  if (staticMode) {
    return;
  }

  while (true) {
    await delay(pauseAfterBoardMs);
    if (!autoplayPaused) {
      await showDepartures();
    }
  }
}

function onBoardActivate(event: Event): void {
  event.preventDefault();
  void showDepartures();
}

departureBoard.addEventListener("click", onBoardActivate);
departureBoard.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    onBoardActivate(event);
  }
});

pauseButton.addEventListener("click", () => {
  autoplayPaused = !autoplayPaused;
  syncPauseButton();
});

void runDemo();
