"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Copy,
  CreditCard,
  FileText,
  MapPin,
  QrCode,
  Receipt,
  ShieldCheck,
  ShoppingBag,
  Wallet,
} from "lucide-react";
import { useStorefront } from "@/app/layout";

type MetodePembayaran = "transfer" | "qris" | "ewallet";

function formatIdr(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function PembayaranContent() {
  const searchParams = useSearchParams();
  const { theme, showToast } = useStorefront();

  const isLight = theme === "light";

  const initialMetode = useMemo<MetodePembayaran>(() => {
    const param = searchParams.get("payment");
    if (param === "qris" || param === "ewallet" || param === "transfer") {
      return param;
    }
    return "transfer";
  }, [searchParams]);

  const initialTotal = useMemo(() => {
    const raw = Number(searchParams.get("total"));
    return Number.isFinite(raw) && raw > 0 ? raw : 185000;
  }, [searchParams]);

  const orderCode = useMemo(() => {
    const param = searchParams.get("order");
    return param && param.trim().length > 0
      ? param.trim().toUpperCase()
      : "INV-JB-20261216";
  }, [searchParams]);

  const deliveryMode = useMemo(() => {
    return searchParams.get("mode") === "pickup" ? "pickup" : "delivery";
  }, [searchParams]);

  const alamatLabel = searchParams.get("alamat") || "Rumah Utama";
  const voucherKode = searchParams.get("voucher");

  const [metodePembayaran, setMetodePembayaran] =
    useState<MetodePembayaran>(initialMetode);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const instruksiBayar: Record<
    MetodePembayaran,
    {
      label: string;
      judulKode: string;
      kodeNilai: string;
      catatan: string;
      langkah: string[];
      Icon: React.ComponentType<{ className?: string; size?: number }>;
    }
  > = {
    transfer: {
      label: "Transfer",
      judulKode: "Nomor Virtual Account / Rekening",
      kodeNilai: "8808 0812 3456 7890",
      catatan: "A.n. CV Jagoan Brosur • Verifikasi otomatis oleh sistem",
      langkah: [
        "Buka aplikasi m-Banking atau internet banking Anda.",
        "Pilih menu Transfer / Virtual Account lalu masukkan nomor tujuan.",
        "Bayar sesuai total tagihan; status akan diperbarui oleh backend setelah terdeteksi.",
      ],
      Icon: CreditCard,
    },
    qris: {
      label: "QRIS",
      judulKode: "Kode Referensi QRIS Dinamis",
      kodeNilai: "QRIS-JB-90482177",
      catatan: "Mendukung semua aplikasi bank & e-wallet berlogo QRIS",
      langkah: [
        "Buka aplikasi pembayaran pilihan Anda dan pilih menu Scan QR.",
        "Arahkan kamera ke kode QR pesanan pada layar pembayaran.",
        "Selesaikan transaksi; konfirmasi status pembayaran diproses oleh server.",
      ],
      Icon: QrCode,
    },
    ewallet: {
      label: "E-Wallet",
      judulKode: "ID Tagihan E-Wallet Instan",
      kodeNilai: "EW-081234567890",
      catatan: "Notifikasi tagihan dikirim otomatis ke nomor terdaftar",
      langkah: [
        "Pilih dompet digital yang terhubung pada akun Anda.",
        "Setujui permintaan tagihan sesuai nomor pesanan yang tertera.",
        "Status pembayaran akan diperbarui otomatis setelah transaksi berhasil.",
      ],
      Icon: Wallet,
    },
  };

  const activeInstruksi = instruksiBayar[metodePembayaran];
  const ActiveIcon = activeInstruksi.Icon;

  const handleCopy = (label: string, value: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopiedField(label);
    showToast(`${label} disalin ke clipboard.`);
    setTimeout(() => {
      setCopiedField((prev) => (prev === label ? null : prev));
    }, 1800);
  };

  const cardSurfaceClass = isLight
    ? "border-slate-200 bg-white text-brand-navy"
    : "border-blue-300/20 bg-brand-primary/50 text-white";

  const softPanelClass = isLight
    ? "bg-slate-100 text-brand-navy"
    : "bg-brand-navy/60 text-blue-100";

  const mutedTextClass = isLight ? "text-slate-500" : "text-blue-100/75";

  const stepperItems = [
    { label: "Keranjang", Icon: ShoppingBag, state: "done" as const },
    { label: "Checkout", Icon: FileText, state: "done" as const },
    { label: "Pembayaran", Icon: CreditCard, state: "active" as const },
    { label: "Cetak", Icon: ShieldCheck, state: "idle" as const },
  ];

  return (
    <section
      className={`min-h-[70vh] py-6 transition-colors md:py-10 ${
        isLight ? "bg-slate-50 text-brand-navy" : "bg-brand-navy text-white"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Bar */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <Link
              href="/checkout"
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                isLight
                  ? "border-slate-200 bg-white text-brand-navy hover:border-brand-electric hover:text-brand-electric"
                  : "border-blue-300/25 bg-brand-primary/50 text-blue-100 hover:border-brand-accent"
              }`}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Checkout</span>
            </Link>
            <div>
              <h1 className="font-heading text-lg font-black tracking-tight sm:text-2xl">
                Pembayaran Pesanan
              </h1>
              <p className={`text-[11px] ${mutedTextClass}`}>
                No. Referensi:{" "}
                <span className="font-mono font-bold">{orderCode}</span>
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[11px] font-extrabold ${
              isLight
                ? "border-slate-200 bg-white text-brand-accent-hover"
                : "border-brand-accent/30 bg-brand-primary/60 text-brand-accent"
            }`}
          >
            <Clock
              className={`h-3.5 w-3.5 ${
                isLight ? "text-brand-navy" : "text-brand-accent"
              }`}
            />
            <span>Menunggu Verifikasi</span>
          </span>
        </div>

        {/* Stepper Ringkas Ikon + Panah */}
        <div
          className={`mb-5 flex items-center justify-between gap-1.5 overflow-x-auto rounded-2xl border px-3 py-2.5 ${cardSurfaceClass}`}
        >
          {stepperItems.map((step, idx, arr) => {
            const StepIcon = step.Icon;
            const highlightTextLight = isLight && step.state !== "idle";

            return (
              <React.Fragment key={step.label}>
                <div
                  className={`flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-extrabold ${
                    step.state === "active"
                      ? isLight
                        ? "bg-slate-100 text-brand-accent-hover"
                        : "bg-brand-electric text-white"
                      : step.state === "done"
                      ? isLight
                        ? "bg-slate-100/80 text-brand-accent-hover"
                        : "bg-brand-electric/30 text-brand-accent"
                      : softPanelClass
                  }`}
                >
                  <StepIcon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isLight
                        ? "text-brand-navy"
                        : step.state === "active"
                        ? "text-white"
                        : step.state === "done"
                        ? "text-brand-accent"
                        : "text-blue-200/75"
                    }`}
                  />
                  <span
                    className={
                      highlightTextLight
                        ? "font-black text-brand-accent-hover"
                        : ""
                    }
                  >
                    {step.label}
                  </span>
                </div>
                {idx < arr.length - 1 && (
                  <ArrowRight
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isLight ? "text-slate-400" : "text-blue-200/50"
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Kolom Kiri: Instruksi Pembayaran */}
          <div className="lg:col-span-8">
            <section
              className={`overflow-hidden rounded-[26px] border p-5 md:p-7 ${cardSurfaceClass}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span
                    className={`text-[9px] font-black uppercase tracking-[0.2em] ${
                      isLight ? "text-brand-accent-hover" : "text-brand-accent"
                    }`}
                  >
                    INSTRUKSI PEMBAYARAN
                  </span>
                  <h2 className="mt-1.5 flex items-center gap-2 text-lg font-black tracking-tight md:text-xl">
                    <ActiveIcon
                      className={`h-5 w-5 ${
                        isLight ? "text-brand-electric" : "text-brand-accent"
                      }`}
                    />
                    <span>Pembayaran via {activeInstruksi.label}</span>
                  </h2>
                </div>

                {/* Ganti Metode */}
                <div className={`inline-flex rounded-xl p-1 ${softPanelClass}`}>
                  {(["transfer", "qris", "ewallet"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMetodePembayaran(m)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold uppercase transition ${
                        metodePembayaran === m
                          ? "bg-brand-electric text-white"
                          : mutedTextClass
                      }`}
                    >
                      {m === "ewallet"
                        ? "E-Wallet"
                        : m === "qris"
                        ? "QRIS"
                        : "Transfer"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Kotak Kode / Nomor Bayar */}
              <div
                className={`mt-4 rounded-2xl border p-4 ${
                  isLight
                    ? "border-slate-200 bg-slate-50"
                    : "border-blue-300/20 bg-brand-navy/60"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={`text-[11px] font-bold ${mutedTextClass}`}>
                    {activeInstruksi.judulKode}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        activeInstruksi.judulKode,
                        activeInstruksi.kodeNilai
                      )
                    }
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-extrabold transition ${
                      isLight
                        ? "border-slate-200 bg-white text-brand-navy hover:border-brand-electric"
                        : "border-blue-300/25 bg-brand-primary/60 text-white hover:border-brand-accent"
                    }`}
                  >
                    {copiedField === activeInstruksi.judulKode ? (
                      <>
                        <Check className="h-3 w-3 text-brand-electric" />
                        <span>Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Salin</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-base font-black tracking-wide sm:text-lg">
                    {activeInstruksi.kodeNilai}
                  </span>
                  <span
                    className={`text-xs font-extrabold ${
                      isLight ? "text-brand-electric" : "text-brand-accent"
                    }`}
                  >
                    {formatIdr(initialTotal)}
                  </span>
                </div>

                <p className={`mt-1.5 text-[11px] ${mutedTextClass}`}>
                  {activeInstruksi.catatan}
                </p>
              </div>

              {/* Langkah Pembayaran Ringkas */}
              <ol className="mt-4 space-y-2 text-xs">
                {activeInstruksi.langkah.map((stepText, index) => (
                  <li
                    key={stepText}
                    className={`flex items-start gap-2.5 rounded-xl px-3 py-2 ${softPanelClass}`}
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-brand-electric text-[10px] font-black text-white">
                      {index + 1}
                    </span>
                    <span className="leading-relaxed">{stepText}</span>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          {/* Kolom Kanan: Ringkasan Tagihan (Alur Biru, Tanpa Tombol Konfirmasi Manual) */}
          <div className="lg:sticky lg:top-24 lg:col-span-4">
            <div className="rounded-[26px] border border-blue-300/30 bg-brand-electric p-5 text-white sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-block rounded bg-brand-navy px-2.5 py-0.5 text-[11px] font-bold text-brand-accent">
                  Ringkasan Pembayaran
                </span>
                <Receipt className="h-4 w-4 text-blue-100" />
              </div>

              <h2 className="mt-2.5 font-heading text-lg font-extrabold text-white">
                Menunggu Pembayaran
              </h2>

              {/* Alur Ikon + Panah Bernuansa Biru */}
              <div className="mt-3.5 rounded-xl border border-blue-300/25 bg-brand-navy/65 p-2.5">
                <div className="flex items-center justify-between gap-1 text-[10px] font-bold text-blue-200/80">
                  <span className="inline-flex items-center gap-1 text-blue-100">
                    <ShoppingBag className="h-3 w-3 shrink-0 text-blue-200" />
                    <span>Keranjang</span>
                  </span>
                  <ArrowRight className="h-3 w-3 shrink-0 text-blue-300/60" />
                  <span className="inline-flex items-center gap-1 text-blue-100">
                    <FileText className="h-3 w-3 shrink-0 text-blue-200" />
                    <span>Checkout</span>
                  </span>
                  <ArrowRight className="h-3 w-3 shrink-0 text-blue-300/60" />
                  <span className="inline-flex items-center gap-1 font-extrabold text-white">
                    <CreditCard className="h-3 w-3 shrink-0 text-blue-200" />
                    <span>Bayar</span>
                  </span>
                  <ArrowRight className="h-3 w-3 shrink-0 text-blue-300/60" />
                  <span className="inline-flex items-center gap-1 text-blue-200/75">
                    <ShieldCheck className="h-3 w-3 shrink-0 text-blue-200/75" />
                    <span>Cetak</span>
                  </span>
                </div>
              </div>

              <div className="mt-4 space-y-2.5 border-y border-blue-300/20 py-4 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-blue-100">Nomor Pesanan</span>
                  <span className="font-mono font-bold text-white">
                    {orderCode}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-blue-100">Metode Dipilih</span>
                  <span className="font-bold uppercase text-white">
                    {activeInstruksi.label}
                  </span>
                </div>
                {voucherKode && (
                  <div className="flex justify-between gap-2">
                    <span className="text-blue-100">Voucher</span>
                    <span className="font-bold text-brand-accent">
                      {voucherKode}
                    </span>
                  </div>
                )}
                <div className="flex justify-between gap-2">
                  <span className="text-blue-100">Status Sistem</span>
                  <span className="font-bold text-blue-100">
                    Menunggu Bayar (Backend)
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-blue-100">Jalur</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-white">
                    <MapPin className="h-3 w-3" />
                    {deliveryMode === "pickup" ? "Ambil Toko" : alamatLabel}
                  </span>
                </div>
              </div>

              <div className="mt-4">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-blue-200">
                  Total Tagihan
                </span>
                <span className="font-heading text-2xl font-extrabold text-brand-accent">
                  {formatIdr(initialTotal)}
                </span>
              </div>

              <p className="mt-4 rounded-xl border border-blue-300/20 bg-brand-navy/50 p-3 text-center text-[11px] leading-relaxed text-blue-100/90">
                Pengecekan status pembayaran diproses oleh sistem backend
                setelah pembayaran dilakukan.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function PembayaranPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 text-xs font-bold">
          Memuat halaman pembayaran...
        </div>
      }
    >
      <PembayaranContent />
    </Suspense>
  );
}