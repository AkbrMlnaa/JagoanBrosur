"use client";

import React from "react";
import { Sun, Moon } from "lucide-react";

interface SwapThemeProps {
  theme: "light" | "dark";
  onToggle: () => void;
}

export default function SwapTheme({ theme, onToggle }: SwapThemeProps) {
  const isLight = theme === "light";

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isLight ? "Aktifkan Mode Gelap" : "Aktifkan Mode Terang"}
      title={isLight ? "Mode Terang (Klik untuk Gelap)" : "Mode Gelap (Klik untuk Terang)"}
      className="inline-flex items-center justify-center rounded-lg border border-blue-400/25 bg-brand-primary/60 p-2 text-blue-100 transition hover:border-brand-accent hover:text-brand-accent"
    >
      {isLight ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4 text-brand-accent" />}
    </button>
  );
}