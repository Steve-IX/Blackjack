"use client";

import { memo } from "react";
import type { Suit } from "@/game/types";

interface SuitIconProps {
  suit: Suit;
  className?: string;
  size?: number;
  style?: React.CSSProperties;
}

const HEART = (
  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="currentColor" />
);

const DIAMOND = (
  <path d="M12 2L2 12l10 10 10-10L12 2z" fill="currentColor" />
);

const CLUB = (
  <path d="M12 2c-1.66 0-3 1.34-3 3 0 .98.47 1.85 1.2 2.4C8.6 8.1 7 10.4 7 13c0 2.76 2.24 5 5 5s5-2.24 5-5c0-2.6-1.6-4.9-4-5.6.73-.55 1.2-1.42 1.2-2.4 0-1.66-1.34-3-3-3zm0 14c-1.1 0-2-.9-2-2 0-.7.36-1.32.9-1.68.54.36.9.98.9 1.68 0 1.1-.9 2-2 2z" fill="currentColor" />
);

const SPADE = (
  <path d="M12 3c-2.5 4-5 6-5 9 0 2.21 1.79 4 4 4 .5 0 1-.1 1.5-.3-.5.2-1 .3-1.5.3v2h4v-2c-.5 0-1-.1-1.5-.3.5.2 1 .3 1.5.3 2.21 0 4-1.79 4-4 0-3-2.5-5-5-9z" fill="currentColor" />
);

const SUIT_PATHS: Record<Suit, React.ReactNode> = {
  hearts: HEART,
  diamonds: DIAMOND,
  clubs: CLUB,
  spades: SPADE,
};

export const SuitIcon = memo(function SuitIcon({
  suit,
  className = "",
  size = 24,
  style,
}: SuitIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={style}
      aria-hidden
    >
      {SUIT_PATHS[suit]}
    </svg>
  );
});
