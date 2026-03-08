"use client";

import { motion } from "framer-motion";
import { useShallow } from "zustand/react/shallow";
import { ChipStack } from "./ChipStack";
import { useGameStore } from "@/store/gameStore";

const DENOMINATIONS = [1, 5, 25, 100, 500];

export function BettingArea() {
  const { phase, balance, currentBet, placeBet, clearBet, betAllIn } =
    useGameStore(
      useShallow((s) => ({
        phase: s.phase,
        balance: s.balance,
        currentBet: s.currentBet,
        placeBet: s.placeBet,
        clearBet: s.clearBet,
        betAllIn: s.betAllIn,
      }))
    );
  const isBetting = phase === "BETTING";

  return (
    <div className="flex flex-col gap-4 p-4 rounded-xl bg-black/20 backdrop-blur-sm border border-white/10">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-white/70">Balance</p>
          <p className="text-xl font-bold text-gold">${balance}</p>
        </div>
        <div>
          <p className="text-sm text-white/70">Current Bet</p>
          <p className="text-xl font-bold text-white">${currentBet}</p>
        </div>
        {currentBet > 0 && isBetting && (
          <motion.button
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={clearBet}
            className="px-3 py-1.5 text-sm rounded-lg bg-red-500/80 hover:bg-red-500 text-white min-h-[44px] min-w-[44px]"
            aria-label="Clear bet"
          >
            Clear
          </motion.button>
        )}
      </div>

      {isBetting && (
        <div className="flex gap-3 flex-wrap justify-center items-center">
          <motion.button
            type="button"
            onClick={() => {
              if (balance > 0) betAllIn();
            }}
            disabled={balance <= 0}
            whileHover={balance > 0 ? { scale: 1.02 } : {}}
            whileTap={balance > 0 ? { scale: 0.98 } : {}}
            className="px-3 py-2 text-xs font-bold rounded-lg bg-gold/20 hover:bg-gold/30 text-gold border border-gold/50 disabled:opacity-40 disabled:cursor-not-allowed"
            aria-label="Bet entire balance"
          >
            All In
          </motion.button>
          {DENOMINATIONS.map((denom) => (
            <ChipStack
              key={denom}
              denomination={denom}
              count={Math.floor(balance / denom)}
              onClick={() => placeBet(denom)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
