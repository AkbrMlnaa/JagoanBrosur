"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Clock,
  CreditCard,
  ExternalLink,
  FileCheck2,
  Package,
  Printer,
  Search,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { useStorefront } from "@/app/layout";

type StatusPesanan =
  | "menunggu_pembayaran"
  | "proses_cetak"
  | "dikirim"
  | "selesai";

type FilterStatus = "semua" | StatusPesanan;

interface ItemPesanan {
  nama: string;
  spesifikasi: string;
  qty: number;
  hargaSatuan: number;
}

interface DataPesanan {
  id: string;
  tanggal: string;
  status: StatusPesanan;
  metodeBayar: string;
  pengiriman: string;
  catatanFile: string;
  diskon: number;
  items: ItemPesanan[];
}

const PESANAN_AWAL: DataPesanan[] = [
  {
    id: "JGB-20261216-014",
    tanggal: "16 Des 2026, 19:40 WIB",
    status: "menunggu_pembayaran",
    metodeBayar: "QRIS Instan",
    pengiriman: "Kurir Instant / Ekspedisi (Alamat Utama)",
    catatanFile: "PDF siap cetak (CMYK, bleed 3mm) sudah terlampir.",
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
  {
    id: "JGB-20261214-009",
    tanggal: "14 Des 2026, 11:15 WIB",
    status: "proses_cetak",
    metodeBayar: "Transfer Bank BCA",
    pengiriman: "Kurir Instant / Ekspedisi (Kantor / Studio)",
    catatanFile: "Proof desain sudah disetujui, masuk antrean mesin cetak.",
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
  {
    id: "JGB-20261209-004",
    tanggal: "09 Des 2026, 15:20 WIB",
    status: "dikirim",
    metodeBayar: "Virtual Account Mandiri",
    pengiriman: "Ekspedisi Reguler • Resi: JNE88291044",
    catatanFile: "Dikirim dalam kemasan karton pelindung sudut.",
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
  {
    id: "JGB-20261202-001",
    tanggal: "02 Des 2026, 09:50 WIB",
    status: "selesai",
    metodeBayar: "QRIS Instan",
    pengiriman: "Ambil di Workshop / Studio",
    catatanFile: "Pesanan telah diterima dan dikonfirmasi selesai.",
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
];

const STATUS_META: Record<
  StatusPesanan,
  {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badgeLight: string;
    badgeDark: string;
  }
> = {
  menunggu_pembayaran: {
    label: "Menunggu Pembayaran",
    icon: Clock,
    badgeLight: "border-amber-300 bg-amber-50 text-amber-800",
    badgeDark: "border-amber-400/30 bg-amber-500/15 text-amber-200",
  },
  proses_cetak: {
    label: "Proses Cetak",
    icon: Printer,
    badgeLight: "border-blue-200 bg-blue-50 text-brand-electric",
    badgeDark: "border-blue-300/30 bg-brand-electric/40 text-blue-100",
  },
  dikirim: {
    label: "Dikirim",
    icon: Truck,
    badgeLight: "border-sky-200 bg-sky-50 text-sky-800",
    badgeDark: "border-sky-300/30 bg-sky-500/15 text-sky-200",
  },
  selesai: {
    label: "Selesai",
    icon: FileCheck2,
    badgeLight: "border-emerald-200 bg-emerald-50 text-emerald-800",
    badgeDark: "border-emerald-400/30 bg-emerald-500/15 text-emerald-200",
  },
};

const FILTER_OPTIONS: { key: FilterStatus; label: string }[] = [
  { key: "semua", label: "Semua" },
  { key: "menunggu_pembayaran", label: "Menunggu Bayar" },
  { key: "proses_cetak", label: "Proses Cetak" },
  { key: "dikirim", label: "Dikirim" },
  { key: "selesai", label: "Selesai" },
];

function formatRupiah(nominal: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(nominal);
}

export default function PesananPage() {
  const { theme } = useStorefront();
  const isLight = theme === "light";

  const [filterStatus, setFilterStatus] = useState<FilterStatus>("semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    "JGB-20261216-014": true,
  });

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const pesananTersaring = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PESANAN_AWAL.filter((order) => {
      const matchStatus =
        filterStatus === "semua" || order.status === filterStatus;
      if (!matchStatus) return false;
      if (!q) return true;

      const matchId = order.id.toLowerCase().includes(q);
      const matchItem = order.items.some(
        (item) =>
          item.nama.toLowerCase().includes(q) ||
          item.spesifikasi.toLowerCase().includes(q)
      );
      return matchId || matchItem;
    });
  }, [filterStatus, searchQuery]);

  const ringkasanStat = useMemo(() => {
    const totalPesanan = PESANAN_AWAL.length;
    const belumBayar = PESANAN_AWAL.filter(
      (o) => o.status === "menunggu_pembayaran"
    ).length;
    const aktifDiproses = PESANAN_AWAL.filter(
      (o) => o.status === "proses_cetak" || o.status === "dikirim"
    ).length;
    return { totalPesanan, belumBayar, aktifDiproses };
  }, []);

  const cardSurfaceClass = isLight
    ? "border-slate-200 bg-white text-brand-navy"
    : "border-blue-300/20 bg-brand-primary/50 text-white";

  const mutedTextClass = isLight ? "text-slate-500" : "text-blue-100/75";

  const inputClass = isLight
    ? "border-slate-300 bg-white text-brand-navy placeholder:text-slate-400 focus:border-brand-electric"
    : "border-blue-300/25 bg-brand-navy/60 text-white placeholder:text-blue-200/45 focus:border-brand-accent";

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
              href="/profil"
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                isLight
                  ? "border-slate-200 bg-white text-brand-navy hover:border-brand-electric hover:text-brand-electric"
                  : "border-blue-300/25 bg-brand-primary/50 text-blue-100 hover:border-brand-accent"
              }`}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Profil</span>
            </Link>
            <div>
              <h1 className="font-heading text-lg font-black tracking-tight sm:text-2xl">
                Riwayat &amp; Status Pesanan
              </h1>
              <p className={`text-[11px] ${mutedTextClass}`}>
                Pantau pembayaran, proses produksi cetak, dan pengiriman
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

        {/* Ringkasan Singkat 3 Kartu */}
        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className={`rounded-2xl border p-4 ${cardSurfaceClass}`}>
            <span
              className={`text-[10px] font-extrabold uppercase tracking-wider ${mutedTextClass}`}
            >
              Total Pesanan
            </span>
            <p className="mt-1 font-heading text-2xl font-black">
              {ringkasanStat.totalPesanan}
            </p>
          </div>

          <div className={`rounded-2xl border p-4 ${cardSurfaceClass}`}>
            <span
              className={`text-[10px] font-extrabold uppercase tracking-wider ${mutedTextClass}`}
            >
              Menunggu Pembayaran
            </span>
            <p
              className={`mt-1 font-heading text-2xl font-black ${
                isLight ? "text-brand-electric" : "text-brand-accent"
              }`}
            >
              {ringkasanStat.belumBayar}
            </p>
          </div>

          <div className={`rounded-2xl border p-4 ${cardSurfaceClass}`}>
            <span
              className={`text-[10px] font-extrabold uppercase tracking-wider ${mutedTextClass}`}
            >
              Sedang Diproses / Dikirim
            </span>
            <p className="mt-1 font-heading text-2xl font-black">
              {ringkasanStat.aktifDiproses}
            </p>
          </div>
        </div>

        {/* Filter Status & Pencarian */}
        <div
          className={`mb-5 flex flex-col gap-3 rounded-[22px] border p-4 md:flex-row md:items-center md:justify-between ${cardSurfaceClass}`}
        >
          <div
            className="flex flex-wrap gap-1.5"
            role="tablist"
            aria-label="Filter status pesanan"
          >
            {FILTER_OPTIONS.map((opt) => {
              const active = filterStatus === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilterStatus(opt.key)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                    active
                      ? "bg-brand-electric text-white"
                      : isLight
                      ? "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-brand-navy"
                      : "bg-brand-navy/65 text-blue-100/80 hover:bg-brand-navy hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search
              className={`pointer-events-none absolute left-3 top-2.5 h-4 w-4 ${mutedTextClass}`}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari no. order atau produk..."
              className={`w-full rounded-xl border py-2 pl-9 pr-3 text-xs focus:outline-none ${inputClass}`}
            />
          </div>
        </div>

        {/* Daftar Pesanan */}
        {pesananTersaring.length === 0 ? (
          <div
            className={`rounded-[26px] border p-8 text-center ${cardSurfaceClass}`}
          >
            <Package
              className={`mx-auto h-9 w-9 ${
                isLight ? "text-brand-electric" : "text-brand-accent"
              }`}
            />
            <h2 className="mt-3 font-heading text-base font-extrabold">
              Tidak ada pesanan yang cocok
            </h2>
            <p className={`mt-1 text-xs ${mutedTextClass}`}>
              Coba ubah filter status atau kata kunci pencarian Anda.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilterStatus("semua");
                setSearchQuery("");
              }}
              className="mt-4 inline-flex items-center justify-center rounded-xl bg-brand-accent px-4 py-2 text-xs font-extrabold text-brand-navy transition hover:bg-brand-accent-hover"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {pesananTersaring.map((order) => {
              const meta = STATUS_META[order.status];
              const StatusIcon = meta.icon;
              const isExpanded = !!expandedIds[order.id];

              const subtotal = order.items.reduce(
                (acc, item) => acc + item.qty * item.hargaSatuan,
                0
              );
              const totalBayar = Math.max(0, subtotal - order.diskon);

              return (
                <article
                  key={order.id}
                  className={`overflow-hidden rounded-[26px] border p-5 transition sm:p-6 ${cardSurfaceClass}`}
                >
                  {/* Header Pesanan */}
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200/70 pb-4 dark:border-blue-300/15">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/pesanan/${encodeURIComponent(order.id)}`}
                          className="font-heading text-sm font-black transition hover:text-brand-electric dark:hover:text-brand-accent sm:text-base"
                        >
                          {order.id}
                        </Link>
                        <span
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-0.5 text-[11px] font-extrabold ${
                            isLight ? meta.badgeLight : meta.badgeDark
                          }`}
                        >
                          <StatusIcon className="h-3.5 w-3.5" />
                          <span>{meta.label}</span>
                        </span>
                      </div>
                      <p className={`mt-1 text-[11px] ${mutedTextClass}`}>
                        Dibuat pada {order.tanggal}
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <span
                        className={`block text-[10px] font-bold uppercase tracking-wider ${mutedTextClass}`}
                      >
                        Total Tagihan
                      </span>
                      <span
                        className={`font-heading text-base font-black sm:text-lg ${
                          isLight ? "text-brand-electric" : "text-brand-accent"
                        }`}
                      >
                        {formatRupiah(totalBayar)}
                      </span>
                    </div>
                  </div>

                  {/* Ringkasan Item Pesanan */}
                  <div className="mt-4 space-y-2.5">
                    {order.items.map((item, idx) => (
                      <div
                        key={`${order.id}-item-${idx}`}
                        className="flex flex-wrap items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <p className="font-extrabold">{item.nama}</p>
                          <p className={`text-[11px] ${mutedTextClass}`}>
                            {item.spesifikasi} • {item.qty}x
                          </p>
                        </div>
                        <span className="font-bold">
                          {formatRupiah(item.qty * item.hargaSatuan)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Detail Tambahan (Expandable) */}
                  {isExpanded && (
                    <div
                      className={`mt-4 grid grid-cols-1 gap-3 rounded-2xl border p-3.5 text-xs sm:grid-cols-2 ${
                        isLight
                          ? "border-slate-200 bg-slate-50"
                          : "border-blue-300/20 bg-brand-navy/60"
                      }`}
                    >
                      <div>
                        <span
                          className={`block text-[10px] font-bold uppercase ${mutedTextClass}`}
                        >
                          Metode Pembayaran
                        </span>
                        <p className="mt-0.5 font-extrabold">
                          {order.metodeBayar}
                        </p>
                        {order.diskon > 0 && (
                          <p
                            className={`mt-0.5 text-[11px] font-semibold ${
                              isLight
                                ? "text-brand-electric"
                                : "text-brand-accent"
                            }`}
                          >
                            Potongan promo: -{formatRupiah(order.diskon)}
                          </p>
                        )}
                      </div>

                      <div>
                        <span
                          className={`block text-[10px] font-bold uppercase ${mutedTextClass}`}
                        >
                          Pengiriman / Pengambilan
                        </span>
                        <p className="mt-0.5 font-extrabold">
                          {order.pengiriman}
                        </p>
                      </div>

                      <div className="sm:col-span-2">
                        <span
                          className={`block text-[10px] font-bold uppercase ${mutedTextClass}`}
                        >
                          Catatan File &amp; Produksi
                        </span>
                        <p
                          className={`mt-0.5 text-[11px] leading-relaxed ${mutedTextClass}`}
                        >
                          {order.catatanFile}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Footer Aksi */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-200/70 pt-3.5 dark:border-blue-300/15">
                    <button
                      type="button"
                      onClick={() => toggleExpand(order.id)}
                      className={`inline-flex items-center gap-1 text-xs font-extrabold transition ${
                        isLight
                          ? "text-slate-600 hover:text-brand-electric"
                          : "text-blue-100/80 hover:text-white"
                      }`}
                    >
                      <span>
                        {isExpanded ? "Sembunyikan Detail" : "Lihat Detail"}
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </button>

                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/pesanan/${encodeURIComponent(order.id)}`}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-extrabold transition ${
                          isLight
                            ? "border-slate-300 bg-white text-brand-navy hover:border-brand-electric hover:text-brand-electric"
                            : "border-blue-300/30 bg-brand-navy/65 text-blue-100 hover:border-brand-accent hover:text-white"
                        }`}
                      >
                        <span>Detail Pesanan</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>

                      {order.status === "menunggu_pembayaran" && (
                        <Link
                          href={`/pembayaran?order=${encodeURIComponent(
                            order.id
                          )}`}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-brand-accent px-3.5 py-2 text-xs font-extrabold text-brand-navy transition hover:bg-brand-accent-hover"
                        >
                          <CreditCard className="h-3.5 w-3.5" />
                          <span>Lanjutkan Pembayaran</span>
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}