"use client";

import { motion } from "framer-motion";
import type { Card as CardType } from "@/game/types";
import { cardDeal, cardFlip } from "@/animations/cardVariants";

const SUIT_SYMBOLS: Record<string, string> = {
  hearts: "♥",
  diamonds: "♦",
  clubs: "♣",
  spades: "♠",
};

const SUIT_COLORS: Record<string, string> = {
  hearts: "text-red-600",
  diamonds: "text-red-600",
  clubs: "text-gray-900",
  spades: "text-gray-900",
};

interface CardProps {
  card: CardType;
  faceDown?: boolean;
  index?: number;
  flip?: boolean;
}

export function Card({ card, faceDown = false, index = 0, flip = false }: CardProps) {
  const suitColor = SUIT_COLORS[card.suit] ?? "text-gray-900";
  const symbol = SUIT_SYMBOLS[card.suit] ?? "?";

  if (faceDown) {
    return (
      <motion.div
        layout
        variants={cardDeal}
        initial="initial"
        animate="animate"
        transition={{ delay: index * 0.08 }}
        className="w-[72px] h-[100px] md:w-[80px] md:h-[112px] rounded-lg bg-gradient-to-br from-indigo-800 to-indigo-900 border-2 border-indigo-600 shadow-card flex items-center justify-center"
      >
        <div className="w-full h-full rounded-md bg-gradient-to-br from-indigo-600/50 to-indigo-800/50 flex items-center justify-center">
          <span className="text-3xl text-indigo-300/60">?</span>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      layout
      variants={cardDeal}
      initial="initial"
      animate="animate"
      transition={{ delay: index * 0.08 }}
      style={{ transformStyle: "preserve-3d" }}
      className="w-[72px] h-[100px] md:w-[80px] md:h-[112px] rounded-lg bg-white border border-gray-200 shadow-card overflow-hidden flex flex-col p-1.5"
    >
      <div className="flex flex-col flex-1 min-w-0">
        <span className={`text-sm font-bold ${suitColor}`}>
          {card.rank}{symbol}
        </span>
        <div className="flex-1 flex items-center justify-center">
          <span className={`text-2xl md:text-3xl font-bold ${suitColor}`}>
            {symbol}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
