"use client";

import React from "react";
import Link from "next/link";
import { User, ShoppingBag, ArrowRight, LogIn } from "lucide-react";
import { useStorefront } from "@/app/layout";

export default function ProfilPage() {
  const { theme } = useStorefront();
  const isLight = theme === "light";

  return (
    <section
      className={`py-10 transition-colors md:py-14 ${
        isLight ? "bg-white text-slate-900" : "bg-brand-navy text-white"
      }`}
    >
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div
          className={`rounded-2xl border p-6 sm:p-8 ${
            isLight
              ? "border-slate-200 bg-white text-slate-900"
              : "border-blue-400/20 bg-brand-primary/45 text-white"
          }`}
        >
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-electric text-brand-accent">
              <User className="h-7 w-7" />
            </div>
            <div>
              <span
                className={`text-[11px] font-extrabold uppercase tracking-wider ${
                  isLight ? "text-brand-electric" : "text-brand-accent"
                }`}
              >
                Akun Pelanggan
              </span>
              <h1 className="font-heading text-2xl font-extrabold">Profil JagoanBrosur</h1>
              <p
                className={`text-xs sm:text-sm ${
                  isLight ? "text-slate-600" : "text-blue-100/80"
                }`}
              >
                Kelola informasi akun, riwayat pesanan, dan akses katalog cetak.
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Link
              href="/katalog"
              className="flex items-center justify-between rounded-xl bg-brand-electric px-4 py-3.5 text-sm font-bold text-white transition hover:bg-blue-600"
            >
              <span className="inline-flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-brand-accent" />
                Buka Katalog SKU
              </span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/login"
              className="flex items-center justify-between rounded-xl bg-brand-accent px-4 py-3.5 text-sm font-extrabold text-brand-navy transition hover:bg-brand-accent-hover"
            >
              <span className="inline-flex items-center gap-2">
                <LogIn className="h-4 w-4" />
                Masuk / Daftar Akun
              </span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}