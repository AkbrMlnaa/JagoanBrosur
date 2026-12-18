"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  FileCheck2,
  MapPin,
  Package,
  Printer,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { useStorefront } from "@/app/layout";

type StatusPesanan =
  | "menunggu_pembayaran"
  | "verifikasi_file"
  | "proses_cetak"
  | "quality_control"
  | "dikirim"
  | "selesai";

interface ItemDetailPesanan {
  nama: string;
  spesifikasi: string;
  qty: number;
  hargaSatuan: number;
}

interface DetailPesananData {
  id: string;
  tanggal: string;
  status: StatusPesanan;
  metodeBayar: string;
  penerima: string;
  noHp: string;
  alamatTujuan: string;
  pengiriman: string;
  catatanFile: string;
  ongkir: number;
  diskon: number;
  items: ItemDetailPesanan[];
}

const DATA_DETAIL_PESANAN: Record<string, DetailPesananData> = {
  "JGB-20261216-014": {
    id: "JGB-20261216-014",
    tanggal: "16 Des 2026, 19:40 WIB",
    status: "menunggu_pembayaran",
    metodeBayar: "QRIS Instan",
    penerima: "Akbar Maulana",
    noHp: "0812-3456-7890",
    alamatTujuan: "Jl. Raya Telang No. 24, Kamal, Bangkalan, Jawa Timur",
    pengiriman: "Kurir Instant / Ekspedisi (Alamat Utama)",
    catatanFile: "PDF siap cetak (CMYK, bleed 3mm) sudah terlampir.",
    ongkir: 15000,
    diskon: 25000,
    items: [
      {
        nama: "Cetak Brosur A5 Art Paper 150gsm (2 Sisi)",
        spesifikasi: "1.000 lembar • Laminasi Glossy",
        qty: 1,
        hargaSatuan: 425000,
      },
    ],
  },
  "JGB-20261214-009": {
    id: "JGB-20261214-009",
    tanggal: "14 Des 2026, 11:15 WIB",
    status: "proses_cetak",
    metodeBayar: "Transfer Bank BCA",
    penerima: "Akbar Maulana",
    noHp: "0812-3456-7890",
    alamatTujuan: "Jl. Kartini No. 18, Kebomas, Gresik, Jawa Timur",
    pengiriman: "Kurir Instant / Ekspedisi (Kantor / Studio)",
    catatanFile: "Proof desain sudah disetujui, masuk antrean mesin cetak.",
    ongkir: 20000,
    diskon: 0,
    items: [
      {
        nama: "Kalender Dinding Spiral 2027",
        spesifikasi: "A3+ • Art Carton 260gsm • 6 Lembar",
        qty: 2,
        hargaSatuan: 310000,
      },
      {
        nama: "Kartu Nama Premium",
        spesifikasi: "Box isi 100 pcs • Soft Touch Matte",
        qty: 3,
        hargaSatuan: 65000,
      },
    ],
  },
  "JGB-20261209-004": {
    id: "JGB-20261209-004",
    tanggal: "09 Des 2026, 15:20 WIB",
    status: "dikirim",
    metodeBayar: "Virtual Account Mandiri",
    penerima: "Akbar Maulana",
    noHp: "0812-3456-7890",
    alamatTujuan: "Jl. Raya Telang No. 24, Kamal, Bangkalan, Jawa Timur",
    pengiriman: "Ekspedisi Reguler • Resi: JNE88291044",
    catatanFile: "Dikirim dalam kemasan karton pelindung sudut.",
    ongkir: 25000,
    diskon: 15000,
    items: [
      {
        nama: "Cetak Buku Profil / Katalog A4",
        spesifikasi: "48 halaman • Isi Art Paper 120gsm • Softcover",
        qty: 10,
        hargaSatuan: 48000,
      },
    ],
  },
  "JGB-20261202-001": {
    id: "JGB-20261202-001",
    tanggal: "02 Des 2026, 09:50 WIB",
    status: "selesai",
    metodeBayar: "QRIS Instan",
    penerima: "Akbar Maulana",
    noHp: "0812-3456-7890",
    alamatTujuan: "Jl. Kartini No. 18, Kebomas, Gresik, Jawa Timur",
    pengiriman: "Ambil di Workshop / Studio",
    catatanFile: "Pesanan telah diterima dan dikonfirmasi selesai.",
    ongkir: 0,
    diskon: 0,
    items: [
      {
        nama: "Stiker Label Produk Vinyl Die-Cut",
        spesifikasi: "Ukuran 5x5 cm • Tahan Air",
        qty: 2,
        hargaSatuan: 135000,
      },
    ],
  },
};

const TAHAPAN_PRODUKSI: {
  key: StatusPesanan;
  label: string;
  deskripsi: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    key: "menunggu_pembayaran",
    label: "Menunggu Pembayaran",
    deskripsi: "Tagihan order menunggu penyelesaian pembayaran.",
    icon: Clock,
  },
  {
    key: "verifikasi_file",
    label: "Verifikasi File",
    deskripsi: "Pemeriksaan resolusi, warna CMYK, dan area potong/bleed.",
    icon: ShieldCheck,
  },
  {
    key: "proses_cetak",
    label: "Proses Cetak",
    deskripsi: "Produksi cetak & finishing sesuai spesifikasi bahan.",
    icon: Printer,
  },
  {
    key: "quality_control",
    label: "Quality Control",
    deskripsi: "Pengecekan hasil cetakan, kerapian potong, dan pengemasan.",
    icon: Package,
  },
  {
    key: "dikirim",
    label: "Dikirim",
    deskripsi: "Paket dalam perjalanan menuju alamat atau siap diambil.",
    icon: Truck,
  },
  {
    key: "selesai",
    label: "Selesai",
    deskripsi: "Pesanan telah diterima dan rampung.",
    icon: FileCheck2,
  },
];

function formatRupiah(nominal: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(nominal);
}

export default function DetailPesananPage() {
  const params = useParams<{ id?: string }>();
  const { theme, showToast } = useStorefront();
  const isLight = theme === "light";

  const [copiedId, setCopiedId] = useState(false);

  const rawId = useMemo(() => {
    const val = params?.id;
    return typeof val === "string" && val.trim() ? decodeURIComponent(val) : "";
  }, [params?.id]);

  const pesanan = useMemo(() => {
    if (rawId && DATA_DETAIL_PESANAN[rawId]) {
      return DATA_DETAIL_PESANAN[rawId];
    }
    const fallback = DATA_DETAIL_PESANAN["JGB-20261214-009"];
    return {
      ...fallback,
      id: rawId || fallback.id,
    };
  }, [rawId]);

  const activeStepIndex = useMemo(() => {
    const idx = TAHAPAN_PRODUKSI.findIndex((t) => t.key === pesanan.status);
    return idx === -1 ? 0 : idx;
  }, [pesanan.status]);

  const subtotal = useMemo(
    () => pesanan.items.reduce((acc, item) => acc + item.qty * item.hargaSatuan, 0),
    [pesanan.items]
  );

  const totalTagihan = useMemo(
    () => Math.max(0, subtotal + pesanan.ongkir - pesanan.diskon),
    [subtotal, pesanan.ongkir, pesanan.diskon]
  );

  const handleSalinKode = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(pesanan.id).catch(() => {});
    }
    setCopiedId(true);
    showToast(`Nomor pesanan ${pesanan.id} disalin.`);
    window.setTimeout(() => setCopiedId(false), 1800);
  };

  const cardSurfaceClass = isLight
    ? "border-slate-200 bg-white text-brand-navy"
    : "border-blue-300/20 bg-brand-primary/50 text-white";

  const softBoxClass = isLight
    ? "border-slate-200 bg-slate-50 text-brand-navy"
    : "border-blue-300/20 bg-brand-navy/60 text-blue-100";

  const mutedTextClass = isLight ? "text-slate-500" : "text-blue-100/75";

  return (
    <section
      className={`min-h-[70vh] py-6 transition-colors md:py-10 ${
        isLight ? "bg-slate-50 text-brand-navy" : "bg-brand-navy text-white"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Bar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <Link
              href="/pesanan"
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                isLight
                  ? "border-slate-200 bg-white text-brand-navy hover:border-brand-electric hover:text-brand-electric"
                  : "border-blue-300/25 bg-brand-primary/50 text-blue-100 hover:border-brand-accent"
              }`}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Daftar Pesanan</span>
            </Link>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-heading text-lg font-black tracking-tight sm:text-2xl">
                  Detail Pesanan
                </h1>
                <button
                  type="button"
                  onClick={handleSalinKode}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-0.5 text-xs font-extrabold transition ${
                    isLight
                      ? "border-blue-200 bg-blue-50 text-brand-electric hover:bg-blue-100"
                      : "border-blue-300/30 bg-brand-navy/75 text-brand-accent hover:bg-brand-navy"
                  }`}
                >
                  <span>{pesanan.id}</span>
                  {copiedId ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
              <p className={`text-[11px] ${mutedTextClass}`}>
                Dibuat pada {pesanan.tanggal}
              </p>
            </div>
          </div>

          <Link
            href="/katalog"
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-accent px-3.5 py-2 text-xs font-extrabold text-brand-navy transition hover:bg-brand-accent-hover"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Pesan Cetak Baru</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Kolom Kiri: Timeline Progres Produksi & Item Pesanan */}
          <div className="space-y-5 lg:col-span-8">
            {/* Timeline Progres */}
            <section
              className={`rounded-[26px] border p-5 sm:p-7 ${cardSurfaceClass}`}
            >
              <span
                className={`text-[9px] font-black uppercase tracking-[0.2em] ${
                  isLight ? "text-brand-accent-hover" : "text-brand-accent"
                }`}
              >
                01 / STATUS PRODUKSI CETAK
              </span>
              <h2 className="mt-1.5 font-heading text-lg font-black sm:text-xl">
                Progres Pengerjaan Order
              </h2>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {TAHAPAN_PRODUKSI.map((step, index) => {
                  const StepIcon = step.icon;
                  const isDone = index < activeStepIndex;
                  const isCurrent = index === activeStepIndex;

                  return (
                    <div
                      key={step.key}
                      className={`rounded-2xl border p-3.5 transition ${
                        isCurrent
                          ? isLight
                            ? "border-brand-electric bg-blue-50/70"
                            : "border-brand-accent bg-brand-navy/80"
                          : isDone
                          ? isLight
                            ? "border-slate-200 bg-white"
                            : "border-blue-300/25 bg-brand-navy/50"
                          : isLight
                          ? "border-slate-200/70 bg-slate-50/70 opacity-65"
                          : "border-blue-300/10 bg-brand-navy/30 opacity-60"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-xl ${
                            isCurrent
                              ? "bg-brand-accent text-brand-navy"
                              : isDone
                              ? "bg-brand-electric text-white"
                              : isLight
                              ? "bg-slate-200 text-slate-600"
                              : "bg-brand-primary text-blue-200"
                          }`}
                        >
                          <StepIcon className="h-3.5 w-3.5" />
                        </span>

                        <span
                          className={`text-[10px] font-black uppercase tracking-wider ${
                            isCurrent
                              ? isLight
                                ? "text-brand-electric"
                                : "text-brand-accent"
                              : mutedTextClass
                          }`}
                        >
                          {isCurrent ? "Aktif" : isDone ? "Selesai" : `Tahap ${index + 1}`}
                        </span>
                      </div>

                      <h3 className="mt-2.5 text-xs font-extrabold">
                        {step.label}
                      </h3>
                      <p className={`mt-1 text-[11px] leading-relaxed ${mutedTextClass}`}>
                        {step.deskripsi}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className={`mt-4 rounded-2xl border p-3.5 text-xs ${softBoxClass}`}>
                <span className="block text-[10px] font-extrabold uppercase tracking-wider opacity-75">
                  Catatan File &amp; Produksi
                </span>
                <p className="mt-1 text-xs font-medium leading-relaxed">
                  {pesanan.catatanFile}
                </p>
              </div>
            </section>

            {/* Daftar Item & Alamat Pengiriman */}
            <section
              className={`rounded-[26px] border p-5 sm:p-7 ${cardSurfaceClass}`}
            >
              <span
                className={`text-[9px] font-black uppercase tracking-[0.2em] ${
                  isLight ? "text-brand-accent-hover" : "text-brand-accent"
                }`}
              >
                02 / ITEM &amp; PENGIRIMAN
              </span>
              <h2 className="mt-1.5 font-heading text-lg font-black sm:text-xl">
                Rincian Item Cetakan
              </h2>

              <div className="mt-4 divide-y divide-slate-200/70 dark:divide-blue-300/15">
                {pesanan.items.map((item, idx) => (
                  <div
                    key={`${pesanan.id}-detail-${idx}`}
                    className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                  >
                    <div>
                      <p className="text-xs font-extrabold sm:text-sm">
                        {item.nama}
                      </p>
                      <p className={`mt-0.5 text-[11px] ${mutedTextClass}`}>
                        {item.spesifikasi} • {item.qty}x ({formatRupiah(item.hargaSatuan)})
                      </p>
                    </div>
                    <span className="text-xs font-black sm:text-sm">
                      {formatRupiah(item.qty * item.hargaSatuan)}
                    </span>
                  </div>
                ))}
              </div>

              <div className={`mt-5 rounded-2xl border p-4 text-xs ${softBoxClass}`}>
                <div className="flex items-start gap-2.5">
                  <MapPin
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      isLight ? "text-brand-electric" : "text-brand-accent"
                    }`}
                  />
                  <div>
                    <p className="font-extrabold">
                      {pesanan.penerima} • {pesanan.noHp}
                    </p>
                    <p className={`mt-0.5 text-[11px] leading-relaxed ${mutedTextClass}`}>
                      {pesanan.alamatTujuan}
                    </p>
                    <p
                      className={`mt-1.5 text-[11px] font-bold ${
                        isLight ? "text-brand-electric" : "text-brand-accent"
                      }`}
                    >
                      {pesanan.pengiriman}
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Kolom Kanan: Ringkasan Tagihan & Aksi */}
          <aside className="lg:sticky lg:top-24 lg:col-span-4">
            <div className="rounded-[26px] border border-blue-300/30 bg-brand-electric p-5 text-white sm:p-6">
              <span className="inline-block rounded bg-brand-navy px-2.5 py-0.5 text-[11px] font-bold text-brand-accent">
                Ringkasan Tagihan
              </span>

              <h2 className="mt-3 font-heading text-lg font-extrabold text-white">
                {pesanan.id}
              </h2>

              <div className="mt-4 space-y-2.5 border-y border-blue-300/20 py-4 text-xs">
                <div className="flex items-center justify-between text-blue-100">
                  <span>Metode Pembayaran</span>
                  <span className="font-extrabold text-white">
                    {pesanan.metodeBayar}
                  </span>
                </div>

                <div className="flex items-center justify-between text-blue-100">
                  <span>Subtotal Item</span>
                  <span className="font-bold text-white">
                    {formatRupiah(subtotal)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-blue-100">
                  <span>Ongkos Kirim</span>
                  <span className="font-bold text-white">
                    {pesanan.ongkir === 0 ? "Gratis" : formatRupiah(pesanan.ongkir)}
                  </span>
                </div>

                {pesanan.diskon > 0 && (
                  <div className="flex items-center justify-between text-brand-accent">
                    <span>Diskon / Promo</span>
                    <span className="font-extrabold">
                      -{formatRupiah(pesanan.diskon)}
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between">
                <span className="text-xs font-bold text-blue-100">
                  Total Tagihan
                </span>
                <span className="font-heading text-xl font-black text-brand-accent">
                  {formatRupiah(totalTagihan)}
                </span>
              </div>

              {pesanan.status === "menunggu_pembayaran" ? (
                <Link
                  href={`/pembayaran?order=${encodeURIComponent(pesanan.id)}`}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-accent px-4 py-3 text-xs font-extrabold uppercase tracking-wider text-brand-navy transition hover:bg-brand-accent-hover sm:text-sm"
                >
                  <CreditCard className="h-4 w-4" />
                  <span>Lanjutkan Pembayaran</span>
                </Link>
              ) : (
                <Link
                  href="/pesanan"
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-navy px-4 py-3 text-xs font-extrabold uppercase tracking-wider text-brand-accent transition hover:bg-brand-navy/85 sm:text-sm"
                >
                  <span>Kembali ke Riwayat Pesanan</span>
                </Link>
              )}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}