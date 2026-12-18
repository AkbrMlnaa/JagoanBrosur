"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  LogIn,
  UserPlus,
  Zap,
} from "lucide-react";
import { useStorefront } from "@/app/layout";
import SwapTheme from "@/components/ui/SwapTheme";
import AuthInput, { AuthMode } from "@/components/ui/AuthInput";

interface AuthPageShellProps {
  mode: AuthMode;
}

const ACCOUNT_PERKS = [
  "Pemesanan cetak lebih cepat untuk brosur, kalender, kartu nama & buku",
  "Kontak & nomor WhatsApp tersimpan untuk koordinasi file cetak",
  "Akses riwayat dan status pesanan cetak Anda",
];

export default function AuthPageShell({ mode }: AuthPageShellProps) {
  const { theme, toggleTheme } = useStorefront();
  const isLight = theme === "light";

  const [activeMode, setActiveMode] = useState<AuthMode>(mode);
  const [cardHeight, setCardHeight] = useState<number | undefined>(undefined);

  const loginRef = useRef<HTMLDivElement | null>(null);
  const registerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setActiveMode(mode);
  }, [mode]);

  useEffect(() => {
    const targetEl =
      activeMode === "register" ? registerRef.current : loginRef.current;
    if (!targetEl) return;

    const updateHeight = () => {
      setCardHeight(targetEl.offsetHeight);
    };

    updateHeight();

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(updateHeight);
      observer.observe(targetEl);
      return () => observer.disconnect();
    }
  }, [activeMode, theme]);

  const isRegister = activeMode === "register";

  const renderModeSwitcher = () => (
    <div
      role="tablist"
      aria-label="Pilih mode autentikasi"
      className={`inline-flex shrink-0 rounded-xl border p-0.5 ${
        isLight
          ? "border-slate-200 bg-slate-100"
          : "border-blue-300/25 bg-brand-navy/75"
      }`}
    >
      <button
        type="button"
        role="tab"
        aria-selected={!isRegister}
        onClick={() => setActiveMode("login")}
        className={`inline-flex items-center gap-1 rounded-[10px] px-2.5 py-1 text-[11px] font-extrabold transition ${
          !isRegister
            ? "bg-brand-accent text-brand-navy"
            : isLight
            ? "text-slate-600 hover:text-slate-900"
            : "text-blue-100/80 hover:text-white"
        }`}
      >
        <LogIn className="h-3 w-3" />
        <span>Masuk</span>
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={isRegister}
        onClick={() => setActiveMode("register")}
        className={`inline-flex items-center gap-1 rounded-[10px] px-2.5 py-1 text-[11px] font-extrabold transition ${
          isRegister
            ? "bg-brand-accent text-brand-navy"
            : isLight
            ? "text-slate-600 hover:text-slate-900"
            : "text-blue-100/80 hover:text-white"
        }`}
      >
        <UserPlus className="h-3 w-3" />
        <span>Daftar</span>
      </button>
    </div>
  );

  return (
    <div
      className={`min-h-screen transition-colors ${
        isLight ? "bg-white text-slate-900" : "bg-brand-navy text-white"
      }`}
    >
      {/* Top Strip Khusus Halaman Auth */}
      <div
        className={`border-b ${
          isLight ? "border-slate-200 bg-white" : "border-blue-400/15 bg-brand-navy"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-electric text-white">
              <Zap className="h-5 w-5 text-brand-accent" />
            </div>
            <span
              className={`font-heading text-lg font-extrabold tracking-tight ${
                isLight ? "text-slate-900" : "text-white"
              }`}
            >
              Jagoan<span className="text-brand-accent">Brosur</span>
            </span>
          </Link>

          <div className="flex items-center gap-2.5">
            <SwapTheme theme={theme} onToggle={toggleTheme} />
            <Link
              href="/"
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-bold transition ${
                isLight
                  ? "border-slate-200 bg-slate-50 text-slate-700 hover:border-brand-electric hover:text-brand-electric"
                  : "border-blue-400/25 bg-brand-primary/50 text-blue-100 hover:border-brand-accent hover:text-brand-accent"
              }`}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Beranda</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Konten Utama 2 Kolom */}
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Panel Kiri: Informasi Brand & Benefit */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-blue-300/30 bg-brand-electric p-6 text-white sm:p-7">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-block rounded bg-brand-navy px-2.5 py-0.5 text-[11px] font-bold text-brand-accent">
                  JagoanBrosur.id
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-100">
                  <KeyRound className="h-3.5 w-3.5 text-brand-accent" />
                  <span>{isRegister ? "Mode Daftar" : "Mode Masuk"}</span>
                </span>
              </div>

              <h1 className="mt-3 font-heading text-2xl font-extrabold leading-snug text-white sm:text-3xl">
                {isRegister
                  ? "Mulai Kelola Kebutuhan Cetak Bisnis Anda"
                  : "Selamat Datang Kembali di JagoanBrosur"}
              </h1>
              <p className="mt-2.5 text-xs leading-relaxed text-blue-100 sm:text-sm">
                {isRegister
                  ? "Daftarkan akun Anda untuk memudahkan proses pemesanan cetak brosur, kalender, kartu nama, dan kebutuhan promosi lainnya."
                  : "Masuk ke akun Anda untuk melanjutkan pemesanan dan koordinasi cetakan dengan lebih praktis."}
              </p>

              <ul className="mt-5 space-y-3 border-t border-blue-300/20 pt-5 text-xs text-blue-50 sm:text-sm">
                {ACCOUNT_PERKS.map((perk) => (
                  <li key={perk} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-accent" />
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Panel Kanan: Flip Card AuthInput (Masuk <-> Daftar) */}
          <div className="lg:col-span-7" style={{ perspective: "1400px" }}>
            <div
              className="relative min-h-[420px] transition-[transform,height] duration-500"
              style={{
                transformStyle: "preserve-3d",
                height: cardHeight ? `${cardHeight}px` : undefined,
                transform: isRegister ? "rotateY(180deg)" : "rotateY(0deg)",
              }}
            >
              {/* SISI DEPAN: LOGIN */}
              <div
                ref={loginRef}
                aria-hidden={isRegister}
                style={{
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                }}
                className={`absolute inset-x-0 top-0 w-full rounded-2xl border p-4 sm:p-6 ${
                  isLight
                    ? "border-slate-200 bg-white"
                    : "border-blue-300/20 bg-brand-primary/50"
                } ${isRegister ? "pointer-events-none invisible" : "visible"}`}
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-3 dark:border-blue-300/15">
                  <span
                    className={`text-[11px] font-extrabold uppercase tracking-wider ${
                      isLight ? "text-brand-electric" : "text-brand-accent"
                    }`}
                  >
                    Masuk Akun
                  </span>
                  {renderModeSwitcher()}
                </div>

                <AuthInput mode="login" />
              </div>

              {/* SISI BELAKANG: REGISTER */}
              <div
                ref={registerRef}
                aria-hidden={!isRegister}
                style={{
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                  transform: "rotateY(180deg)",
                }}
                className={`absolute inset-x-0 top-0 w-full rounded-2xl border p-4 sm:p-6 ${
                  isLight
                    ? "border-slate-200 bg-white"
                    : "border-blue-300/20 bg-brand-primary/50"
                } ${!isRegister ? "pointer-events-none invisible" : "visible"}`}
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-3 dark:border-blue-300/15">
                  <span
                    className={`text-[11px] font-extrabold uppercase tracking-wider ${
                      isLight ? "text-brand-electric" : "text-brand-accent"
                    }`}
                  >
                    Daftar Akun Baru
                  </span>
                  {renderModeSwitcher()}
                </div>

                <AuthInput mode="register" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}