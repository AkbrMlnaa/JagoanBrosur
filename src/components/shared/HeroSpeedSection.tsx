"use client";

import React from "react";
import Link from "next/link";
import { MessageCircle, ArrowRight, Clock, Sparkles } from "lucide-react";
import { SpeedKey } from "@/types/jagoanbrosur";
import { useStorefront } from "@/app/layout";

interface HeroSpeedSectionProps {
  onSelectSpeed: (speed: SpeedKey) => void;
}

const SPEED_ITEMS: {
  key: SpeedKey;
  badge: string;
  title: string;
  desc: string;
}[] = [
  {
    key: "super_kilat",
    badge: "3 Jam Selesai",
    title: "Express Super Kilat",
    desc: "Solusi kebutuhan mendadak ukuran A5, A4, A3.",
  },
  {
    key: "kilat",
    badge: "Proses 24 Jam",
    title: "Cetak Kilat",
    desc: "Mulai 1.000 lembar, siap kirim keesokan hari.",
  },
  {
    key: "cepat",
    badge: "Proses 3 Hari",
    title: "Cetak Cepat",
    desc: "Mulai 1.000 lembar dengan harga lebih bersaing.",
  },
  {
    key: "hemat",
    badge: "Proses 5 Hari",
    title: "Cetak Hemat",
    desc: "Mulai 1.000 lembar, paling ekonomis untuk grosir.",
  },
];

export default function HeroSpeedSection({ onSelectSpeed }: HeroSpeedSectionProps) {
  const { theme, showToast } = useStorefront();
  const isLight = theme === "light";

  const handleChatWa = () => {
    const message = encodeURIComponent(
      "Halo JagoanBrosur, saya ingin konsultasi & pesan cetak brosur / produk lainnya."
    );
    showToast("Membuka CS Layanan Cetak via WhatsApp...");
    window.open(`https://wa.me/6281234567890?text=${message}`, "_blank", "noopener,noreferrer");
  };

  return (
    <section
      id="paket-kecepatan"
      className={`border-b py-12 transition-colors md:py-16 ${
        isLight
          ? "border-slate-200 bg-white text-slate-900"
          : "border-blue-400/15 bg-brand-navy text-white"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8">
          {/* Baris Atas: Kiri Headline & Button, Kanan Slot Maskot */}
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* 1. Headline & Button */}
            <div className="order-1 space-y-5 lg:col-span-7">
              <div
                className={`inline-flex items-center gap-2 rounded-md border px-3 py-1 text-xs font-semibold ${
                  isLight
                    ? "border-blue-200 bg-blue-50 text-brand-electric"
                    : "border-brand-accent/40 bg-brand-electric/20 text-brand-accent"
                }`}
              >
                <Clock className="h-3.5 w-3.5" />
                <span>Cetak Brosur, Kalender, Kartu Nama &amp; Buku</span>
              </div>

              <h1
                className={`font-heading text-3xl font-extrabold leading-tight sm:text-4xl lg:text-[2.75rem] ${
                  isLight ? "text-slate-900" : "text-white"
                }`}
              >
                Jagonya Cetak Brosur{" "}
                <span className={isLight ? "text-brand-electric" : "text-brand-accent"}>
                  Kilat &amp; Murah
                </span>
              </h1>

              <p
                className={`max-w-xl text-sm leading-relaxed sm:text-base ${
                  isLight ? "text-slate-600" : "text-blue-100/90"
                }`}
              >
                Layanan percetakan untuk promosi bisnis di JagoanBrosur.com. Pilih paket waktu pengerjaan mulai dari Express 3 Jam hingga Cetak Hemat 5 Hari.
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleChatWa}
                  className="inline-flex items-center gap-2 rounded-lg bg-brand-accent px-5 py-3 text-sm font-extrabold text-brand-navy transition hover:bg-brand-accent-hover"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chat WhatsApp
                </button>
                <Link
                  href="/katalog"
                  className="inline-flex items-center gap-2 rounded-lg bg-brand-electric px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-600"
                >
                  Lihat Katalog
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* 2. Slot Maskot di Kanan */}
            <div className="order-3 lg:order-2 lg:col-span-5">
              <div
                className={`flex min-h-65 flex-col items-center justify-center rounded-2xl border border-dashed p-6 text-center lg:min-h-75 ${
                  isLight
                    ? "border-blue-300 bg-blue-50/50 text-slate-600"
                    : "border-blue-400/30 bg-brand-primary/30 text-blue-100"
                }`}
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-electric text-brand-accent">
                  <Sparkles className="h-7 w-7" />
                </div>
                <p
                  className={`mt-3 font-heading text-sm font-extrabold ${
                    isLight ? "text-slate-800" : "text-white"
                  }`}
                >
                  Area Maskot JagoanBrosur
                </p>
                <p className="mt-1 max-w-xs text-xs opacity-80">
                  Siap dipasangi ilustrasi / gambar maskot pada slot sebelah kanan.
                </p>
              </div>
            </div>
          </div>

          {/* 3. 4 Card Kecepatan — 1 Baris Isi 4 & Sejajar Atas */}
          <div className="order-2 grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2 lg:order-3 lg:grid-cols-4">
            {SPEED_ITEMS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => onSelectSpeed(item.key)}
                className="group flex h-full flex-col items-start justify-start rounded-xl border border-blue-300/30 bg-brand-electric p-4 text-left text-white transition hover:border-brand-accent"
              >
                <span className="inline-block rounded bg-brand-navy px-2 py-0.5 text-[11px] font-bold text-brand-accent">
                  {item.badge}
                </span>
                <h2 className="mt-2 font-heading text-base font-extrabold text-white group-hover:text-brand-accent">
                  {item.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-blue-100">{item.desc}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}