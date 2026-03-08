"use client";

import { useEffect } from "react";
import { useGameStore } from "@/store/gameStore";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useGameStore((s) => s.theme);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  return <>{children}</>;
}
