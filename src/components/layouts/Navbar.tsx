/* eslint-disable @next/next/no-html-link-for-pages */
"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Zap, Search, ShoppingCart } from "lucide-react";
import SwapTheme from "@/components/ui/SwapTheme";

interface NavbarProps {
  cartCount: number;
  searchQuery: string;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onSearchChange: (val: string) => void;
}

export default function Navbar({
  cartCount,
  searchQuery,
  theme,
  onToggleTheme,
  onSearchChange,
}: NavbarProps) {
  const router = useRouter();

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      const trimmed = searchQuery.trim();
      router.push(trimmed ? `/katalog?q=${encodeURIComponent(trimmed)}` : "/katalog");
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-blue-400/15 bg-brand-navy text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-3">
          {/* Brand Logo */}
          <a href="/" className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-electric text-white">
              <Zap className="h-5 w-5 text-brand-accent" />
            </div>
            <span className="font-heading text-lg font-extrabold tracking-tight text-white sm:text-xl">
              Jagoan<span className="text-brand-accent">Brosur</span>
            </span>
          </a>

          {/* Search Desktop */}
          <div className="mx-2 hidden max-w-xs flex-1 xl:flex">
            <div className="relative w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Cari brosur, kalender, kartu nama..."
                className="w-full rounded-lg border border-blue-400/20 bg-brand-primary/50 py-2 pl-9 pr-3 text-sm text-white placeholder-blue-200/60 focus:border-brand-electric focus:outline-none"
              />
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-blue-200/70" />
            </div>
          </div>

          {/* Nav Links */}
          <nav className="hidden items-center gap-5 text-sm font-medium text-blue-100 md:flex">
            <a href="/" className="hover:text-white">
              Beranda
            </a>
            <a href="/katalog" className="hover:text-white">
              Katalog
            </a>
            <a href="#footer" className="hover:text-white">
              Kontak
            </a>
            <span className="h-4 w-px bg-blue-400/25" />
            <a href="/login" className="hover:text-brand-accent">
              Login
            </a>
            <a
              href="/register"
              className="rounded-lg bg-brand-accent px-3.5 py-1.5 text-xs font-extrabold text-brand-navy transition hover:bg-brand-accent-hover"
            >
              Register
            </a>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <SwapTheme theme={theme} onToggle={onToggleTheme} />

            <button
              type="button"
              onClick={() => router.push("/keranjang")}
              aria-label="Keranjang"
              className="relative rounded-lg border border-blue-400/20 bg-brand-primary/50 p-2 text-blue-100 transition hover:border-brand-electric hover:text-white"
            >
              <ShoppingCart className="h-4 w-4" />
              <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-brand-accent text-[10px] font-extrabold text-brand-navy">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Search Mobile & Tablet */}
        <div className="pb-3 xl:hidden">
          <div className="relative w-full">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder="Cari brosur, kalender, kartu nama..."
              className="w-full rounded-lg border border-blue-400/20 bg-brand-primary/50 py-2 pl-9 pr-3 text-xs text-white placeholder-blue-200/60 focus:border-brand-electric focus:outline-none sm:text-sm"
            />
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-blue-200/70" />
          </div>
        </div>
      </div>
    </header>
  );
}