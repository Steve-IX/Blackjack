"use client";

import { motion } from "framer-motion";
import { Card } from "./Card";
import { evaluateHand } from "@/game/hand";
import type { Outcome, PlayerHandState, Card as CardType } from "@/game/types";
import { staggerContainer, winPulse, lossShake } from "@/animations/cardVariants";

interface CardHandProps {
  hand: PlayerHandState;
  handIndex: number;
  dealerHand?: { cards: CardType[]; hiddenCount: number };
  isDealer?: boolean;
  isActive?: boolean;
  outcome?: Outcome;
  dealerHoleCardFlipping?: boolean;
}

export function CardHand({
  hand,
  handIndex,
  dealerHand,
  isDealer = false,
  isActive = false,
  outcome,
  dealerHoleCardFlipping = false,
}: CardHandProps) {
  const cards = isDealer && dealerHand ? dealerHand.cards : hand.cards;
  const hiddenCount = isDealer && dealerHand ? dealerHand.hiddenCount : 0;

  const dealerValue = isDealer && dealerHand
    ? evaluateHand(
        hiddenCount > 0 ? dealerHand.cards.slice(0, -hiddenCount) : dealerHand.cards
      ).value
    : 0;

  const isWin = outcome === "WIN" || outcome === "BLACKJACK";
  const isLoss = outcome === "LOSS";
  const resultVariant = isWin ? "win" : isLoss ? "loss" : "animate";

  return (
    <motion.div
      variants={{
        ...staggerContainer,
        win: { ...staggerContainer.animate, ...winPulse.animate },
        loss: { ...staggerContainer.animate, ...lossShake.animate },
      }}
      initial="initial"
      animate={outcome ? resultVariant : "animate"}
      className={`flex flex-col items-center gap-2 ${isActive ? "ring-2 ring-gold rounded-lg p-2" : ""}`}
    >
      <div className="flex gap-1 md:gap-2 flex-wrap justify-center">
        {cards.map((card, i) => (
          <Card
            key={card.id}
            card={card}
            faceDown={isDealer && i >= cards.length - hiddenCount}
            index={i}
            isFlipping={
              isDealer &&
              dealerHoleCardFlipping &&
              i === cards.length - hiddenCount &&
              hiddenCount > 0
            }
          />
        ))}
      </div>
      {isDealer && (
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-gold">
            {hiddenCount > 0 ? `${dealerValue} + ?` : dealerValue}
          </span>
        </div>
      )}
      {!isDealer && (
        <div className="flex items-center gap-2">
          <span
            className={`text-lg font-bold ${
              hand.isBust ? "text-red-400" : "text-gold"
            }`}
          >
            {hand.value}
          </span>
          {hand.isBlackjack && (
            <span className="text-gold font-bold text-sm">Blackjack!</span>
          )}
        </div>
      )}
    </motion.div>
  );
}
