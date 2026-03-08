"use client";

import { motion } from "framer-motion";
import { useGameStore, INITIAL_BALANCE } from "@/store/gameStore";

interface GameOverModalProps {
  isOpen: boolean;
  onNewGame: () => void;
}

export function GameOverModal({ isOpen, onNewGame }: GameOverModalProps) {
  const { stats } = useGameStore();
  const winRate =
    stats.totalHands > 0
      ? ((stats.wins + stats.blackjacks) / stats.totalHands) * 100
      : 0;

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-over-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="relative bg-gradient-to-b from-gray-900 to-gray-950 rounded-2xl p-8 shadow-2xl border-2 border-red-500/50 max-w-md w-full text-center"
      >
        <h2
          id="game-over-title"
          className="text-3xl font-bold text-red-400 font-casino mb-2"
        >
          Game Over
        </h2>
        <p className="text-white/70 text-sm mb-6">
          You&apos;ve run out of chips. Here&apos;s how your session went:
        </p>

        <div className="space-y-3 text-left mb-8 bg-black/30 rounded-xl p-4">
          <div className="flex justify-between text-white/90">
            <span>Total hands played</span>
            <span className="font-bold">{stats.totalHands}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-white/90">Wins</span>
            <span className="font-bold text-green-400">{stats.wins}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-white/90">Blackjacks</span>
            <span className="font-bold text-amber-400">{stats.blackjacks}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-white/90">Losses</span>
            <span className="font-bold text-red-400">{stats.losses}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-white/90">Pushes</span>
            <span className="font-bold text-gray-400">{stats.pushes}</span>
          </div>
          <hr className="border-white/20 my-2" />
          <div className="flex justify-between">
            <span className="text-white/90">Win rate</span>
            <span className="font-bold text-white">
              {winRate.toFixed(1)}%
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-white/90">Session result</span>
            <span className="font-bold text-red-400">-${INITIAL_BALANCE}</span>
          </div>
        </div>

        <motion.button
          type="button"
          onClick={onNewGame}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full px-6 py-4 rounded-xl bg-gold hover:bg-gold-light text-felt-dark font-bold text-lg shadow-lg"
          aria-label="Start a brand new game"
        >
          New Game — Start Fresh
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
