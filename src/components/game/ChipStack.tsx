"use client";

import { motion } from "framer-motion";
import { chipStack } from "@/animations/cardVariants";

const CHIP_CONFIG: Record<number, { color: string; label: string }> = {
  1: { color: "bg-white border-red-500", label: "1" },
  5: { color: "bg-red-500 border-red-700", label: "5" },
  25: { color: "bg-green-600 border-green-800", label: "25" },
  100: { color: "bg-blue-600 border-blue-800", label: "100" },
  500: { color: "bg-purple-600 border-purple-800", label: "500" },
};

interface ChipStackProps {
  denomination: number;
  count: number;
  onClick: () => void;
}

export function ChipStack({ denomination, count, onClick }: ChipStackProps) {
  const config = CHIP_CONFIG[denomination];
  if (!config) return null;

  return (
    <motion.button
      type="button"
      variants={chipStack}
      initial="initial"
      animate="animate"
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className="relative flex flex-col items-center gap-0"
      disabled={count <= 0}
    >
      <div
        className={`w-12 h-12 md:w-14 md:h-14 rounded-full border-4 ${config.color} shadow-chip flex items-center justify-center cursor-pointer hover:brightness-110 transition-all disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        <span className="text-white font-bold text-sm md:text-base drop-shadow-md">
          {config.label}
        </span>
      </div>
      {count > 0 && (
        <span className="text-xs text-gold font-medium">{count}</span>
      )}
    </motion.button>
  );
}
