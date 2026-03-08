import type { HandEvaluation, PlayerHandState, Outcome } from "./types";
import { evaluateHand } from "./hand";

export function canHit(hand: HandEvaluation): boolean {
  return !hand.isBust && !hand.isBlackjack;
}

export function canStand(): boolean {
  return true; // Always can stand during player turn
}

export function canDouble(
  hand: HandEvaluation,
  isFirstAction: boolean,
  cardsInHand: number
): boolean {
  return (
    isFirstAction &&
    cardsInHand === 2 &&
    !hand.isBust &&
    !hand.isBlackjack
  );
}

export function canSplit(
  playerHands: PlayerHandState[],
  handIndex: number,
  balance: number,
  currentBet: number
): boolean {
  if (playerHands.length >= 4) return false; // Max 4 hands from splits
  const hand = playerHands[handIndex];
  if (!hand || hand.cards.length !== 2) return false;
  if (hand.isComplete || hand.isBust) return false;

  const [c1, c2] = hand.cards;
  const sameRank = c1.rank === c2.rank;
  const sameValue =
    ["10", "J", "Q", "K"].includes(c1.rank) &&
    ["10", "J", "Q", "K"].includes(c2.rank);

  if (!sameRank && !sameValue) return false;

  // Need balance to place matching bet
  return balance >= currentBet;
}

export function canSurrender(
  hand: PlayerHandState,
  isFirstAction: boolean,
  cardsInHand: number
): boolean {
  return isFirstAction && cardsInHand === 2 && !hand.isComplete;
}

/**
 * Dealer stands on 17 (hard and soft)
 */
export function dealerShouldHit(hand: HandEvaluation): boolean {
  return hand.value < 17;
}

/**
 * Determine winner for a single player hand vs dealer
 */
export function determineWinner(
  playerHand: HandEvaluation,
  dealerHand: HandEvaluation
): Outcome {
  if (playerHand.isBust) return "LOSS";

  if (playerHand.isBlackjack) {
    if (dealerHand.isBlackjack) return "PUSH";
    return "BLACKJACK";
  }

  if (dealerHand.isBust) return "WIN";
  if (dealerHand.isBlackjack) return "LOSS";

  if (playerHand.value > dealerHand.value) return "WIN";
  if (playerHand.value < dealerHand.value) return "LOSS";
  return "PUSH";
}

/**
 * Get payout amount (can be negative for loss)
 * Blackjack pays 3:2
 * Surrender returns half bet
 */
export function getPayout(outcome: Outcome, bet: number): number {
  switch (outcome) {
    case "BLACKJACK":
      return Math.floor(bet * 2.5); // 3:2 = bet + 1.5*bet
    case "WIN":
      return bet * 2; // 1:1
    case "PUSH":
      return bet; // Return bet
    case "SURRENDER":
      return Math.floor(bet * 0.5); // Half back
    case "LOSS":
    default:
      return 0;
  }
}
