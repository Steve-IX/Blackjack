"use client";

import { useCallback, useRef } from "react";
import {
  playDealSound,
  playChipSound,
  playWinSound,
  playLoseSound,
} from "@/lib/audio";

export function useAudio(soundEnabled = true) {
  const enabledRef = useRef(false);

  const enable = useCallback(() => {
    enabledRef.current = true;
  }, []);

  const shouldPlay = useCallback(() => {
    return enabledRef.current && soundEnabled;
  }, [soundEnabled]);

  const playDeal = useCallback(() => {
    if (shouldPlay()) playDealSound();
  }, [shouldPlay]);

  const playChip = useCallback(() => {
    if (shouldPlay()) playChipSound();
  }, [shouldPlay]);

  const playWin = useCallback(() => {
    if (shouldPlay()) playWinSound();
  }, [shouldPlay]);

  const playLose = useCallback(() => {
    if (shouldPlay()) playLoseSound();
  }, [shouldPlay]);

  return { enable, playDeal, playChip, playWin, playLose };
}
