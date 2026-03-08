"use client";

import { useCallback, useEffect } from "react";
import { useGameStore } from "@/store/gameStore";

export function useGameActions(
  playDeal: () => void,
  playChip: () => void,
  playWin: () => void,
  playLose: () => void
) {
  const roundHistory = useGameStore((s) => s.roundHistory);

  useEffect(() => {
    if (roundHistory.length === 0) return;
    const last = roundHistory[roundHistory.length - 1];
    if (last.outcome === "WIN" || last.outcome === "BLACKJACK") playWin();
    else if (last.outcome === "LOSS") playLose();
  }, [roundHistory, playWin, playLose]);
}
