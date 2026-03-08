"use client";

import { motion } from "framer-motion";
import { ChipStack } from "./ChipStack";
import { useGameStore } from "@/store/gameStore";

const DENOMINATIONS = [1, 5, 25, 100, 500];

export function BettingArea() {
  const { phase, balance, currentBet, placeBet, clearBet } = useGameStore();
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
            className="px-3 py-1.5 text-sm rounded-lg bg-red-500/80 hover:bg-red-500 text-white"
          >
            Clear
          </motion.button>
        )}
      </div>

      {isBetting && (
        <div className="flex gap-3 flex-wrap justify-center">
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
