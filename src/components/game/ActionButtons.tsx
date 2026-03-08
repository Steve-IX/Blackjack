"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { useShallow } from "zustand/react/shallow";
import { useGameStore } from "@/store/gameStore";
import {
  canHit,
  canDouble,
  canSplit,
  canSurrender,
} from "@/game/rules";

interface ActionButtonsProps {
  playDeal: () => void;
  playChip: () => void;
}

export function ActionButtons({ playDeal, playChip }: ActionButtonsProps) {
  const {
    phase,
    playerHands,
    activeHandIndex,
    balance,
    currentBet: storeCurrentBet,
    lastBet,
    deal,
    hit,
    stand,
    double,
    split,
    surrender,
    startNewRound,
    betLastBet,
  } = useGameStore(
    useShallow((s) => ({
      phase: s.phase,
      playerHands: s.playerHands,
      activeHandIndex: s.activeHandIndex,
      balance: s.balance,
      currentBet: s.currentBet,
      lastBet: s.lastBet,
      deal: s.deal,
      hit: s.hit,
      stand: s.stand,
      double: s.double,
      split: s.split,
      surrender: s.surrender,
      startNewRound: s.startNewRound,
      betLastBet: s.betLastBet,
    }))
  );

  const activeHand = playerHands[activeHandIndex];
  const isFirstAction = activeHand?.cards.length === 2;
  const canHitActive = activeHand ? canHit(activeHand) : false;
  const canDoubleActive = activeHand
    ? canDouble(activeHand, isFirstAction, activeHand.cards.length)
    : false;
  const canSplitActive = activeHand
    ? canSplit(playerHands, activeHandIndex, balance, activeHand.bet)
    : false;
  const canSurrenderActive = activeHand
    ? canSurrender(activeHand, isFirstAction, activeHand.cards.length)
    : false;

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "n") {
        if (phase === "RESULT") startNewRound();
        return;
      }
      if (phase !== "PLAYER_TURN") return;
      switch (e.key.toLowerCase()) {
        case "h":
          if (canHitActive) hit(activeHandIndex);
          break;
        case "s":
          stand(activeHandIndex);
          break;
        case "d":
          if (canDoubleActive) double(activeHandIndex);
          break;
        case "p":
          if (canSplitActive) split(activeHandIndex);
          break;
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [
    phase,
    canHitActive,
    canDoubleActive,
    canSplitActive,
    activeHandIndex,
    hit,
    stand,
    double,
    split,
    startNewRound,
  ]);

  const handleDeal = () => {
    playChip();
    deal();
    playDeal();
  };

  if (phase === "BETTING") {
    return (
      <motion.button
        type="button"
        whileHover={{ scale: storeCurrentBet > 0 ? 1.02 : 1 }}
        whileTap={{ scale: storeCurrentBet > 0 ? 0.98 : 1 }}
        onClick={handleDeal}
        disabled={storeCurrentBet <= 0}
        className="px-8 py-4 rounded-xl bg-gold hover:bg-gold-light text-felt-dark font-bold text-lg shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
        aria-label="Deal cards"
      >
        Deal
      </motion.button>
    );
  }

  if (phase === "RESULT") {
    return (
      <div className="flex flex-wrap gap-3 justify-center">
        {lastBet > 0 && balance >= lastBet && (
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              playChip();
              betLastBet();
            }}
            className="px-6 py-4 rounded-xl bg-white/20 hover:bg-white/30 text-white font-bold text-lg"
            aria-label={`Bet same amount ($${lastBet})`}
          >
            Bet Same (${lastBet})
          </motion.button>
        )}
        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            playChip();
            startNewRound();
          }}
          className="px-8 py-4 rounded-xl bg-gold hover:bg-gold-light text-felt-dark font-bold text-lg shadow-lg"
          aria-label="Start new round"
        >
          New Round
        </motion.button>
      </div>
    );
  }

  if (phase !== "PLAYER_TURN" || !activeHand) return null;

  const btnClass =
    "px-4 py-2 rounded-lg font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed";

  return (
    <div className="flex flex-wrap gap-2 justify-center" onClick={(e) => e.stopPropagation()}>
      <motion.button
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => {
          playDeal();
          hit(activeHandIndex);
        }}
        disabled={!canHitActive}
        className={`${btnClass} bg-green-600 hover:bg-green-500 text-white`}
        aria-label="Hit (H) - take another card"
      >
        Hit <span className="text-xs opacity-80">(H)</span>
      </motion.button>
      <motion.button
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => stand(activeHandIndex)}
        className={`${btnClass} bg-gray-600 hover:bg-gray-500 text-white`}
        aria-label="Stand (S) - keep current hand"
      >
        Stand <span className="text-xs opacity-80">(S)</span>
      </motion.button>
      <motion.button
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => {
          playChip();
          playDeal();
          double(activeHandIndex);
        }}
        disabled={!canDoubleActive}
        className={`${btnClass} bg-blue-600 hover:bg-blue-500 text-white`}
        aria-label="Double (D) - double bet and take one card"
      >
        Double <span className="text-xs opacity-80">(D)</span>
      </motion.button>
      <motion.button
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => {
          playChip();
          playDeal();
          split(activeHandIndex);
        }}
        disabled={!canSplitActive}
        className={`${btnClass} bg-amber-600 hover:bg-amber-500 text-white`}
        aria-label="Split (P) - split pair into two hands"
      >
        Split <span className="text-xs opacity-80">(P)</span>
      </motion.button>
      <motion.button
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => surrender(activeHandIndex)}
        disabled={!canSurrenderActive}
        className={`${btnClass} bg-red-600/80 hover:bg-red-600 text-white`}
        aria-label="Surrender - fold and get half bet back"
      >
        Surrender
      </motion.button>
    </div>
  );
}
