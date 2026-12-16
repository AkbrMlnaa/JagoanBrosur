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
  FileText,
  Link2,
  Mail,
  Minus,
  Paperclip,
  Plus,
  ShoppingBag,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useStorefront } from "@/app/layout";
import {
  FileDesainKeranjang,
  PesananItemKeranjang,
  TipeFileDesain,
} from "@/types/keranjang";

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
      return sum + Number(item.harga_satuan_snapshot) * Number(item.jumlah) + finTotal;
    }, 0);
  }, [selectedItems]);

  const handleStepQty = (item: PesananItemKeranjang, delta: number) => {
    const step = Number(item.kelipatan_pesan) > 0 ? Number(item.kelipatan_pesan) : 1;
    const minQty = Number(item.minimum_pesan) || 1;
    const nextQty = Math.max(minQty, Number(item.jumlah) + delta * step);
    updateCartQty(item.id, nextQty);
  };

  const handleCheckout = () => {
    if (selectedItems.length === 0) {
      showToast("Pilih minimal 1 item pesanan sebelum checkout.");
      return;
    }
    router.push("/checkout");
  };

  const surfaceClass = isLight
    ? "border-slate-200 bg-white text-slate-900"
    : "border-blue-400/20 bg-brand-primary/45 text-white";

  const mutedTextClass = isLight ? "text-slate-600" : "text-blue-100/80";

  return (
    <section
      className={`min-h-[70vh] py-8 transition-colors md:py-12 ${
        isLight ? "bg-white text-slate-900" : "bg-brand-navy text-white"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header Bar */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/katalog"
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-bold transition ${
                isLight
                  ? "border-slate-200 bg-slate-50 text-slate-700 hover:border-brand-electric hover:text-brand-electric"
                  : "border-blue-400/25 bg-brand-primary/50 text-blue-100 hover:border-brand-accent"
              }`}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Lanjut Belanja</span>
            </Link>
            <div>
              <h1 className="font-heading text-2xl font-extrabold sm:text-3xl">
                Keranjang Pesanan
              </h1>
              <p className={`text-xs ${mutedTextClass}`}>
                {cartCount} item konfigurasi cetak siap diproses
              </p>
            </div>
          </div>

          {cartItems.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold transition ${
                isLight
                  ? "border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
                  : "border-rose-400/30 bg-rose-950/30 text-rose-300 hover:bg-rose-950/50"
              }`}
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Kosongkan Keranjang</span>
            </button>
          )}
        </div>

        {cartItems.length === 0 ? (
          <div className={`rounded-2xl border p-10 text-center ${surfaceClass}`}>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-electric text-brand-accent">
              <ShoppingBag className="h-7 w-7" />
            </div>
            <h2 className="mt-4 font-heading text-xl font-extrabold">
              Keranjang Masih Kosong
            </h2>
            <p className={`mx-auto mt-1.5 max-w-md text-xs sm:text-sm ${mutedTextClass}`}>
              Pilih produk cetak, atur spesifikasi &amp; jumlah pesanan, lalu tambahkan ke keranjang.
            </p>
            <div className="mt-6">
              <Link
                href="/katalog"
                className="inline-flex items-center gap-2 rounded-xl bg-brand-accent px-5 py-3 text-sm font-extrabold text-brand-navy transition hover:bg-brand-accent-hover"
              >
                <span>Jelajahi Katalog Produk</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
            {/* Daftar Item Keranjang */}
            <div className="space-y-4 lg:col-span-8">
              {/* Bar Pilih Semua */}
              <div
                className={`flex items-center justify-between rounded-2xl border px-4 py-3 ${surfaceClass}`}
              >
                <button
                  type="button"
                  onClick={() => toggleSelectAllCart(!allSelected)}
                  className="inline-flex items-center gap-2.5 text-left text-xs font-extrabold uppercase tracking-wider sm:text-sm"
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-md border transition ${
                      allSelected
                        ? "border-brand-electric bg-brand-electric text-white"
                        : isLight
                        ? "border-slate-300 bg-white"
                        : "border-blue-300/35 bg-brand-navy/60"
                    }`}
                  >
                    {allSelected && <Check className="h-3.5 w-3.5" />}
                  </span>
                  <span>Pesanan Anda ({cartItems.length})</span>
                </button>

                <span className={`text-xs font-semibold ${mutedTextClass}`}>
                  {selectedItems.length} dipilih
                </span>
              </div>

              {cartItems.map((item) => {
                const isSelected = item.selected !== false;
                const finTotal = (item.pesananItemFinishing ?? []).reduce((fSum, fin) => {
                  const finPrice = Number(fin.harga_finishing_snapshot) || 0;
                  const kaliQty =
                    fin.kali_jumlah_pesan === 1 || fin.kali_jumlah_pesan === true;
                  return fSum + (kaliQty ? finPrice * item.jumlah : finPrice);
                }, 0);
                const subtotalItem =
                  Number(item.harga_satuan_snapshot) * Number(item.jumlah) + finTotal;

                return (
                  <div
                    key={item.id}
                    className={`rounded-2xl border p-4 transition sm:p-5 ${surfaceClass} ${
                      !isSelected ? "opacity-75" : ""
                    }`}
                  >
                    <div className="flex items-start gap-3 sm:gap-4">
                      {/* Button Pilih (Checkbox Item) */}
                      <button
                        type="button"
                        onClick={() => toggleSelectCartItem(item.id)}
                        aria-label={`Pilih ${item.nama_produk_snapshot}`}
                        className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                          isSelected
                            ? "border-brand-electric bg-brand-electric text-white"
                            : isLight
                            ? "border-slate-300 bg-white"
                            : "border-blue-300/35 bg-brand-navy/60"
                        }`}
                      >
                        {isSelected && <Check className="h-3.5 w-3.5" />}
                      </button>

                      {/* Thumbnail SKU / Produk */}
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

                      {/* Info Produk & Finishing */}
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
                                  : "bg-amber-500/15 text-amber-300"
                              }`}
                            >
                              <Clock className="h-3 w-3" />
                              {item.estimasi_pengerjaan_snapshot}
                            </span>
                          )}
                        </div>

                        <h2 className="font-heading text-sm font-extrabold sm:text-base">
                          {item.nama_produk_snapshot}
                        </h2>

                        <p className={`text-xs ${mutedTextClass}`}>
                          <span
                            className={`font-bold ${
                              isLight ? "text-brand-electric" : "text-brand-accent"
                            }`}
                          >
                            {formatIdr(item.harga_satuan_snapshot)}
                          </span>{" "}
                          / {item.satuan ?? "pcs"}
                        </p>

                        {/* Finishing & Catatan */}
                        <div
                          className={`mt-2 rounded-xl border p-2.5 text-xs ${
                            isLight
                              ? "border-slate-200/80 bg-slate-50/80"
                              : "border-blue-300/15 bg-brand-navy/45"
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

                          {/* Button Lampiran File */}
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
                                  ? "border-slate-300 bg-white text-slate-700 hover:border-brand-electric"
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

                    {/* Bar Aksi Bawah Item: Button (-) (+) Subtotal & Button Hapus */}
                    <div
                      className={`mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-3.5 ${
                        isLight ? "border-slate-200" : "border-blue-300/15"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleStepQty(item, -1)}
                          aria-label="Kurangi jumlah"
                          className={`rounded-lg border p-2 transition ${
                            isLight
                              ? "border-slate-200 bg-slate-50 text-slate-700 hover:border-brand-electric"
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
                              ? "border-slate-200 bg-slate-50 text-slate-700 hover:border-brand-electric"
                              : "border-blue-300/25 bg-brand-navy/60 text-white hover:border-brand-accent"
                          }`}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-3">
                        <span
                          className={`font-heading text-base font-extrabold ${
                            isLight ? "text-brand-electric" : "text-brand-accent"
                          }`}
                        >
                          {formatIdr(subtotalItem)}
                        </span>

                        <button
                          type="button"
                          onClick={() => removeCartItem(item.id)}
                          aria-label={`Hapus ${item.nama_produk_snapshot}`}
                          className={`rounded-lg border p-2 text-xs transition ${
                            isLight
                              ? "border-slate-200 text-slate-500 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
                              : "border-blue-400/20 text-blue-200 hover:border-rose-400/40 hover:bg-rose-950/40 hover:text-rose-300"
                          }`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Ringkasan Pesanan & Button Checkout */}
            <div className="lg:sticky lg:top-24 lg:col-span-4">
              <div className="rounded-2xl border border-blue-300/30 bg-brand-electric p-5 text-white sm:p-6">
                <span className="inline-block rounded bg-brand-navy px-2.5 py-0.5 text-[11px] font-bold text-brand-accent">
                  Ringkasan Pesanan
                </span>
                <h2 className="mt-2.5 font-heading text-lg font-extrabold text-white">
                  Detail Pembayaran
                </h2>

                <div className="mt-4 space-y-2.5 border-y border-blue-300/20 py-4 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-blue-100">Item Terpilih</span>
                    <span className="font-bold text-white">
                      {selectedItems.length} Produk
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
                  <span>Checkout Sekarang</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <p className="mt-3 text-center text-[10px] leading-relaxed text-blue-100/80">
                  Harga sudah termasuk biaya layanan cetak. Belum termasuk ongkos kirim.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal Lampiran File Desain */}
      {activeAttachmentItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div
            className={`w-full max-w-md rounded-2xl border p-5 shadow-xl ${surfaceClass}`}
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-200/20 pb-3">
              <div className="flex items-center gap-2">
                <Paperclip className="h-4 w-4 text-brand-electric" />
                <h3 className="font-heading text-base font-extrabold">
                  Lampiran File Desain
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveAttachmentItem(null)}
                aria-label="Tutup modal lampiran"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-500/10"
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
                        setLampiranNilai("Akan dikirim oleh customer melalui Email.");
                      }
                    }}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold transition ${
                      lampiranTipe === key
                        ? "border-brand-electric bg-brand-electric text-white"
                        : isLight
                        ? "border-slate-200 bg-slate-50 text-slate-700"
                        : "border-blue-300/20 bg-brand-navy/50 text-blue-100"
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
                      ? "border-slate-300 bg-white text-slate-900"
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
                      ? "border-slate-200 text-slate-700"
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