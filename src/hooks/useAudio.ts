"use client";

import { useCallback, useRef } from "react";
import {
  playDealSound,
  playChipSound,
  playWinSound,
  playLoseSound,
} from "@/lib/audio";

export function useAudio() {
  const enabledRef = useRef(false);

  const enable = useCallback(() => {
    enabledRef.current = true;
  }, []);

  const playDeal = useCallback(() => {
    if (enabledRef.current) playDealSound();
  }, []);

  const playChip = useCallback(() => {
    if (enabledRef.current) playChipSound();
  }, []);

  const playWin = useCallback(() => {
    if (enabledRef.current) playWinSound();
  }, []);

  const playLose = useCallback(() => {
    if (enabledRef.current) playLoseSound();
  }, []);

  return { enable, playDeal, playChip, playWin, playLose };
}
