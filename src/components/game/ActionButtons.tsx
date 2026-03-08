"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { useGameStore } from "@/store/gameStore";
import {
  canHit,
  canStand,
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
    deal,
    hit,
    stand,
    double,
    split,
    surrender,
    startNewRound,
  } = useGameStore();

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
      >
        Deal
      </motion.button>
    );
  }

  if (phase === "RESULT") {
    return (
      <motion.button
        type="button"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => {
          playChip();
          startNewRound();
        }}
        className="px-8 py-4 rounded-xl bg-gold hover:bg-gold-light text-felt-dark font-bold text-lg shadow-lg"
      >
        New Round
      </motion.button>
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
      >
        Hit (H)
      </motion.button>
      <motion.button
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => stand(activeHandIndex)}
        className={`${btnClass} bg-gray-600 hover:bg-gray-500 text-white`}
      >
        Stand (S)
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
      >
        Double (D)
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
      >
        Split (P)
      </motion.button>
      <motion.button
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => surrender(activeHandIndex)}
        disabled={!canSurrenderActive}
        className={`${btnClass} bg-red-600/80 hover:bg-red-600 text-white`}
      >
        Surrender
      </motion.button>
    </div>
  );
}
