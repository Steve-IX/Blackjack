"use client";

import { useCallback, useState } from "react";
import { motion } from "framer-motion";
import { useGameStore } from "@/store/gameStore";
import { BettingArea } from "./BettingArea";
import { CardHand } from "./CardHand";
import { ActionButtons } from "./ActionButtons";
import { SettingsModal } from "./SettingsModal";
import { StatsPanel } from "./StatsPanel";
import { HowToPlayModal } from "./HowToPlayModal";
import { GameOverModal } from "./GameOverModal";
import { useAudio } from "@/hooks/useAudio";
import { useGameActions } from "@/hooks/useGameActions";
import { evaluateHand } from "@/game/hand";

export function BlackjackTable() {
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const { enable, playDeal, playChip, playWin, playLose } = useAudio(soundEnabled);
  useGameActions(playDeal, playChip, playWin, playLose);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);

  const handleInteraction = useCallback(() => {
    enable();
  }, [enable]);

  const {
    phase,
    playerHands,
    dealerHand,
    activeHandIndex,
    roundHistory,
    dealerHoleCardFlipping,
    balance,
    startNewGame,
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
      <div className="rounded-[2rem] overflow-hidden relative shadow-2xl">
        {/* Wood rail */}
        <div
          className="absolute inset-0 rounded-[2rem] p-2 pointer-events-none"
          style={{
            background: "linear-gradient(180deg, #8b6914 0%, #6b4e0f 30%, #4a360a 100%)",
            boxShadow:
              "inset 0 2px 4px rgba(255,255,255,0.2), inset 0 -2px 4px rgba(0,0,0,0.4)",
          }}
        >
          <div className="absolute inset-2 rounded-[1.5rem] felt-texture bg-felt-theme pointer-events-none" />
          <div className="absolute inset-2 rounded-[1.5rem] bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.15)_0%,transparent_70%)] pointer-events-none" />
        </div>

        <div className="relative p-6 md:p-8 space-y-6">
          {/* Header / Balance */}
          <div className="flex flex-wrap justify-between items-center gap-4">
            <h1 className="text-2xl md:text-3xl font-bold text-gold font-casino drop-shadow-sm">
              Blackjack
            </h1>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRulesOpen(true)}
                className="px-3 py-1.5 text-sm rounded-lg bg-white/10 hover:bg-white/20 text-white/90"
                aria-label="How to play"
              >
                Rules
              </button>
              <button
                type="button"
                onClick={() => setStatsOpen(true)}
                className="px-3 py-1.5 text-sm rounded-lg bg-white/10 hover:bg-white/20 text-white/90"
                aria-label="View statistics"
              >
                Stats
              </button>
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="px-3 py-1.5 text-sm rounded-lg bg-white/10 hover:bg-white/20 text-white/90"
                aria-label="Settings"
              >
                Settings
              </button>
            </div>
            <BettingArea />
          </div>

          <SettingsModal isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
          <StatsPanel isOpen={statsOpen} onClose={() => setStatsOpen(false)} />
          <HowToPlayModal isOpen={rulesOpen} onClose={() => setRulesOpen(false)} />
          <GameOverModal
            isOpen={balance === 0 && phase === "RESULT"}
            onNewGame={() => {
              startNewGame();
              if (soundEnabled) playChip();
            }}
          />

          {/* Dealer area */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-white/90 text-sm font-medium">Dealer</p>
              <span className="text-[10px] md:text-xs text-white/60 font-medium px-2 py-1 rounded bg-black/20">
                Stands on 17
              </span>
            </div>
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
                dealerHoleCardFlipping={dealerHoleCardFlipping}
              />
            ) : (
              <div className="h-24 flex items-center justify-center" />
            )}
          </div>

          {/* Result banner + live region for screen readers */}
          {phase === "RESULT" && roundHistory.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center"
              role="status"
              aria-live="polite"
              aria-atomic="true"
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
                  outcome={
                    phase === "RESULT" && roundHistory.length >= playerHands.length
                      ? roundHistory[roundHistory.length - playerHands.length + i]?.outcome
                      : undefined
                  }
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
