import type { Card } from "./types";

const SUITS: Card["suit"][] = ["hearts", "diamonds", "clubs", "spades"];
const RANKS: Card["rank"][] = [
  "A",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "J",
  "Q",
  "K",
];

let cardIdCounter = 0;

function createCardId(): string {
  cardIdCounter += 1;
  return `card-${cardIdCounter}`;
}

function createSingleDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({
        suit,
        rank,
        id: createCardId(),
      });
    }
  }
  return deck;
}

/**
 * Fisher-Yates shuffle - mutates array in place
 */
export function shuffle<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Create a multi-deck shoe
 */
export function createDeck(numDecks: number): Card[] {
  const decks: Card[] = [];
  for (let i = 0; i < numDecks; i++) {
    decks.push(...createSingleDeck());
  }
  return shuffle(decks);
}

const RESHUFFLE_THRESHOLD = 0.25; // Reshuffle when 25% or fewer cards remain

/**
 * Check if shoe needs reshuffling
 */
export function needsReshuffle(
  shoeLength: number,
  deckCount: number,
  threshold: number = RESHUFFLE_THRESHOLD
): boolean {
  const totalCards = deckCount * 52;
  return shoeLength <= totalCards * threshold;
}
