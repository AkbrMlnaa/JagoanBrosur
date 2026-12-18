"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  CreditCard,
  FileText,
  MapPin,
  PackageCheck,
  Paperclip,
  Phone,
  QrCode,
  ShieldCheck,
  ShoppingBag,
  Store,
  Tag,
  Truck,
  User,
  Wallet,
} from "lucide-react";
import { useStorefront } from "@/app/layout";
import { PesananItemKeranjang } from "@/types/keranjang";

type MetodePembayaran = "transfer" | "qris" | "ewallet";
type ModePengiriman = "delivery" | "pickup";

interface AlamatProfil {
  id: string;
  label: string;
  penerima: string;
  noHp: string;
  alamatLengkap: string;
  utama?: boolean;
}

const DAFTAR_ALAMAT_PROFIL: AlamatProfil[] = [
  {
    id: "alm-1",
    label: "Rumah Utama",
    penerima: "Akbar Maulana",
    noHp: "0812-3456-7890",
    alamatLengkap: "Jl. Raya Telang No. 24, Kamal, Bangkalan, Jawa Timur",
    utama: true,
  },
  {
    id: "alm-2",
    label: "Kantor / Studio",
    penerima: "Akbar Maulana",
    noHp: "0812-3456-7890",
    alamatLengkap: "Jl. Kartini No. 18, Kebomas, Gresik, Jawa Timur",
  },
  {
    id: "alm-3",
    label: "Kampus / Lab",
    penerima: "Akbar Maulana",
    noHp: "0857-8910-1112",
    alamatLengkap: "Jl. Raya Telang PO BOX 2, Kamal, Bangkalan, Jawa Timur",
  },
];

const VOUCHER_TERSEDIA: Record<
  string,
  { tipe: "persen" | "ongkir"; nilai: number; keterangan: string }
> = {
  HEMAT10: {
    tipe: "persen",
    nilai: 0.1,
    keterangan: "Diskon 10% subtotal item",
  },
  ONGKIRFREE: {
    tipe: "ongkir",
    nilai: 1,
    keterangan: "Gratis ongkos kirim",
  },
};

function formatIdr(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function getLampiranRingkas(item: PesananItemKeranjang): string {
  const fileDesain = item.file_desain;
  if (!fileDesain || !fileDesain.nilai) return "Belum ada file";
  if (fileDesain.tipe === "upload") {
    const parts = fileDesain.nilai.split("/");
    return parts[parts.length - 1];
  }
  if (fileDesain.tipe === "link") return "Link desain";
  return "Via Email";
}

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { theme, cartItems, clearCart, showToast } = useStorefront();

  const isLight = theme === "light";

  const initialPayment = useMemo<MetodePembayaran>(() => {
    const param = searchParams.get("payment");
    if (param === "qris" || param === "ewallet" || param === "transfer") {
      return param;
    }
    return "transfer";
  }, [searchParams]);

  const selectedItems = useMemo(
    () => cartItems.filter((item) => item.selected !== false),
    [cartItems]
  );

  // State pengiriman & alamat dari profil
  const defaultAlamat =
    DAFTAR_ALAMAT_PROFIL.find((a) => a.utama) ?? DAFTAR_ALAMAT_PROFIL[0];
  const [modePengiriman, setModePengiriman] =
    useState<ModePengiriman>("delivery");
  const [selectedAlamatId, setSelectedAlamatId] = useState<string>(
    defaultAlamat.id
  );
  const [catatanPesanan, setCatatanPesanan] = useState("");

  // State voucher & metode pembayaran
  const [kodeVoucherInput, setKodeVoucherInput] = useState("");
  const [voucherAktif, setVoucherAktif] = useState<string | null>(null);
  const [metodePembayaran, setMetodePembayaran] =
    useState<MetodePembayaran>(initialPayment);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const alamatTerpilih = useMemo(
    () =>
      DAFTAR_ALAMAT_PROFIL.find((a) => a.id === selectedAlamatId) ??
      defaultAlamat,
    [selectedAlamatId, defaultAlamat]
  );

  const subtotalItem = useMemo(() => {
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

  const diskonVoucher = useMemo(() => {
    if (!voucherAktif || selectedItems.length === 0) return 0;
    const detail = VOUCHER_TERSEDIA[voucherAktif];
    if (!detail || detail.tipe !== "persen") return 0;
    return Math.round(subtotalItem * detail.nilai);
  }, [voucherAktif, selectedItems.length, subtotalItem]);

  const ongkosKirimDasar = useMemo(() => {
    if (selectedItems.length === 0 || modePengiriman === "pickup") return 0;
    return subtotalItem >= 250000 ? 0 : 15000;
  }, [selectedItems.length, modePengiriman, subtotalItem]);

  const ongkosKirim = useMemo(() => {
    if (modePengiriman === "pickup") return 0;
    if (voucherAktif && VOUCHER_TERSEDIA[voucherAktif]?.tipe === "ongkir") {
      return 0;
    }
    return ongkosKirimDasar;
  }, [modePengiriman, voucherAktif, ongkosKirimDasar]);

  const totalTagihan = Math.max(0, subtotalItem - diskonVoucher + ongkosKirim);

  const handleTerapkanVoucher = (kodeLangsung?: string) => {
    const normalized = (kodeLangsung ?? kodeVoucherInput).trim().toUpperCase();
    if (!normalized) {
      showToast("Masukkan kode voucher terlebih dahulu.");
      return;
    }
    if (!VOUCHER_TERSEDIA[normalized]) {
      showToast("Kode voucher tidak valid. Coba HEMAT10 atau ONGKIRFREE.");
      return;
    }
    setKodeVoucherInput(normalized);
    setVoucherAktif(normalized);
    showToast(`Voucher ${normalized} berhasil diterapkan.`);
  };

  const handleHapusVoucher = () => {
    setVoucherAktif(null);
    setKodeVoucherInput("");
    showToast("Voucher dilepas.");
  };

  const cardSurfaceClass = isLight
    ? "border-slate-200 bg-white text-brand-navy"
    : "border-blue-300/20 bg-brand-primary/50 text-white";

  const softPanelClass = isLight
    ? "bg-slate-100 text-brand-navy"
    : "bg-brand-navy/60 text-blue-100";

  const inputClass = isLight
    ? "border-slate-300 bg-white text-brand-navy placeholder:text-slate-400 focus:border-brand-electric"
    : "border-blue-300/25 bg-brand-navy/60 text-white placeholder:text-blue-200/45 focus:border-brand-accent";

  const mutedTextClass = isLight ? "text-slate-500" : "text-blue-100/75";

  const opsiPembayaran: {
    id: MetodePembayaran;
    label: string;
    ringkas: string;
    Icon: React.ComponentType<{ className?: string; size?: number }>;
  }[] = [
    {
      id: "transfer",
      label: "Transfer",
      ringkas: "VA / Rekening Bank • Diproses setelah pembayaran terkonfirmasi",
      Icon: CreditCard,
    },
    {
      id: "qris",
      label: "QRIS",
      ringkas: "Scan 1 kode QR untuk semua mobile banking & e-wallet",
      Icon: QrCode,
    },
    {
      id: "ewallet",
      label: "E-Wallet",
      ringkas: "Pembayaran instan via dompet digital",
      Icon: Wallet,
    },
  ];

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedItems.length === 0) {
      showToast("Tidak ada item terpilih di keranjang.");
      router.push("/keranjang");
      return;
    }

    if (modePengiriman === "delivery" && !alamatTerpilih) {
      showToast("Pilih alamat pengiriman terlebih dahulu.");
      return;
    }

    setIsSubmitting(true);
    const orderRef = `INV-${Date.now().toString().slice(-6)}`;
    const params = new URLSearchParams({
      order: orderRef,
      payment: metodePembayaran,
      total: String(totalTagihan),
      mode: modePengiriman,
    });
    if (modePengiriman === "delivery" && alamatTerpilih) {
      params.set("alamat", alamatTerpilih.label);
    }
    if (voucherAktif) {
      params.set("voucher", voucherAktif);
    }

    setTimeout(() => {
      const selectedIds = new Set(selectedItems.map((i) => i.id));
      const remaining = cartItems.filter((i) => !selectedIds.has(i.id));
      if (remaining.length === 0) {
        clearCart();
      }
      setIsSubmitting(false);
      showToast(`Pesanan ${orderRef} dibuat. Silakan lanjutkan pembayaran.`);
      router.push(`/pembayaran?${params.toString()}`);
    }, 300);
  };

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
              href="/keranjang"
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                isLight
                  ? "border-slate-200 bg-white text-brand-navy hover:border-brand-electric hover:text-brand-electric"
                  : "border-blue-300/25 bg-brand-primary/50 text-blue-100 hover:border-brand-accent"
              }`}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Keranjang</span>
            </Link>
            <div>
              <h1 className="font-heading text-lg font-black tracking-tight sm:text-2xl">
                Checkout Pesanan
              </h1>
              <p className={`text-[11px] ${mutedTextClass}`}>
                {selectedItems.length} item terpilih siap diproses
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
            <PackageCheck
              className={`h-3.5 w-3.5 ${
                isLight ? "text-brand-navy" : "text-brand-accent"
              }`}
            />
            <span>Langkah 2 / 4</span>
          </span>
        </div>

        {/* Stepper Ringkas Ikon + Panah */}
        <div
          className={`mb-5 flex items-center justify-between gap-1.5 overflow-x-auto rounded-2xl border px-3 py-2.5 ${cardSurfaceClass}`}
        >
          {[
            { label: "Keranjang", Icon: ShoppingBag, state: "done" as const },
            { label: "Checkout", Icon: FileText, state: "active" as const },
            { label: "Pembayaran", Icon: CreditCard, state: "idle" as const },
            { label: "Cetak", Icon: ShieldCheck, state: "idle" as const },
          ].map((step, idx, arr) => {
            const StepIcon = step.Icon;
            const isActive = step.state === "active";
            const isDone = step.state === "done";
            return (
              <React.Fragment key={step.label}>
                <div
                  className={`flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-extrabold ${
                    isActive
                      ? isLight
                        ? "bg-slate-100 text-brand-accent-hover"
                        : "bg-brand-electric text-white"
                      : isDone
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
                        : isActive
                        ? "text-white"
                        : isDone
                        ? "text-brand-accent"
                        : "text-blue-200/75"
                    }`}
                  />
                  <span
                    className={
                      isLight && (isActive || isDone)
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

        {selectedItems.length === 0 ? (
          <div
            className={`rounded-[26px] border p-8 text-center sm:p-12 ${cardSurfaceClass}`}
          >
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-accent text-brand-navy">
              <ShoppingBag className="h-7 w-7" />
            </div>
            <h2 className="font-heading text-lg font-black">
              Belum Ada Item Terpilih
            </h2>
            <p className={`mx-auto mt-1.5 max-w-sm text-xs ${mutedTextClass}`}>
              Pilih minimal satu produk di keranjang sebelum melanjutkan ke
              checkout.
            </p>
            <Link
              href="/keranjang"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-electric px-5 py-2.5 text-xs font-extrabold text-white transition hover:bg-brand-primary"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali ke Keranjang</span>
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmitOrder}
            className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12"
          >
            {/* Kolom Kiri: Pilih Alamat dari Profil + Daftar Item Ringkas */}
            <div className="space-y-4 lg:col-span-8">
              {/* 01 / PILIH ALAMAT PROFIL */}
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
                      01 / ALAMAT PENGIRIMAN
                    </span>
                    <h2 className="mt-1.5 text-lg font-black tracking-tight md:text-xl">
                      Pilih Alamat Tersimpan
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href="/profil"
                      className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition ${
                        isLight
                          ? "border-slate-200 bg-white text-brand-electric hover:border-brand-electric"
                          : "border-blue-300/25 bg-brand-navy/60 text-brand-accent hover:border-brand-accent"
                      }`}
                    >
                      <MapPin className="h-3 w-3" />
                      <span>Kelola di Profil</span>
                    </Link>

                    <div className={`inline-flex rounded-xl p-1 ${softPanelClass}`}>
                      <button
                        type="button"
                        onClick={() => setModePengiriman("delivery")}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition ${
                          modePengiriman === "delivery"
                            ? "bg-brand-electric text-white"
                            : mutedTextClass
                        }`}
                      >
                        <Truck className="h-3.5 w-3.5" />
                        <span>Kirim</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setModePengiriman("pickup")}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition ${
                          modePengiriman === "pickup"
                            ? "bg-brand-electric text-white"
                            : mutedTextClass
                        }`}
                      >
                        <Store className="h-3.5 w-3.5" />
                        <span>Ambil</span>
                      </button>
                    </div>
                  </div>
                </div>

                {modePengiriman === "delivery" ? (
                  <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {DAFTAR_ALAMAT_PROFIL.map((alamat) => {
                      const active = alamat.id === selectedAlamatId;
                      return (
                        <button
                          key={alamat.id}
                          type="button"
                          onClick={() => setSelectedAlamatId(alamat.id)}
                          className={`flex flex-col justify-between rounded-2xl border p-3.5 text-left transition ${
                            active
                              ? isLight
                                ? "border-brand-electric bg-blue-50/70"
                                : "border-brand-accent bg-brand-navy/75"
                              : isLight
                              ? "border-slate-200 bg-white hover:border-slate-300"
                              : "border-blue-300/15 bg-brand-navy/40 hover:border-blue-300/30"
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5">
                                <MapPin
                                  className={`h-3.5 w-3.5 shrink-0 ${
                                    isLight
                                      ? "text-brand-electric"
                                      : "text-brand-accent"
                                  }`}
                                />
                                <span className="text-xs font-black">
                                  {alamat.label}
                                </span>
                              </div>

                              <span
                                className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                                  active
                                    ? "border-brand-electric bg-brand-electric text-white"
                                    : isLight
                                    ? "border-slate-300 bg-white"
                                    : "border-blue-300/30 bg-brand-navy/60"
                                }`}
                              >
                                {active && <Check className="h-2.5 w-2.5" />}
                              </span>
                            </div>

                            <div
                              className={`mt-1.5 flex flex-wrap items-center gap-2 text-[11px] font-bold ${mutedTextClass}`}
                            >
                              <span className="inline-flex items-center gap-1">
                                <User className="h-3 w-3" />
                                {alamat.penerima}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Phone className="h-3 w-3" />
                                {alamat.noHp}
                              </span>
                            </div>

                            <p
                              className={`mt-1.5 text-[11px] leading-relaxed ${mutedTextClass}`}
                            >
                              {alamat.alamatLengkap}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div
                    className={`mt-4 flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
                      isLight
                        ? "border-brand-electric/25 bg-blue-50/70 text-brand-navy"
                        : "border-brand-accent/25 bg-brand-navy/60 text-blue-100"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Store
                        className={`h-4 w-4 shrink-0 ${
                          isLight ? "text-brand-electric" : "text-brand-accent"
                        }`}
                      />
                      <span className="font-semibold">
                        Ambil langsung di workshop setelah notifikasi siap cetak
                      </span>
                    </div>
                    <span className="shrink-0 rounded bg-brand-accent px-2 py-0.5 text-[10px] font-black text-brand-navy">
                      GRATIS
                    </span>
                  </div>
                )}

                <div className="mt-3.5">
                  <label
                    className={`mb-1 block text-[11px] font-bold ${mutedTextClass}`}
                  >
                    Catatan Pesanan (Opsional)
                  </label>
                  <input
                    type="text"
                    value={catatanPesanan}
                    onChange={(e) => setCatatanPesanan(e.target.value)}
                    placeholder="Contoh: hubungi sebelum kirim, pisahkan per paket"
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-xs focus:outline-none ${inputClass}`}
                  />
                </div>
              </section>

              {/* 02 / ITEM TERPILIH */}
              <section
                className={`overflow-hidden rounded-[26px] border p-5 md:p-7 ${cardSurfaceClass}`}
              >
                <div className="mb-4 flex items-center justify-between gap-2">
                  <div>
                    <span
                      className={`text-[9px] font-black uppercase tracking-[0.2em] ${
                        isLight ? "text-brand-accent-hover" : "text-brand-accent"
                      }`}
                    >
                      02 / ITEM PESANAN
                    </span>
                    <h2 className="mt-1 text-lg font-black tracking-tight">
                      Daftar Item Terpilih
                    </h2>
                  </div>
                  <span className="rounded-xl bg-brand-accent px-3 py-1 text-xs font-black text-brand-navy">
                    {selectedItems.length} Item
                  </span>
                </div>

                <div className="space-y-2.5">
                  {selectedItems.map((item) => {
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
                    const subtotal =
                      Number(item.harga_satuan_snapshot) * Number(item.jumlah) +
                      finTotal;

                    return (
                      <div
                        key={item.id}
                        className={`flex items-center justify-between gap-3 rounded-2xl border p-3 ${
                          isLight
                            ? "border-slate-200 bg-slate-50/80"
                            : "border-blue-300/15 bg-brand-navy/50"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand-electric text-white">
                            {item.gambar_url ? (
                              <Image
                                src={item.gambar_url}
                                alt={item.nama_produk_snapshot}
                                fill
                                sizes="48px"
                                className="object-cover"
                              />
                            ) : (
                              <FileText className="h-5 w-5 text-brand-accent" />
                            )}
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-bold ${
                                  isLight
                                    ? "bg-blue-100/80 text-brand-electric"
                                    : "bg-brand-electric text-brand-accent"
                                }`}
                              >
                                {item.id_sku}
                              </span>
                              <span
                                className={`text-[10px] font-bold ${mutedTextClass}`}
                              >
                                {Number(item.jumlah).toLocaleString("id-ID")}{" "}
                                {item.satuan ?? "pcs"}
                              </span>
                              {item.estimasi_pengerjaan_snapshot && (
                                <span
                                  className={`inline-flex items-center gap-0.5 text-[10px] font-semibold ${mutedTextClass}`}
                                >
                                  <Clock className="h-2.5 w-2.5" />
                                  {item.estimasi_pengerjaan_snapshot}
                                </span>
                              )}
                            </div>

                            <p className="truncate font-heading text-xs font-extrabold sm:text-sm">
                              {item.nama_produk_snapshot}
                            </p>

                            <div
                              className={`mt-0.5 flex flex-wrap items-center gap-2 text-[10px] ${mutedTextClass}`}
                            >
                              <span className="inline-flex items-center gap-1">
                                <Paperclip className="h-2.5 w-2.5" />
                                {getLampiranRingkas(item)}
                              </span>
                              {item.pesananItemFinishing &&
                                item.pesananItemFinishing.length > 0 && (
                                  <span>
                                    • {item.pesananItemFinishing.length} finishing
                                  </span>
                                )}
                            </div>
                          </div>
                        </div>

                        <div className="shrink-0 text-right">
                          <span
                            className={`font-heading text-xs font-extrabold sm:text-sm ${
                              isLight ? "text-brand-electric" : "text-brand-accent"
                            }`}
                          >
                            {formatIdr(subtotal)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>

            {/* Kolom Kanan: Ringkasan Pesanan (Alur Biru, Voucher & Total) */}
            <div className="lg:sticky lg:top-24 lg:col-span-4">
              <div className="rounded-[26px] border border-blue-300/30 bg-brand-electric p-5 text-white sm:p-6">
                <span className="inline-block rounded bg-brand-navy px-2.5 py-0.5 text-[11px] font-bold text-brand-accent">
                  Ringkasan Pesanan
                </span>
                <h2 className="mt-2.5 font-heading text-lg font-extrabold text-white">
                  Detail Pembayaran
                </h2>

                {/* Alur Ikon + Panah & Metode Bayar Bernuansa Biru */}
                <div className="mt-3.5 rounded-xl border border-blue-300/25 bg-brand-navy/65 p-2.5">
                  <div className="flex items-center justify-between gap-1 text-[10px] font-bold text-blue-200/80">
                    <span className="inline-flex items-center gap-1 text-blue-100">
                      <ShoppingBag className="h-3 w-3 shrink-0 text-blue-200" />
                      <span>Keranjang</span>
                    </span>
                    <ArrowRight className="h-3 w-3 shrink-0 text-blue-300/60" />
                    <span className="inline-flex items-center gap-1 font-extrabold text-white">
                      <FileText className="h-3 w-3 shrink-0 text-blue-200" />
                      <span>Checkout</span>
                    </span>
                    <ArrowRight className="h-3 w-3 shrink-0 text-blue-300/60" />
                    <span className="inline-flex items-center gap-1 text-blue-200/75">
                      <CreditCard className="h-3 w-3 shrink-0 text-blue-200/75" />
                      <span>Bayar</span>
                    </span>
                    <ArrowRight className="h-3 w-3 shrink-0 text-blue-300/60" />
                    <span className="inline-flex items-center gap-1 text-blue-200/75">
                      <ShieldCheck className="h-3 w-3 shrink-0 text-blue-200/75" />
                      <span>Cetak</span>
                    </span>
                  </div>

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
                              ? "border-blue-200 bg-brand-primary text-white"
                              : "border-blue-300/20 bg-brand-navy/70 text-blue-200/80 hover:border-blue-200/40"
                          }`}
                        >
                          <Icon className="h-3 w-3 shrink-0 text-blue-200" />
                          <span className="truncate">{label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <p className="mt-2 text-[10px] leading-snug text-blue-100/85">
                    {
                      opsiPembayaran.find((o) => o.id === metodePembayaran)
                        ?.ringkas
                    }
                  </p>
                </div>

                {/* Voucher di Dalam Ringkasan Pesanan */}
                <div className="mt-3.5 rounded-xl border border-blue-300/20 bg-brand-navy/45 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-brand-accent">
                      <Tag className="h-3 w-3" />
                      <span>Voucher Promo</span>
                    </span>
                    {voucherAktif && (
                      <button
                        type="button"
                        onClick={handleHapusVoucher}
                        className="text-[10px] font-bold text-blue-200 underline hover:text-white"
                      >
                        Hapus
                      </button>
                    )}
                  </div>

                  <div className="mt-2 flex gap-1.5">
                    <input
                      type="text"
                      value={kodeVoucherInput}
                      onChange={(e) =>
                        setKodeVoucherInput(e.target.value.toUpperCase())
                      }
                      placeholder="Kode voucher (HEMAT10)"
                      className="w-full rounded-lg border border-blue-300/25 bg-brand-navy/70 px-2.5 py-1.5 text-[11px] font-bold uppercase text-white placeholder:font-normal placeholder:normal-case placeholder:text-blue-200/50 focus:border-brand-accent focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleTerapkanVoucher()}
                      className="shrink-0 rounded-lg bg-brand-accent px-3 py-1.5 text-[11px] font-extrabold text-brand-navy transition hover:bg-brand-accent-hover"
                    >
                      Pakai
                    </button>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {Object.keys(VOUCHER_TERSEDIA).map((code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => handleTerapkanVoucher(code)}
                        className={`rounded-md border px-2 py-0.5 text-[9px] font-bold transition ${
                          voucherAktif === code
                            ? "border-brand-accent bg-brand-accent text-brand-navy"
                            : "border-blue-300/20 bg-brand-navy/60 text-blue-100/80 hover:border-blue-200/40"
                        }`}
                      >
                        {code}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Rincian Biaya */}
                <div className="mt-4 space-y-2 border-y border-blue-300/20 py-3.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-blue-100">Subtotal Item</span>
                    <span className="font-bold text-white">
                      {formatIdr(subtotalItem)}
                    </span>
                  </div>

                  {diskonVoucher > 0 && (
                    <div className="flex justify-between gap-2">
                      <span className="text-blue-100">
                        Voucher ({voucherAktif})
                      </span>
                      <span className="font-bold text-brand-accent">
                        -{formatIdr(diskonVoucher)}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between gap-2">
                    <span className="text-blue-100">Pengiriman</span>
                    <span className="font-bold text-white">
                      {modePengiriman === "pickup"
                        ? "Ambil di Toko (Gratis)"
                        : ongkosKirim === 0
                        ? "Gratis Ongkir"
                        : formatIdr(ongkosKirim)}
                    </span>
                  </div>

                  <div className="flex justify-between gap-2">
                    <span className="text-blue-100">Metode Bayar</span>
                    <span className="font-bold uppercase text-white">
                      {metodePembayaran}
                    </span>
                  </div>
                </div>

                <div className="mt-4">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-blue-200">
                    Total Tagihan
                  </span>
                  <span className="font-heading text-2xl font-extrabold text-brand-accent">
                    {formatIdr(totalTagihan)}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-accent px-4 py-3 text-xs font-extrabold uppercase tracking-wider text-brand-navy transition hover:bg-brand-accent-hover disabled:opacity-60 sm:text-sm"
                >
                  <span>
                    {isSubmitting
                      ? "Membuat Pesanan..."
                      : "Lanjut ke Pembayaran"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <p className="mt-3 text-center text-[10px] leading-relaxed text-blue-100/80">
                  Setelah pesanan dibuat, Anda akan diarahkan ke halaman pembayaran.
                </p>
              </div>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 text-xs font-bold">
          Memuat halaman checkout...
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}