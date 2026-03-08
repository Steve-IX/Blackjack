"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useGameStore } from "@/store/gameStore";

interface StatsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export function StatsPanel({ isOpen, onClose }: StatsPanelProps) {
  const { stats, balance } = useGameStore();
  const INITIAL_BALANCE = 1000;
  const profit = balance - INITIAL_BALANCE;
  const winRate =
    stats.totalHands > 0
      ? ((stats.wins + stats.blackjacks) / stats.totalHands) * 100
      : 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="stats-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative bg-felt-dark rounded-2xl p-6 shadow-2xl border-2 border-gold/30 max-w-sm w-full"
          >
            <h2 id="stats-title" className="text-xl font-bold text-gold font-casino mb-6">
              Statistics
            </h2>

            <div className="space-y-4 text-white/90">
              <div className="flex justify-between">
                <span>Total hands</span>
                <span className="font-bold text-white">{stats.totalHands}</span>
              </div>
              <div className="flex justify-between">
                <span>Wins</span>
                <span className="font-bold text-green-400">{stats.wins}</span>
              </div>
              <div className="flex justify-between">
                <span>Blackjacks</span>
                <span className="font-bold text-gold">{stats.blackjacks}</span>
              </div>
              <div className="flex justify-between">
                <span>Losses</span>
                <span className="font-bold text-red-400">{stats.losses}</span>
              </div>
              <div className="flex justify-between">
                <span>Pushes</span>
                <span className="font-bold text-gray-400">{stats.pushes}</span>
              </div>
              <hr className="border-white/20" />
              <div className="flex justify-between">
                <span>Win rate</span>
                <span className="font-bold text-white">{winRate.toFixed(1)}%</span>
              </div>
              <div className="flex justify-between">
                <span>Profit / Loss</span>
                <span
                  className={`font-bold ${profit >= 0 ? "text-green-400" : "text-red-400"}`}
                >
                  {profit >= 0 ? "+" : ""}${profit}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="mt-6 w-full px-4 py-3 rounded-xl bg-gold hover:bg-gold-light text-felt-dark font-bold"
            >
              Close
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
