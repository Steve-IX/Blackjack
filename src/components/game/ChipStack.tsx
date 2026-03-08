"use client";

import { memo } from "react";
import { motion } from "framer-motion";
import { chipStack } from "@/animations/cardVariants";

const CHIP_CONFIG: Record<
  number,
  { bgClass: string; borderClass: string; label: string }
> = {
  1: { bgClass: "bg-gradient-to-br from-white to-gray-200", borderClass: "border-red-500", label: "1" },
  5: { bgClass: "bg-gradient-to-br from-red-500 to-red-600", borderClass: "border-red-700", label: "5" },
  25: {
    bgClass: "bg-gradient-to-br from-green-600 to-green-700",
    borderClass: "border-green-800",
    label: "25",
  },
  100: {
    bgClass: "bg-gradient-to-br from-blue-600 to-blue-700",
    borderClass: "border-blue-800",
    label: "100",
  },
  500: {
    bgClass: "bg-gradient-to-br from-purple-600 to-purple-700",
    borderClass: "border-purple-800",
    label: "500",
  },
};

interface ChipStackProps {
  denomination: number;
  count: number;
  onClick: () => void;
}

export const ChipStack = memo(function ChipStack({ denomination, count, onClick }: ChipStackProps) {
  const config = CHIP_CONFIG[denomination];
  if (!config) return null;

  return (
    <motion.button
      type="button"
      variants={chipStack}
      initial="initial"
      animate="animate"
      whileHover={{ scale: 1.1, y: -2 }}
      whileTap={{ scale: 0.95 }}
      onClick={() => {
        if (typeof navigator !== "undefined" && navigator.vibrate) {
          navigator.vibrate(10);
        }
        onClick();
      }}
      className="relative flex flex-col items-center gap-0 min-w-[56px] min-h-[56px] md:min-w-[60px] md:min-h-[60px]"
      disabled={count <= 0}
      aria-label={`Add $${denomination} chip to bet`}
    >
      <div
        className={`w-12 h-12 md:w-14 md:h-14 rounded-full border-4 ${config.borderClass} ${config.bgClass} shadow-chip-3d flex items-center justify-center cursor-pointer transition-shadow hover:shadow-chip-hover disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-chip-3d`}
      >
        <span className="text-white font-bold text-sm md:text-base drop-shadow-md font-casino">
          {config.label}
        </span>
      </div>
      {count > 0 && (
        <span className="text-xs text-gold font-medium mt-0.5">{count} left</span>
      )}
    </motion.button>
  );
});
