"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  CreditCard,
  FileText,
  Link2,
  Mail,
  Minus,
  Paperclip,
  Plus,
  QrCode,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Upload,
  Wallet,
  X,
} from "lucide-react";
import { useStorefront } from "@/app/layout";
import {
  FileDesainKeranjang,
  PesananItemKeranjang,
  TipeFileDesain,
} from "@/types/keranjang";

type MetodePembayaranPreview = "transfer" | "qris" | "ewallet";

function formatIdr(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function getLampiranLabel(fileDesain: FileDesainKeranjang | null): string {
  if (!fileDesain || !fileDesain.nilai) {
    return "Lampiran File";
  }
  if (fileDesain.tipe === "upload") {
    const parts = fileDesain.nilai.split("/");
    return `File: ${parts[parts.length - 1]}`;
  }
  if (fileDesain.tipe === "link") {
    return "Link Desain Terlampir";
  }
  return "Kirim via Email";
}

export default function KeranjangPage() {
  const router = useRouter();
  const {
    theme,
    cartItems,
    cartCount,
    toggleSelectCartItem,
    toggleSelectAllCart,
    updateCartQty,
    updateCartItemDesign,
    removeCartItem,
    clearCart,
    showToast,
  } = useStorefront();
  const isLight = theme === "light";

  // State modal lampiran file per item
  const [activeAttachmentItem, setActiveAttachmentItem] =
    useState<PesananItemKeranjang | null>(null);
  const [lampiranTipe, setLampiranTipe] = useState<TipeFileDesain>("upload");
  const [lampiranNilai, setLampiranNilai] = useState<string>("");

  // State metode pembayaran
  const [metodePembayaran, setMetodePembayaran] =
    useState<MetodePembayaranPreview>("transfer");

  const openAttachmentModal = (item: PesananItemKeranjang) => {
    setActiveAttachmentItem(item);
    setLampiranTipe(item.file_desain?.tipe ?? "upload");
    setLampiranNilai(
      item.file_desain?.tipe === "email"
        ? item.file_desain.nilai || "Akan dikirim oleh customer melalui Email."
        : item.file_desain?.nilai ?? ""
    );
  };

  const handleSaveAttachment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAttachmentItem) return;

    const trimmed = lampiranNilai.trim();
    if (!trimmed) {
      showToast("Silakan isi nama file, link desain, atau catatan email.");
      return;
    }

    const normalizedPath =
      lampiranTipe === "upload" && !trimmed.includes("/")
        ? `desain_pesanan/${trimmed}`
        : trimmed;

    updateCartItemDesign(activeAttachmentItem.id, {
      tipe: lampiranTipe,
      nilai: normalizedPath,
    });
    setActiveAttachmentItem(null);
  };

  const selectedItems = useMemo(
    () => cartItems.filter((item) => item.selected !== false),
    [cartItems]
  );

  const allSelected =
    cartItems.length > 0 && cartItems.every((item) => item.selected !== false);

  const subtotalTerpilih = useMemo(() => {
    return selectedItems.reduce((sum, item) => {
      const finTotal = (item.pesananItemFinishing ?? []).reduce((fSum, fin) => {
        const finPrice = Number(fin.harga_finishing_snapshot) || 0;
        const kaliQty =
          fin.kali_jumlah_pesan === 1 || fin.kali_jumlah_pesan === true;
        return fSum + (kaliQty ? finPrice * item.jumlah : finPrice);
      }, 0);
      return (
        sum + Number(item.harga_satuan_snapshot) * Number(item.jumlah) + finTotal
      );
    }, 0);
  }, [selectedItems]);

  const handleStepQty = (item: PesananItemKeranjang, delta: number) => {
    const step =
      Number(item.kelipatan_pesan) > 0 ? Number(item.kelipatan_pesan) : 1;
    const minQty = Number(item.minimum_pesan) || 1;
    const nextQty = Math.max(minQty, Number(item.jumlah) + delta * step);
    updateCartQty(item.id, nextQty);
  };

  const handleCheckout = () => {
    if (selectedItems.length === 0) {
      showToast("Pilih minimal 1 item pesanan sebelum checkout.");
      return;
    }
    router.push(`/checkout?payment=${metodePembayaran}`);
  };

  const cardSurfaceClass = isLight
    ? "border-slate-200 bg-white text-brand-navy"
    : "border-blue-300/20 bg-brand-primary/50 text-white";

  const softPanelClass = isLight
    ? "bg-slate-100 text-brand-navy"
    : "bg-brand-navy/60 text-blue-100";

  const mutedTextClass = isLight ? "text-slate-500" : "text-blue-100/75";

  const opsiPembayaran: {
    id: MetodePembayaranPreview;
    label: string;
    Icon: React.ComponentType<{ className?: string; size?: number }>;
  }[] = [
    { id: "transfer", label: "Transfer", Icon: CreditCard },
    { id: "qris", label: "QRIS", Icon: QrCode },
    { id: "ewallet", label: "E-Wallet", Icon: Wallet },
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
              href="/katalog"
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                isLight
                  ? "border-slate-200 bg-white text-brand-navy hover:border-brand-electric hover:text-brand-electric"
                  : "border-blue-300/25 bg-brand-primary/50 text-blue-100 hover:border-brand-accent"
              }`}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
            <div>
              <h1 className="font-heading text-lg font-black tracking-tight sm:text-2xl">
                Keranjang Pesanan
              </h1>
              <p className={`text-[11px] ${mutedTextClass}`}>
                {cartCount} item siap diproses
              </p>
            </div>
          </div>

          {cartItems.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                isLight
                  ? "border-rose-200 bg-white text-rose-600 hover:bg-rose-50"
                  : "border-rose-400/30 bg-rose-950/30 text-rose-300 hover:bg-rose-950/50"
              }`}
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Kosongkan</span>
            </button>
          )}
        </div>

        {/* Stepper Ringkas Ikon + Panah */}
        <div
          className={`mb-5 flex items-center justify-between gap-1.5 overflow-x-auto rounded-2xl border px-3 py-2.5 ${cardSurfaceClass}`}
        >
          {[
            { label: "Keranjang", Icon: ShoppingBag, active: true },
            { label: "Checkout", Icon: FileText, active: false },
            { label: "Pembayaran", Icon: CreditCard, active: false },
            { label: "Cetak", Icon: ShieldCheck, active: false },
          ].map((step, idx, arr) => {
            const StepIcon = step.Icon;
            return (
              <React.Fragment key={step.label}>
                <div
                  className={`flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-extrabold ${
                    step.active
                      ? "bg-brand-electric text-white"
                      : `${softPanelClass}`
                  }`}
                >
                  <StepIcon className="h-3.5 w-3.5 shrink-0" />
                  <span>{step.label}</span>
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
          {/* Kolom Kiri: Komponen 01 / YOUR SELECTION */}
          <div className="lg:col-span-8">
            <section
              className={`overflow-hidden rounded-[26px] border ${cardSurfaceClass}`}
            >
              {/* PRODUCT HEADER */}
              <div className="flex flex-col gap-4 p-5 md:p-7">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="mt-2 text-xl font-black tracking-tight md:text-2xl">
                      Keranjang Belanja
                    </h2>
                    <p className={`mt-1 text-[11px] leading-relaxed ${mutedTextClass}`}>
                      Kelola produk, jumlah, dan detail pesanan Anda.
                    </p>
                  </div>

                  <div className="flex h-12 min-w-12 items-center justify-center rounded-2xl bg-brand-accent px-3 text-brand-navy">
                    <span className="text-lg font-black">
                      {cartItems.length.toString().padStart(2, "0")} Produk
                    </span>
                  </div>
                </div>

                {/* SELECT ALL BAR */}
                <div
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3.5 ${softPanelClass}`}
                >
                  <label className="flex cursor-pointer items-center gap-3">
                    <input
                      type="checkbox"
                      className="h-4 w-4 cursor-pointer rounded accent-brand-electric"
                      checked={allSelected}
                      onChange={() => toggleSelectAllCart(!allSelected)}
                    />
                    <span className="text-xs font-bold">
                      Pilih Semua Produk
                    </span>
                  </label>

                  <span
                    className={`rounded-lg px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider ${
                      isLight
                        ? "bg-white text-brand-electric"
                        : "bg-brand-primary text-brand-accent"
                    }`}
                  >
                    {selectedItems.length} / {cartItems.length} Terpilih
                  </span>
                </div>
              </div>

              {/* PRODUCT CONTENT */}
              {cartItems.length === 0 ? (
                /* EMPTY CART STATE */
                <div
                  className={`mx-5 mb-6 overflow-hidden rounded-2xl border-2 border-dashed md:mx-7 ${
                    isLight
                      ? "border-slate-200 bg-slate-50"
                      : "border-blue-300/25 bg-brand-navy/40"
                  }`}
                >
                  <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
                    <div className="relative mb-5">
                      <div className="flex h-20 w-20 items-center justify-center rounded-[26px] bg-brand-accent text-brand-navy shadow-lg">
                        <ShoppingBag size={34} />
                      </div>
                      <div className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-xl bg-brand-electric text-white">
                        <span className="text-xs font-black">0</span>
                      </div>
                    </div>

                    <span
                      className={`text-[9px] font-black uppercase tracking-[0.2em] ${
                        isLight ? "text-brand-electric" : "text-brand-accent"
                      }`}
                    >
                      Keranjang Kosong
                    </span>
                    <h3 className="mt-2 text-lg font-black tracking-tight">
                      Belum Ada Produk.
                    </h3>
                    <p className={`mt-2 max-w-xs text-xs leading-relaxed ${mutedTextClass}`}>
                      Keranjang Anda masih kosong. Yuk temukan produk cetak yang sesuai dengan kebutuhan Anda.
                    </p>
                    <Link
                      href="/katalog"
                      className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-brand-electric px-6 text-xs font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-brand-primary"
                    >
                      Mulai Belanja
                      <ArrowLeft size={15} className="rotate-180" />
                    </Link>
                  </div>

                  <div
                    className={`flex items-center justify-center gap-2 border-t px-4 py-3 ${
                      isLight
                        ? "border-slate-200 bg-white"
                        : "border-blue-300/15 bg-brand-navy/60"
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-brand-accent" />
                    <p className={`text-[9px] font-medium ${mutedTextClass}`}>
                      Temukan berbagai kebutuhan percetakan Anda.
                    </p>
                  </div>
                </div>
              ) : (
                /* PRODUCT LIST */
                <div className="px-4 pb-4 md:px-7 md:pb-7">
                  <div className="space-y-3">
                    {cartItems.map((item, index) => {
                      const isSelected = item.selected !== false;
                      const finTotal = (item.pesananItemFinishing ?? []).reduce(
                        (fSum, fin) => {
                          const finPrice = Number(fin.harga_finishing_snapshot) || 0;
                          const kaliQty =
                            fin.kali_jumlah_pesan === 1 ||
                            fin.kali_jumlah_pesan === true;
                          return (
                            fSum + (kaliQty ? finPrice * item.jumlah : finPrice)
                          );
                        },
                        0
                      );
                      const subtotalItem =
                        Number(item.harga_satuan_snapshot) * Number(item.jumlah) +
                        finTotal;

                      return (
                        <div
                          key={item.id}
                          className={`relative overflow-hidden rounded-2xl border transition-all duration-200 ${
                            isSelected
                              ? isLight
                                ? "border-brand-electric/40 bg-blue-50/50"
                                : "border-brand-accent/40 bg-brand-navy/70"
                              : isLight
                              ? "border-slate-200 bg-white hover:border-slate-300"
                              : "border-blue-300/15 bg-brand-navy/35 hover:border-blue-300/30"
                          }`}
                        >
                          {/* SELECTION INDICATOR */}
                          <div
                            className={`absolute bottom-0 left-0 top-0 w-1 transition-colors ${
                              isSelected ? "bg-brand-electric" : "bg-transparent"
                            }`}
                          />

                          <div className="px-3 py-3 sm:px-4 sm:py-4">
                            <div className="mb-2.5 flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`text-[9px] font-black uppercase tracking-wider ${
                                    isLight
                                      ? "text-brand-electric"
                                      : "text-brand-accent"
                                  }`}
                                >
                                  ITEM {String(index + 1).padStart(2, "0")}
                                </span>
                                {isSelected && (
                                  <span className="rounded-md bg-brand-accent px-2 py-0.5 text-[8px] font-black text-brand-navy">
                                    DIPILIH
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="flex items-start gap-3 sm:gap-4">
                              <button
                                type="button"
                                onClick={() => toggleSelectCartItem(item.id)}
                                aria-label={`Pilih ${item.nama_produk_snapshot}`}
                                className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
                                  isSelected
                                    ? "border-brand-electric bg-brand-electric text-white"
                                    : isLight
                                    ? "border-slate-300 bg-white"
                                    : "border-blue-300/35 bg-brand-navy/60"
                                }`}
                              >
                                {isSelected && <Check className="h-3 w-3" />}
                              </button>

                              <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-blue-300/25 bg-brand-electric text-white sm:h-20 sm:w-20">
                                {item.gambar_url ? (
                                  <Image
                                    src={item.gambar_url}
                                    alt={item.nama_produk_snapshot}
                                    fill
                                    sizes="80px"
                                    className="object-cover"
                                  />
                                ) : (
                                  <FileText className="h-6 w-6 text-brand-accent" />
                                )}
                              </div>

                              <div className="min-w-0 flex-1 space-y-1.5">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span
                                    className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold ${
                                      isLight
                                        ? "bg-blue-50 text-brand-electric"
                                        : "bg-brand-electric text-brand-accent"
                                    }`}
                                  >
                                    {item.id_sku}
                                  </span>
                                  {item.estimasi_pengerjaan_snapshot && (
                                    <span
                                      className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold ${
                                        isLight
                                          ? "bg-amber-50 text-amber-700"
                                          : "bg-brand-accent/15 text-brand-accent"
                                      }`}
                                    >
                                      <Clock className="h-3 w-3" />
                                      {item.estimasi_pengerjaan_snapshot}
                                    </span>
                                  )}
                                </div>

                                <h3 className="font-heading text-sm font-extrabold sm:text-base">
                                  {item.nama_produk_snapshot}
                                </h3>

                                <p className={`text-xs ${mutedTextClass}`}>
                                  <span
                                    className={`font-bold ${
                                      isLight
                                        ? "text-brand-electric"
                                        : "text-brand-accent"
                                    }`}
                                  >
                                    {formatIdr(item.harga_satuan_snapshot)}
                                  </span>{" "}
                                  / {item.satuan ?? "pcs"}
                                </p>

                                {/* Finishing, Catatan, & Lampiran */}
                                <div
                                  className={`mt-2 rounded-xl border p-2.5 text-xs ${
                                    isLight
                                      ? "border-slate-200/80 bg-white/80"
                                      : "border-blue-300/15 bg-brand-navy/50"
                                  }`}
                                >
                                  {item.pesananItemFinishing &&
                                  item.pesananItemFinishing.length > 0 ? (
                                    <ul className="space-y-1">
                                      {item.pesananItemFinishing.map((fin) => (
                                        <li
                                          key={fin.id}
                                          className="flex items-center justify-between gap-2 text-[11px]"
                                        >
                                          <span className="font-semibold">
                                            {fin.nama_finishing_snapshot}
                                          </span>
                                          <span className={mutedTextClass}>
                                            {Number(fin.harga_finishing_snapshot) > 0
                                              ? `+${formatIdr(fin.harga_finishing_snapshot)}`
                                              : "Gratis"}
                                          </span>
                                        </li>
                                      ))}
                                    </ul>
                                  ) : (
                                    <p className={`text-[11px] ${mutedTextClass}`}>
                                      Tidak ada jasa tambahan
                                    </p>
                                  )}

                                  {item.catatan && (
                                    <p className={`mt-1.5 text-[11px] ${mutedTextClass}`}>
                                      Catatan: {item.catatan}
                                    </p>
                                  )}

                                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => openAttachmentModal(item)}
                                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                                        item.file_desain?.nilai
                                          ? isLight
                                            ? "border-brand-electric/40 bg-blue-50 text-brand-electric hover:bg-blue-100"
                                            : "border-brand-accent/40 bg-brand-electric/40 text-brand-accent hover:bg-brand-electric/60"
                                          : isLight
                                          ? "border-slate-300 bg-white text-brand-navy hover:border-brand-electric"
                                          : "border-blue-300/25 bg-brand-navy/60 text-blue-100 hover:border-brand-accent"
                                      }`}
                                    >
                                      <Paperclip className="h-3 w-3" />
                                      <span>{getLampiranLabel(item.file_desain)}</span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Qty & Subtotal Bar */}
                            <div
                              className={`mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-3 ${
                                isLight ? "border-slate-200/80" : "border-blue-300/15"
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleStepQty(item, -1)}
                                  aria-label="Kurangi jumlah"
                                  className={`rounded-lg border p-2 transition ${
                                    isLight
                                      ? "border-slate-200 bg-white text-brand-navy hover:border-brand-electric"
                                      : "border-blue-300/25 bg-brand-navy/60 text-white hover:border-brand-accent"
                                  }`}
                                >
                                  <Minus className="h-3.5 w-3.5" />
                                </button>
                                <span className="min-w-16 text-center font-heading text-sm font-extrabold">
                                  {Number(item.jumlah).toLocaleString("id-ID")}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleStepQty(item, 1)}
                                  aria-label="Tambah jumlah"
                                  className={`rounded-lg border p-2 transition ${
                                    isLight
                                      ? "border-slate-200 bg-white text-brand-navy hover:border-brand-electric"
                                      : "border-blue-300/25 bg-brand-navy/60 text-white hover:border-brand-accent"
                                  }`}
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                </button>
                              </div>

                              <div className="flex items-center gap-3">
                                <span
                                  className={`font-heading text-base font-extrabold ${
                                    isLight
                                      ? "text-brand-electric"
                                      : "text-brand-accent"
                                  }`}
                                >
                                  {formatIdr(subtotalItem)}
                                </span>

                                <button
                                  type="button"
                                  onClick={() => removeCartItem(item.id)}
                                  aria-label={`Hapus ${item.nama_produk_snapshot}`}
                                  className={`rounded-lg border p-2 transition ${
                                    isLight
                                      ? "border-slate-200 bg-white text-slate-500 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
                                      : "border-blue-300/20 bg-brand-navy/50 text-blue-200 hover:border-rose-400/40 hover:bg-rose-950/40 hover:text-rose-300"
                                  }`}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* PRODUCT FOOTER */}
                  <div
                    className={`mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3 ${softPanelClass}`}
                  >
                    <div className="flex items-center gap-2">
                      <ShoppingBag
                        size={15}
                        className={isLight ? "text-brand-electric" : "text-brand-accent"}
                      />
                      <span className={`text-[10px] font-semibold ${mutedTextClass}`}>
                        {cartItems.length} produk tersimpan
                      </span>
                    </div>
                    <span className={`text-[9px] font-medium ${mutedTextClass}`}>
                      Pilih produk yang ingin dibeli
                    </span>
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Kolom Kanan: Ringkasan Pesanan (Termasuk Proses & Pembayaran) */}
          <div className="lg:sticky lg:top-24 lg:col-span-4">
            <div className="rounded-[26px] border border-blue-300/30 bg-brand-electric p-5 text-white sm:p-6">
              <span className="inline-block rounded bg-brand-navy px-2.5 py-0.5 text-[11px] font-bold text-brand-accent">
                Ringkasan Pesanan
              </span>
              <h2 className="mt-2.5 font-heading text-lg font-extrabold text-white">
                Detail Pembayaran
              </h2>

              {/* Alur Proses Ringkas (Ikon + Panah) di Dalam Ringkasan */}
              <div className="mt-3.5 rounded-xl border border-blue-300/20 bg-brand-navy/45 p-2.5">
                <div className="flex items-center justify-between gap-1 text-[10px] font-extrabold text-blue-100">
                  <span className="inline-flex items-center gap-1 text-brand-accent">
                    <ShoppingBag className="h-3 w-3 shrink-0" />
                    <span>Keranjang</span>
                  </span>
                  <ArrowRight className="h-3 w-3 shrink-0 text-blue-200/70" />
                  <span className="inline-flex items-center gap-1">
                    <FileText className="h-3 w-3 shrink-0" />
                    <span>Checkout</span>
                  </span>
                  <ArrowRight className="h-3 w-3 shrink-0 text-blue-200/70" />
                  <span className="inline-flex items-center gap-1 text-brand-accent">
                    <CreditCard className="h-3 w-3 shrink-0" />
                    <span>Bayar</span>
                  </span>
                  <ArrowRight className="h-3 w-3 shrink-0 text-blue-200/70" />
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="h-3 w-3 shrink-0" />
                    <span>Cetak</span>
                  </span>
                </div>

                {/* Pilihan Metode Pembayaran Ringkas */}
                <div className="mt-2.5 grid grid-cols-3 gap-1.5">
                  {opsiPembayaran.map(({ id, label, Icon }) => {
                    const active = metodePembayaran === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setMetodePembayaran(id)}
                        className={`flex items-center justify-center gap-1 rounded-lg border px-1.5 py-1.5 text-[10px] font-extrabold transition ${
                          active
                            ? "border-brand-accent bg-brand-accent text-brand-navy"
                            : "border-blue-300/20 bg-brand-navy/60 text-blue-100 hover:border-brand-accent/50"
                        }`}
                      >
                        <Icon className="h-3 w-3 shrink-0" />
                        <span className="truncate">{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 space-y-2.5 border-y border-blue-300/20 py-4 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-blue-100">Item Terpilih</span>
                  <span className="font-bold text-white">
                    {selectedItems.length} Produk
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-blue-100">Metode Pembayaran</span>
                  <span className="font-bold uppercase text-brand-accent">
                    {metodePembayaran}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-blue-100">Subtotal Keranjang</span>
                  <span className="font-bold text-white">
                    {formatIdr(subtotalTerpilih)}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-blue-100">Ongkos Kirim</span>
                  <span className="font-semibold text-blue-100">
                    Dihitung saat checkout
                  </span>
                </div>
              </div>

              <div className="mt-4">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-blue-200">
                  Total Tagihan
                </span>
                <span className="font-heading text-2xl font-extrabold text-brand-accent">
                  {formatIdr(subtotalTerpilih)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                disabled={selectedItems.length === 0}
                className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-extrabold uppercase tracking-wider transition sm:text-sm ${
                  selectedItems.length === 0
                    ? "cursor-not-allowed bg-slate-300/70 text-slate-600"
                    : "bg-brand-accent text-brand-navy hover:bg-brand-accent-hover"
                }`}
              >
                <span>Checkout &amp; Bayar</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <p className="mt-3 text-center text-[10px] leading-relaxed text-blue-100/80">
                Harga sudah termasuk biaya layanan cetak. Belum termasuk ongkos kirim.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Lampiran File Desain */}
      {activeAttachmentItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-navy/70 p-4">
          <div
            className={`w-full max-w-md rounded-2xl border p-5 shadow-xl ${cardSurfaceClass}`}
          >
            <div className="flex items-center justify-between gap-2 border-b border-blue-300/20 pb-3">
              <div className="flex items-center gap-2">
                <Paperclip
                  className={`h-4 w-4 ${
                    isLight ? "text-brand-electric" : "text-brand-accent"
                  }`}
                />
                <h3 className="font-heading text-base font-extrabold">
                  Lampiran File Desain
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveAttachmentItem(null)}
                aria-label="Tutup modal lampiran"
                className={`rounded-lg p-1 ${mutedTextClass}`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className={`mt-2.5 text-xs font-semibold ${mutedTextClass}`}>
              {activeAttachmentItem.nama_produk_snapshot}
            </p>

            <form onSubmit={handleSaveAttachment} className="mt-4 space-y-4">
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { key: "upload", label: "Upload", Icon: Upload },
                    { key: "link", label: "Link", Icon: Link2 },
                    { key: "email", label: "Email", Icon: Mail },
                  ] as const
                ).map(({ key, label, Icon }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setLampiranTipe(key);
                      if (key === "email" && !lampiranNilai) {
                        setLampiranNilai(
                          "Akan dikirim oleh customer melalui Email."
                        );
                      }
                    }}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold transition ${
                      lampiranTipe === key
                        ? "border-brand-electric bg-brand-electric text-white"
                        : isLight
                        ? "border-slate-200 bg-slate-100 text-brand-navy"
                        : "border-blue-300/20 bg-brand-navy/60 text-blue-100"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              <div>
                <label className={`mb-1 block text-xs font-bold ${mutedTextClass}`}>
                  {lampiranTipe === "upload"
                    ? "Nama File Desain (PDF / CDR / AI / JPG)"
                    : lampiranTipe === "link"
                    ? "URL Google Drive / Canva / Cloud"
                    : "Keterangan Pengiriman Email"}
                </label>
                <input
                  type="text"
                  value={lampiranNilai}
                  onChange={(e) => setLampiranNilai(e.target.value)}
                  placeholder={
                    lampiranTipe === "upload"
                      ? "contoh: brosur-promo-a5.pdf"
                      : lampiranTipe === "link"
                      ? "https://drive.google.com/..."
                      : "Akan dikirim oleh customer melalui Email."
                  }
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-xs focus:border-brand-electric focus:outline-none ${
                    isLight
                      ? "border-slate-300 bg-white text-brand-navy"
                      : "border-blue-300/25 bg-brand-navy/60 text-white"
                  }`}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveAttachmentItem(null)}
                  className={`rounded-xl border px-4 py-2 text-xs font-bold ${
                    isLight
                      ? "border-slate-200 text-brand-navy"
                      : "border-blue-300/25 text-blue-100"
                  }`}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-brand-accent px-4 py-2 text-xs font-extrabold text-brand-navy transition hover:bg-brand-accent-hover"
                >
                  Simpan Lampiran
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}