"use client";

import { useCallback } from "react";
import { motion } from "framer-motion";
import { useGameStore } from "@/store/gameStore";
import { BettingArea } from "./BettingArea";
import { CardHand } from "./CardHand";
import { ActionButtons } from "./ActionButtons";
import { useAudio } from "@/hooks/useAudio";
import { useGameActions } from "@/hooks/useGameActions";
import { evaluateHand } from "@/game/hand";

export function BlackjackTable() {
  const { enable, playDeal, playChip, playWin, playLose } = useAudio();
  useGameActions(playDeal, playChip, playWin, playLose);

  const handleInteraction = useCallback(() => {
    enable();
  }, [enable]);

  const {
    phase,
    playerHands,
    dealerHand,
    activeHandIndex,
    roundHistory,
  } = useGameStore();

  const dealerEval = dealerHand.cards.length
    ? evaluateHand(dealerHand.cards)
    : null;

  return (
    <div
      className="w-full max-w-4xl"
      onMouseDown={handleInteraction}
      onTouchStart={handleInteraction}
    >
      <div className="rounded-3xl bg-felt border-4 border-gold-dark shadow-2xl overflow-hidden relative">
        {/* Felt texture overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.1)_0%,transparent_70%)] pointer-events-none" />

        <div className="relative p-6 md:p-8 space-y-6">
          {/* Header / Balance */}
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gold">Blackjack</h1>
            <BettingArea />
          </div>

          {/* Dealer area */}
          <div className="space-y-2">
            <p className="text-white/80 text-sm font-medium">Dealer</p>
            {dealerHand.cards.length > 0 ? (
              <CardHand
                hand={
                  dealerEval
                    ? {
                        ...dealerEval,
                        bet: 0,
                        isComplete: true,
                        isDoubled: false,
                        isSurrendered: false,
                      }
                    : {
                        cards: dealerHand.cards,
                        value: 0,
                        isBlackjack: false,
                        isBust: false,
                        isSoft: false,
                        bet: 0,
                        isComplete: true,
                        isDoubled: false,
                        isSurrendered: false,
                      }
                }
                handIndex={0}
                dealerHand={dealerHand}
                isDealer
              />
            ) : (
              <div className="h-24 flex items-center justify-center" />
            )}
          </div>

          {/* Result banner */}
          {phase === "RESULT" && roundHistory.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center"
            >
              {roundHistory.slice(-playerHands.length).map((r, i) => (
                <p key={i} className="text-gold font-bold text-lg">
                  {r.outcome === "BLACKJACK" && "Blackjack! +" + r.payout}
                  {r.outcome === "WIN" && "You win! +" + r.payout}
                  {r.outcome === "LOSS" && "Dealer wins"}
                  {r.outcome === "PUSH" && "Push"}
                  {r.outcome === "SURRENDER" && "Surrendered"}
                </p>
              ))}
            </motion.div>
          )}

          {/* Player area */}
          <div className="space-y-4">
            <p className="text-white/80 text-sm font-medium">Your hand</p>
            <div className="flex flex-wrap gap-6 justify-center">
              {playerHands.map((hand, i) => (
                <CardHand
                  key={i}
                  hand={hand}
                  handIndex={i}
                  isActive={phase === "PLAYER_TURN" && activeHandIndex === i}
                />
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-center pt-4">
            <ActionButtons playDeal={playDeal} playChip={playChip} />
          </div>
        </div>
      </div>
    </div>
  );
}
