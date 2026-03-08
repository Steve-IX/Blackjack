// Card and deck types
export type Suit = "hearts" | "diamonds" | "clubs" | "spades";
export type Rank =
  | "A"
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "7"
  | "8"
  | "9"
  | "10"
  | "J"
  | "Q"
  | "K";

export interface Card {
  suit: Suit;
  rank: Rank;
  id: string;
}

// Hand evaluation result
export interface HandEvaluation {
  cards: Card[];
  value: number;
  isBlackjack: boolean;
  isBust: boolean;
  isSoft: boolean;
}

// Game phases
export type GamePhase =
  | "BETTING"
  | "DEALING"
  | "PLAYER_TURN"
  | "DEALER_TURN"
  | "RESULT";

// Round outcome
export type Outcome = "WIN" | "LOSS" | "PUSH" | "BLACKJACK" | "SURRENDER";

export interface RoundResult {
  outcome: Outcome;
  playerHand: HandEvaluation;
  dealerHand: HandEvaluation;
  bet: number;
  payout: number;
}

// For split hands - each has its own bet
export interface PlayerHandState extends HandEvaluation {
  bet: number;
  isComplete: boolean; // true when stand, bust, or double
  isDoubled: boolean;
  isSurrendered: boolean;
}
