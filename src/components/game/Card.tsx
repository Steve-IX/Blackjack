"use client";

import { memo } from "react";
import { motion } from "framer-motion";
import type { Card as CardType, Suit } from "@/game/types";
import { cardDeal, cardFlip } from "@/animations/cardVariants";
import { CardBack } from "./CardBack";
import { SuitIcon } from "./SuitIcon";

const SUIT_COLORS: Record<Suit, string> = {
  hearts: "#dc2626",
  diamonds: "#dc2626",
  clubs: "#171717",
  spades: "#171717",
};

const cardFaceStyle: React.CSSProperties = {
  backfaceVisibility: "hidden",
  WebkitBackfaceVisibility: "hidden",
};

interface CardProps {
  card: CardType;
  faceDown?: boolean;
  index?: number;
  flip?: boolean;
  isFlipping?: boolean;
}

function CardFace({ card, suitColor }: { card: CardType; suitColor: string }) {
  return (
    <div
      className="absolute inset-0 rounded-lg overflow-hidden flex flex-col font-casino"
      style={{
        ...cardFaceStyle,
        background: "linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)",
        border: "1px solid rgba(0,0,0,0.08)",
        boxShadow:
          "inset 1px 1px 0 rgba(255,255,255,0.9), inset -1px -1px 0 rgba(0,0,0,0.05), 0 4px 6px -1px rgba(0,0,0,0.2)",
      }}
    >
      <div className="flex flex-col flex-1 min-w-0 p-1.5">
        <div className="flex items-start justify-between gap-1">
          <span className="text-sm font-bold leading-tight" style={{ color: suitColor }}>
            {card.rank}
          </span>
          <SuitIcon suit={card.suit} size={14} style={{ color: suitColor }} />
        </div>
        <div className="flex-1 flex items-center justify-center min-h-0">
          <SuitIcon suit={card.suit} size={36} style={{ color: suitColor }} />
        </div>
      </div>
    </div>
  );
}

export const Card = memo(function Card({ card, faceDown = false, index = 0, isFlipping = false }: CardProps) {
  const suitColor = SUIT_COLORS[card.suit];

  if (faceDown && isFlipping) {
    return (
      <motion.div
        layout
        variants={cardDeal}
        initial="initial"
        animate="animate"
        transition={{ delay: index * 0.08 }}
        className="w-[72px] h-[100px] md:w-[80px] md:h-[112px] relative"
        style={{ perspective: "400px" }}
      >
        <motion.div
          className="relative w-full h-full"
          style={{ transformStyle: "preserve-3d" }}
          initial={{ rotateY: 0 }}
          animate={{ rotateY: 180 }}
          transition={{ duration: 0.45, ease: "easeInOut" }}
        >
          <div
            className="absolute inset-0"
            style={{ ...cardFaceStyle, transform: "rotateY(0deg)" }}
          >
            <CardBack className="w-full h-full" />
          </div>
          <div
            className="absolute inset-0"
            style={{ ...cardFaceStyle, transform: "rotateY(180deg)" }}
          >
            <CardFace card={card} suitColor={suitColor} />
          </div>
        </motion.div>
      </motion.div>
    );
  }

  if (faceDown) {
    return (
      <motion.div
        layout
        variants={cardDeal}
        initial="initial"
        animate="animate"
        transition={{ delay: index * 0.08 }}
        className="w-[72px] h-[100px] md:w-[80px] md:h-[112px] flex items-center justify-center"
      >
        <CardBack className="w-full h-full" />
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
      className="w-[72px] h-[100px] md:w-[80px] md:h-[112px] rounded-lg overflow-hidden flex flex-col font-casino"
      style={{
        transformStyle: "preserve-3d",
        background: "linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)",
        border: "1px solid rgba(0,0,0,0.08)",
        boxShadow:
          "inset 1px 1px 0 rgba(255,255,255,0.9), inset -1px -1px 0 rgba(0,0,0,0.05), 0 4px 6px -1px rgba(0,0,0,0.2), 0 2px 4px -2px rgba(0,0,0,0.15)",
      }}
    >
      <div className="flex flex-col flex-1 min-w-0 p-1.5">
        <div className="flex items-start justify-between gap-1">
          <span
            className="text-sm font-bold leading-tight"
            style={{ color: suitColor }}
          >
            {card.rank}
          </span>
          <SuitIcon suit={card.suit} size={14} style={{ color: suitColor }} />
        </div>
        <div className="flex-1 flex items-center justify-center min-h-0">
          <SuitIcon suit={card.suit} size={36} style={{ color: suitColor }} />
        </div>
      </div>
    </motion.div>
  );
});
