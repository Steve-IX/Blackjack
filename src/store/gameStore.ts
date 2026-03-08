import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Card, GamePhase, PlayerHandState, RoundResult } from "@/game/types";
import { createDeck, needsReshuffle } from "@/game/deck";
import { evaluateHand } from "@/game/hand";
import {
  canHit,
  canDouble,
  canSplit,
  canSurrender,
  dealerShouldHit,
  determineWinner,
  getPayout,
} from "@/game/rules";

const INITIAL_BALANCE = 1000;
const DEFAULT_DECK_COUNT = 6;
const RESHUFFLE_THRESHOLD = 0.25;

interface GameState {
  phase: GamePhase;
  balance: number;
  currentBet: number;
  playerHands: PlayerHandState[];
  dealerHand: { cards: Card[]; hiddenCount: number };
  shoe: Card[];
  roundHistory: RoundResult[];
  deckCount: number;
  activeHandIndex: number;
}

interface GameActions {
  placeBet: (amount: number) => void;
  clearBet: () => void;
  deal: () => void;
  hit: (handIndex: number) => void;
  stand: (handIndex: number) => void;
  double: (handIndex: number) => void;
  split: (handIndex: number) => void;
  surrender: (handIndex: number) => void;
  startNewRound: () => void;
  setDeckCount: (n: number) => void;
  playDealerTurn: () => void;
}

function createPlayerHandState(
  cards: Card[],
  bet: number,
  extra: Partial<PlayerHandState> = {}
): PlayerHandState {
  const evaluation = evaluateHand(cards);
  return {
    ...evaluation,
    bet,
    isComplete: false,
    isDoubled: false,
    isSurrendered: false,
    ...extra,
  };
}

function ensureShoe(shoe: Card[], deckCount: number): Card[] {
  if (
    needsReshuffle(shoe.length, deckCount, RESHUFFLE_THRESHOLD) ||
    shoe.length < 10
  ) {
    return createDeck(deckCount);
  }
  return shoe;
}

export const useGameStore = create<GameState & GameActions>()(
  persist(
    (set, get) => ({
      phase: "BETTING",
      balance: INITIAL_BALANCE,
      currentBet: 0,
      playerHands: [],
      dealerHand: { cards: [], hiddenCount: 0 },
      shoe: createDeck(DEFAULT_DECK_COUNT),
      roundHistory: [],
      deckCount: DEFAULT_DECK_COUNT,
      activeHandIndex: 0,

      placeBet: (amount: number) => {
        const { balance, currentBet } = get();
        if (balance >= currentBet + amount) {
          set({ currentBet: currentBet + amount });
        }
      },

      clearBet: () => set({ currentBet: 0 }),

      setDeckCount: (n: number) => set({ deckCount: Math.max(1, Math.min(8, n)) }),

      deal: () => {
        const state = get();
        if (state.phase !== "BETTING" || state.currentBet <= 0) return;
        if (state.balance < state.currentBet) return;

        let shoe = ensureShoe(state.shoe, state.deckCount);
        const draw = (): Card => {
          const card = shoe.shift()!;
          return card;
        };

        // Deal: P, D, P, D
        const p1 = draw();
        const d1 = draw();
        const p2 = draw();
        const d2 = draw();

        shoe = ensureShoe(shoe, state.deckCount); // Check after drawing

        const playerHand = createPlayerHandState(
          [p1, p2],
          state.currentBet
        );

        const dealerHand = {
          cards: [d1, d2],
          hiddenCount: 1,
        };

        const newBalance = state.balance - state.currentBet;

        // Check for immediate blackjack
        if (playerHand.isBlackjack) {
          const dealerEval = evaluateHand([d1, d2]);
          let outcome: "BLACKJACK" | "PUSH" = "BLACKJACK";
          let payout = getPayout("BLACKJACK", state.currentBet);
          if (dealerEval.isBlackjack) {
            outcome = "PUSH";
            payout = getPayout("PUSH", state.currentBet);
          }

          set({
            phase: "RESULT",
            balance: newBalance + payout,
            playerHands: [
              {
                ...playerHand,
                isComplete: true,
              },
            ],
            dealerHand: { cards: [d1, d2], hiddenCount: 0 },
            shoe,
            roundHistory: [
              ...state.roundHistory,
              {
                outcome: dealerEval.isBlackjack ? "PUSH" : "BLACKJACK",
                playerHand,
                dealerHand: evaluateHand([d1, d2]),
                bet: state.currentBet,
                payout,
              },
            ],
          });
          return;
        }

        set({
          phase: "PLAYER_TURN",
          balance: newBalance,
          currentBet: 0,
          playerHands: [playerHand],
          dealerHand,
          shoe,
          activeHandIndex: 0,
        });
      },

      hit: (handIndex: number) => {
        const state = get();
        if (state.phase !== "PLAYER_TURN") return;

        const hand = state.playerHands[handIndex];
        if (!hand || hand.isComplete || hand.isBust) return;
        if (!canHit(hand)) return;

        let shoe = state.shoe;
        shoe = ensureShoe(shoe, state.deckCount);
        const card = shoe.shift()!;

        const newCards = [...hand.cards, card];
        const evaluation = evaluateHand(newCards);

        const newHands = [...state.playerHands];
        newHands[handIndex] = {
          ...evaluation,
          bet: hand.bet,
          isComplete: evaluation.isBust,
          isDoubled: hand.isDoubled,
          isSurrendered: false,
        };

        // Move to next hand or dealer turn
        let nextActive = state.activeHandIndex;
        let nextPhase: GamePhase = state.phase;

        if (evaluation.isBust) {
          const incompleteIndex = newHands.findIndex(
            (h) => !h.isComplete && !h.isBust
          );
          if (incompleteIndex >= 0) {
            nextActive = incompleteIndex;
          } else {
            nextPhase = "DEALER_TURN";
          }
        }

        set({
          playerHands: newHands,
          shoe,
          activeHandIndex: nextActive,
          phase: nextPhase,
        });

        if (nextPhase === "DEALER_TURN") {
          setTimeout(() => get().playDealerTurn(), 1200);
        }
      },

      stand: (handIndex: number) => {
        const state = get();
        if (state.phase !== "PLAYER_TURN") return;

        const newHands = [...state.playerHands];
        const hand = newHands[handIndex];
        if (!hand || hand.isComplete) return;

        newHands[handIndex] = { ...hand, isComplete: true };

        const incompleteIndex = newHands.findIndex(
          (h) => !h.isComplete && !h.isBust
        );

        if (incompleteIndex >= 0) {
          set({
            playerHands: newHands,
            activeHandIndex: incompleteIndex,
          });
        } else {
          set({
            playerHands: newHands,
            phase: "DEALER_TURN",
          });
          setTimeout(() => get().playDealerTurn(), 1200);
        }
      },

      double: (handIndex: number) => {
        const state = get();
        if (state.phase !== "PLAYER_TURN") return;

        const hand = state.playerHands[handIndex];
        if (!hand || hand.isComplete || hand.isDoubled) return;
        const isFirstAction = hand.cards.length === 2;
        if (!canDouble(hand, isFirstAction, hand.cards.length)) return;
        if (state.balance < hand.bet) return;

        let shoe = state.shoe;
        shoe = ensureShoe(shoe, state.deckCount);
        const card = shoe.shift()!;

        const newCards = [...hand.cards, card];
        const evaluation = evaluateHand(newCards);
        const newBet = hand.bet * 2;

        const newHands = [...state.playerHands];
        newHands[handIndex] = {
          ...evaluation,
          bet: newBet,
          isComplete: true,
          isDoubled: true,
          isSurrendered: false,
        };

        const newBalance = state.balance - hand.bet;

        const incompleteIndex = newHands.findIndex(
          (h) => !h.isComplete && !h.isBust
        );

        let nextPhase: GamePhase = "DEALER_TURN";
        if (incompleteIndex >= 0) {
          nextPhase = "PLAYER_TURN";
        }

        set({
          balance: newBalance,
          playerHands: newHands,
          shoe,
          activeHandIndex: incompleteIndex >= 0 ? incompleteIndex : 0,
          phase: nextPhase,
        });

        if (nextPhase === "DEALER_TURN" || incompleteIndex < 0) {
          setTimeout(() => get().playDealerTurn(), 1200);
        }
      },

      split: (handIndex: number) => {
        const state = get();
        if (state.phase !== "PLAYER_TURN") return;

        if (!canSplit(state.playerHands, handIndex, state.balance, state.playerHands[handIndex].bet))
          return;

        const hand = state.playerHands[handIndex];
        const [c1, c2] = hand.cards;
        if (!c1 || !c2) return;

        let shoe = state.shoe;
        shoe = ensureShoe(shoe, state.deckCount);

        const newCard1 = shoe.shift()!;
        const newCard2 = shoe.shift()!;

        const hand1 = createPlayerHandState([c1, newCard1], hand.bet);
        const hand2 = createPlayerHandState([c2, newCard2], hand.bet);

        const newBalance = state.balance - hand.bet;

        const newHands = [...state.playerHands];
        newHands.splice(handIndex, 1, hand1, hand2);

        set({
          balance: newBalance,
          playerHands: newHands,
          shoe,
          activeHandIndex: handIndex,
        });
      },

      surrender: (handIndex: number) => {
        const state = get();
        if (state.phase !== "PLAYER_TURN") return;

        const hand = state.playerHands[handIndex];
        if (!hand || hand.isComplete) return;
        const isFirstAction = hand.cards.length === 2;
        if (!canSurrender(hand, isFirstAction, hand.cards.length)) return;

        const payout = getPayout("SURRENDER", hand.bet);
        const newHands = [...state.playerHands];
        newHands[handIndex] = { ...hand, isComplete: true, isSurrendered: true };

        const incompleteIndex = newHands.findIndex(
          (h) => !h.isComplete && !h.isSurrendered
        );

        set({
          balance: state.balance + payout,
          playerHands: newHands,
          activeHandIndex: incompleteIndex >= 0 ? incompleteIndex : 0,
          phase:
            incompleteIndex >= 0 ? "PLAYER_TURN" : "DEALER_TURN",
        });

        if (incompleteIndex < 0) {
          setTimeout(() => get().playDealerTurn(), 1200);
        }
      },

      startNewRound: () => {
        set({
          phase: "BETTING",
          currentBet: 0,
          playerHands: [],
          dealerHand: { cards: [], hiddenCount: 0 },
          activeHandIndex: 0,
        });
      },

      playDealerTurn: () => {
        const state = get();
        if (state.phase !== "DEALER_TURN") return;

        let shoe = state.shoe;
        let dealerCards = [...state.dealerHand.cards];
        const hiddenCount = state.dealerHand.hiddenCount;

        // Reveal hidden cards (in UI we'll animate; here we just have them)
        // They're already in dealerCards, we just treat all as visible now

        let dealerEval = evaluateHand(dealerCards);

        while (dealerShouldHit(dealerEval)) {
          shoe = ensureShoe(shoe, state.deckCount);
          const card = shoe.shift()!;
          dealerCards = [...dealerCards, card];
          dealerEval = evaluateHand(dealerCards);
        }

        let totalPayout = 0;
        const results: RoundResult[] = [];

        for (const ph of state.playerHands) {
          if (ph.isSurrendered) {
            totalPayout += getPayout("SURRENDER", ph.bet);
            results.push({
              outcome: "SURRENDER",
              playerHand: ph,
              dealerHand: dealerEval,
              bet: ph.bet,
              payout: getPayout("SURRENDER", ph.bet),
            });
          } else if (ph.isBust) {
            results.push({
              outcome: "LOSS",
              playerHand: ph,
              dealerHand: dealerEval,
              bet: ph.bet,
              payout: 0,
            });
          } else {
            const outcome = determineWinner(ph, dealerEval);
            const payout = getPayout(outcome, ph.bet);
            totalPayout += payout;
            results.push({
              outcome,
              playerHand: ph,
              dealerHand: dealerEval,
              bet: ph.bet,
              payout,
            });
          }
        }

        set({
          phase: "RESULT",
          balance: state.balance + totalPayout,
          dealerHand: { cards: dealerCards, hiddenCount: 0 },
          shoe,
          roundHistory: [...state.roundHistory, ...results],
        });
      },
    }),
    {
      name: "blackjack-storage",
      partialize: (s) => ({ balance: s.balance, deckCount: s.deckCount }),
    }
  )
);