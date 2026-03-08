import type { Card, HandEvaluation } from "./types";

const RANK_VALUES: Record<string, number> = {
  A: 11,
  "2": 2,
  "3": 3,
  "4": 4,
  "5": 5,
  "6": 6,
  "7": 7,
  "8": 8,
  "9": 9,
  "10": 10,
  J: 10,
  Q: 10,
  K: 10,
};

function getCardValue(card: Card): number {
  return RANK_VALUES[card.rank] ?? 0;
}

/**
 * Evaluate hand with proper Ace logic (1 or 11)
 */
export function evaluateHand(cards: Card[]): HandEvaluation {
  if (cards.length === 0) {
    return {
      cards: [],
      value: 0,
      isBlackjack: false,
      isBust: false,
      isSoft: false,
    };
  }

  let value = 0;
  let aceCount = 0;

  for (const card of cards) {
    value += getCardValue(card);
    if (card.rank === "A") aceCount += 1;
  }

  // Convert Aces from 11 to 1 as needed to avoid bust
  while (value > 21 && aceCount > 0) {
    value -= 10;
    aceCount -= 1;
  }

  const isSoft = aceCount > 0;
  const isBlackjack = cards.length === 2 && value === 21;
  const isBust = value > 21;

  return {
    cards: [...cards],
    value,
    isBlackjack,
    isBust,
    isSoft,
  };
}

export function isBlackjack(cards: Card[]): boolean {
  if (cards.length !== 2) return false;
  return evaluateHand(cards).value === 21;
}

export function isBust(value: number): boolean {
  return value > 21;
}

export function isSoft(hand: HandEvaluation): boolean {
  return hand.isSoft;
}
