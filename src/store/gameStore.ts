import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Card, GamePhase, Outcome, PlayerHandState, RoundResult } from "@/game/types";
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

export const INITIAL_BALANCE = 1000;
const DEFAULT_DECK_COUNT = 6;
const RESHUFFLE_THRESHOLD = 0.25;
const MAX_ROUND_HISTORY = 100;

export interface GameStats {
  totalHands: number;
  wins: number;
  losses: number;
  pushes: number;
  blackjacks: number;
}

interface GameState {
  phase: GamePhase;
  balance: number;
  currentBet: number;
  lastBet: number;
  playerHands: PlayerHandState[];
  dealerHand: { cards: Card[]; hiddenCount: number };
  shoe: Card[];
  roundHistory: RoundResult[];
  deckCount: number;
  activeHandIndex: number;
  soundEnabled: boolean;
  stats: GameStats;
  dealerHoleCardFlipping: boolean;
  theme: "classic" | "red" | "dark";
}

interface GameActions {
  placeBet: (amount: number) => void;
  clearBet: () => void;
  betAllIn: () => void;
  betLastBet: () => void;
  deal: () => void;
  hit: (handIndex: number) => void;
  stand: (handIndex: number) => void;
  double: (handIndex: number) => void;
  split: (handIndex: number) => void;
  surrender: (handIndex: number) => void;
  startNewRound: () => void;
  startNewGame: () => void;
  setDeckCount: (n: number) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setTheme: (theme: "classic" | "red" | "dark") => void;
  playDealerTurn: () => void;
  revealHoleAndDrawDealer: () => void;
  drawDealerToCompletion: () => void;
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
      soundEnabled: true,
      lastBet: 0,
      dealerHoleCardFlipping: false,
      theme: "classic",
      stats: {
        totalHands: 0,
        wins: 0,
        losses: 0,
        pushes: 0,
        blackjacks: 0,
      },

      placeBet: (amount: number) => {
        const { balance, currentBet } = get();
        if (balance >= currentBet + amount) {
          set({ currentBet: currentBet + amount });
        }
      },

      clearBet: () => set({ currentBet: 0 }),

      betAllIn: () => {
        const { balance } = get();
        if (balance > 0) set({ currentBet: balance });
      },

      setDeckCount: (n: number) => set({ deckCount: Math.max(1, Math.min(8, n)) }),

      setSoundEnabled: (enabled: boolean) => set({ soundEnabled: enabled }),

      setTheme: (theme) =>
        set({ theme: ["classic", "red", "dark"].includes(theme) ? theme : "classic" }),

      betLastBet: () => {
        const { lastBet, balance, phase } = get();
        if (lastBet > 0 && balance >= lastBet) {
          if (phase === "RESULT") {
            set({
              phase: "BETTING",
              currentBet: lastBet,
              playerHands: [],
              dealerHand: { cards: [], hiddenCount: 0 },
              activeHandIndex: 0,
            });
          } else {
            set({ currentBet: lastBet });
          }
        }
      },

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
          const stats = {
            ...state.stats,
            totalHands: state.stats.totalHands + 1,
            blackjacks: state.stats.blackjacks + (outcome === "BLACKJACK" ? 1 : 0),
            pushes: state.stats.pushes + (outcome === "PUSH" ? 1 : 0),
          };

          set({
            phase: "RESULT",
            balance: newBalance + payout,
            lastBet: state.currentBet,
            playerHands: [
              {
                ...playerHand,
                isComplete: true,
              },
            ],
            dealerHand: { cards: [d1, d2], hiddenCount: 0 },
            shoe,
            stats,
            roundHistory: [
              ...state.roundHistory,
              {
                outcome: (dealerEval.isBlackjack ? "PUSH" : "BLACKJACK") as Outcome,
                playerHand,
                dealerHand: evaluateHand([d1, d2]),
                bet: state.currentBet,
                payout,
              },
            ].slice(-MAX_ROUND_HISTORY),
          });
          return;
        }

        set({
          phase: "PLAYER_TURN",
          balance: newBalance,
          currentBet: 0,
          lastBet: state.currentBet,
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

        if (nextPhase === "DEALER_TURN") {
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

      startNewGame: () => {
        set({
          phase: "BETTING",
          balance: INITIAL_BALANCE,
          currentBet: 0,
          lastBet: 0,
          playerHands: [],
          dealerHand: { cards: [], hiddenCount: 0 },
          shoe: createDeck(get().deckCount),
          roundHistory: [],
          activeHandIndex: 0,
          dealerHoleCardFlipping: false,
          stats: {
            totalHands: 0,
            wins: 0,
            losses: 0,
            pushes: 0,
            blackjacks: 0,
          },
        });
      },

      playDealerTurn: () => {
        const state = get();
        if (state.phase !== "DEALER_TURN") return;

        const hiddenCount = state.dealerHand.hiddenCount;

        if (hiddenCount > 0) {
          set({ dealerHoleCardFlipping: true });
          setTimeout(() => {
            get().revealHoleAndDrawDealer();
          }, 500);
          return;
        }

        get().drawDealerToCompletion();
      },

      revealHoleAndDrawDealer: () => {
        const state = get();
        if (state.phase !== "DEALER_TURN") return;

        set({
          dealerHoleCardFlipping: false,
          dealerHand: { ...state.dealerHand, hiddenCount: 0 },
        });

        setTimeout(() => {
          get().drawDealerToCompletion();
        }, 600);
      },

      drawDealerToCompletion: () => {
        const state = get();
        if (state.phase !== "DEALER_TURN") return;

        let shoe = state.shoe;
        let dealerCards = [...state.dealerHand.cards];
        let dealerEval = evaluateHand(dealerCards);

        const drawNext = () => {
          const s = get();
          if (s.phase !== "DEALER_TURN") return;
          if (!dealerShouldHit(dealerEval)) {
            let totalPayout = 0;
            const results: RoundResult[] = [];
            const stats = { ...s.stats };

            for (const ph of s.playerHands) {
              stats.totalHands += 1;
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
                stats.losses += 1;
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
                if (outcome === "BLACKJACK") stats.blackjacks += 1;
                else if (outcome === "WIN") stats.wins += 1;
                else if (outcome === "LOSS") stats.losses += 1;
                else stats.pushes += 1;
                results.push({
                  outcome,
                  playerHand: ph,
                  dealerHand: dealerEval,
                  bet: ph.bet,
                  payout,
                });
              }
            }

            const newHistory = [...s.roundHistory, ...results].slice(-MAX_ROUND_HISTORY);

            set({
              phase: "RESULT",
              balance: s.balance + totalPayout,
              dealerHand: { cards: dealerCards, hiddenCount: 0 },
              shoe,
              roundHistory: newHistory,
              stats,
            });
            return;
          }
          shoe = ensureShoe(shoe, s.deckCount);
          const card = shoe.shift()!;
          dealerCards = [...dealerCards, card];
          dealerEval = evaluateHand(dealerCards);
          set({
            dealerHand: { cards: dealerCards, hiddenCount: 0 },
            shoe,
          });
          setTimeout(drawNext, 600);
        };

        drawNext();
      },
    }),
    {
      name: "blackjack-storage",
      partialize: (s) => ({
        balance: s.balance,
        deckCount: s.deckCount,
        soundEnabled: s.soundEnabled,
        stats: s.stats,
        theme: s.theme,
      }),
    }
  )
);