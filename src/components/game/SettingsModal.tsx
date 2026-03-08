"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGameStore } from "@/store/gameStore";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { deckCount, setDeckCount, soundEnabled, setSoundEnabled, theme, setTheme } =
    useGameStore();
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      window.addEventListener("keydown", handler);
    }
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const focusables = modalRef.current?.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const first = focusables?.[0] as HTMLElement | undefined;
    first?.focus();
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="settings-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            ref={modalRef}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative bg-felt-dark rounded-2xl p-6 shadow-2xl border-2 border-gold/30 max-w-md w-full"
          >
            <h2 id="settings-title" className="text-xl font-bold text-gold font-casino mb-6">
              Settings
            </h2>

            <div className="space-y-6">
              <div>
                <label className="block text-white/90 text-sm font-medium mb-2">
                  Deck count (1–8)
                </label>
                <div className="flex gap-2 flex-wrap">
                  {[1, 2, 4, 6, 8].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setDeckCount(n)}
                      className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                        deckCount === n
                          ? "bg-gold text-felt-dark"
                          : "bg-white/10 text-white hover:bg-white/20"
                      }`}
                      aria-pressed={deckCount === n}
                      aria-label={`Use ${n} deck${n > 1 ? "s" : ""}`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-white/90 text-sm font-medium mb-2">Table theme</label>
                <div className="flex gap-2 flex-wrap">
                  {(["classic", "red", "dark"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTheme(t)}
                      className={`px-4 py-2 rounded-lg font-semibold capitalize transition-colors ${
                        theme === t
                          ? "bg-gold text-felt-dark"
                          : "bg-white/10 text-white hover:bg-white/20"
                      }`}
                      aria-pressed={theme === t}
                      aria-label={`${t} theme`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-white/90 text-sm font-medium">Sound effects</span>
                <button
                  type="button"
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                    soundEnabled ? "bg-green-600 text-white" : "bg-gray-600 text-white/80"
                  }`}
                  aria-pressed={!soundEnabled}
                  aria-label={soundEnabled ? "Mute sound" : "Unmute sound"}
                >
                  {soundEnabled ? "On" : "Off"}
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="mt-6 w-full px-4 py-3 rounded-xl bg-gold hover:bg-gold-light text-felt-dark font-bold"
              autoFocus
            >
              Done
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
