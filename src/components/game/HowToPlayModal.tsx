"use client";

import { motion, AnimatePresence } from "framer-motion";

interface HowToPlayModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HowToPlayModal({ isOpen, onClose }: HowToPlayModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rules-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative bg-felt-dark rounded-2xl p-6 shadow-2xl border-2 border-gold/30 max-w-lg w-full my-8"
          >
            <h2 id="rules-title" className="text-xl font-bold text-gold font-casino mb-6">
              How to Play
            </h2>

            <div className="space-y-4 text-white/90 text-sm leading-relaxed">
              <p>
                <strong className="text-white">Goal:</strong> Get closer to 21 than the dealer
                without going over.
              </p>
              <p>
                <strong className="text-white">Card values:</strong> Number cards = face value.
                Face cards (J, Q, K) = 10. Ace = 1 or 11.
              </p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li><strong>Hit</strong> (H) — Take another card</li>
                <li><strong>Stand</strong> (S) — Keep your hand</li>
                <li><strong>Double</strong> (D) — Double bet, take one card (first two only)</li>
                <li><strong>Split</strong> (P) — Split pairs into two hands</li>
                <li><strong>Surrender</strong> — Fold and get half your bet back (first two only)</li>
              </ul>
              <p>
                <strong className="text-white">Dealer rules:</strong> Dealer stands on 17 (hard
                or soft).
              </p>
              <p>
                <strong className="text-white">Payouts:</strong> Blackjack pays 3:2. Normal win
                pays 1:1. Push returns your bet.
              </p>
              <p>
                <strong className="text-white">Shortcuts:</strong> H, S, D, P for actions. N for
                New Round.
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="mt-6 w-full px-4 py-3 rounded-xl bg-gold hover:bg-gold-light text-felt-dark font-bold"
            >
              Got it
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
