"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import Image from "next/image";
import {
  ArrowLeft,
  Image as ImageIcon,
  ShoppingBag,
  ShoppingCart,
  Tag,
} from "lucide-react";
import { useStorefront } from "@/app/layout";
import {
  getDummyProdukDetailById,
  HargaBertingkatItem,
  OpsiFinishingItem,
  ProdukDetailItem,
  SkuDetailItem,
} from "@/types/produk";
import OrderConfigForm, {
  buildFieldsTambahan,
  getCleanMainVariantLabel,
  groupSkuFinishings,
} from "@/components/shared/OrderConfigForm";
import FormInput from "@/components/ui/FormInput";
import { DesignFileSelection } from "@/components/ui/FileUpload";

interface FixedBarGeometry {
  left: number;
  width: number;
  bottom: number;
  docked: boolean;
}

function formatIdr(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function getActiveFinishingPrice(finishingObj: OpsiFinishingItem, qtyPesan: number) {
  let activeHarga = Number(finishingObj.harga_tambahan) || 0;
  let activeTipe: "nominal" | "persen" = finishingObj.tipe || "nominal";

  if (finishingObj.harga_bertingkat && finishingObj.harga_bertingkat.length > 0) {
    const sortedTiers = [...finishingObj.harga_bertingkat].sort(
      (a, b) => Number(a.min) - Number(b.min)
    );
    let activeTier: HargaBertingkatItem | null = null;
    for (let i = 0; i < sortedTiers.length; i++) {
      if (qtyPesan >= Number(sortedTiers[i].min)) {
        activeTier = sortedTiers[i];
      }
    }
    if (activeTier && Number(activeTier.nilai) !== 0) {
      activeHarga = Number(activeTier.nilai);
      activeTipe = activeTier.tipe === "persen" ? "persen" : "nominal";
    }
  }

  return { harga: activeHarga, tipe: activeTipe };
}

function buildDefaultFinishingMap(
  sku: SkuDetailItem | null
): Record<string, OpsiFinishingItem | null> {
  if (!sku) return {};
  const groups = groupSkuFinishings(sku);
  const defaults: Record<string, OpsiFinishingItem | null> = {};

  Object.entries(groups).forEach(([kategori, options]) => {
    const zeroAddon = options.find((opt) => Number(opt.harga_tambahan) === 0);
    defaults[kategori] = zeroAddon ?? null;
  });

  return defaults;
}

function ProdukDetailContent({ produk }: { produk: ProdukDetailItem }) {
  const { theme, addToCart } = useStorefront();
  const isLight = theme === "light";

  const initialSku = produk.skus[0] ?? null;

  const [selectedUtama, setSelectedUtama] = useState<string>(() =>
    initialSku
      ? getCleanMainVariantLabel(produk, initialSku.nama_sku, initialSku.kombinasi_pilihan)
      : ""
  );

  const [selectedTambahanByVarian, setSelectedTambahanByVarian] = useState<
    Record<string, string>
  >(() => {
    const map: Record<string, string> = {};
    if (!initialSku) return map;
    const choiceSet = new Set((initialSku.kombinasi_pilihan ?? []).map((id) => String(id)));
    produk.varians
      .filter((v) => v.jenis_varian === "tambahan")
      .forEach((v) => {
        const matched = v.pilihan_varian.find((pv) => choiceSet.has(String(pv.id_pilihan)));
        if (matched) {
          map[v.id_varian] = String(matched.id_pilihan);
        }
      });
    return map;
  });

  const fieldsTambahan = useMemo(
    () => buildFieldsTambahan(produk, selectedUtama),
    [produk, selectedUtama]
  );

  const resolvedTambahanByVarian = useMemo(() => {
    const next: Record<string, string> = {};
    fieldsTambahan.forEach((field) => {
      const currentVal = selectedTambahanByVarian[field.name];
      const isValid = field.options.some((opt) => opt.value === currentVal);
      if (isValid) {
        next[field.name] = currentVal;
      } else if (field.options.length > 0) {
        next[field.name] = field.options[0].value;
      }
    });
    return next;
  }, [fieldsTambahan, selectedTambahanByVarian]);

  const activeSku: SkuDetailItem | null = useMemo(() => {
    if (!produk.skus || produk.skus.length === 0) return null;

    const activeVarianIds = fieldsTambahan.map((f) => f.name);
    const selectedTambahanIds = activeVarianIds
      .map((idVar) => resolvedTambahanByVarian[idVar])
      .filter(Boolean);

    for (const s of produk.skus) {
      const labelBersih = getCleanMainVariantLabel(produk, s.nama_sku, s.kombinasi_pilihan);
      const isUtamaMatch = !selectedUtama || labelBersih === selectedUtama;

      const skuChoiceSet = new Set((s.kombinasi_pilihan ?? []).map((id) => String(id)));
      const isTambahanMatch =
        activeVarianIds.length === 0 ||
        selectedTambahanIds.length === 0 ||
        selectedTambahanIds.every((idPil) => skuChoiceSet.has(String(idPil)));

      if (isUtamaMatch && isTambahanMatch) {
        return s;
      }
    }

    const fallbackByUtama = produk.skus.find(
      (s) => getCleanMainVariantLabel(produk, s.nama_sku, s.kombinasi_pilihan) === selectedUtama
    );
    return fallbackByUtama ?? produk.skus[0];
  }, [produk, selectedUtama, fieldsTambahan, resolvedTambahanByVarian]);

  const [finishingOverridesBySku, setFinishingOverridesBySku] = useState<
    Record<string, Record<string, OpsiFinishingItem | null>>
  >({});

  const groupedFinishings = useMemo(
    () => groupSkuFinishings(activeSku ?? undefined),
    [activeSku]
  );

  const selectedFinishingByCategory = useMemo(() => {
    const defaults = buildDefaultFinishingMap(activeSku);
    if (!activeSku) return defaults;
    const overrides = finishingOverridesBySku[activeSku.id_sku];
    if (!overrides) return defaults;
    return { ...defaults, ...overrides };
  }, [activeSku, finishingOverridesBySku]);

  const minimumQty = useMemo(() => {
    let min = activeSku?.minimum_pesan || 1;
    Object.values(selectedFinishingByCategory).forEach((fin) => {
      if (fin && Number(fin.minimum_pesan) > min) {
        min = Number(fin.minimum_pesan);
      }
    });
    return min;
  }, [activeSku?.minimum_pesan, selectedFinishingByCategory]);

  const kelipatanQty = useMemo(() => {
    return Number(activeSku?.kelipatan_pesan) || 1;
  }, [activeSku?.kelipatan_pesan]);

  const [qtyText, setQtyText] = useState<string>(() => String(initialSku?.minimum_pesan || 1));
  const [catatanCetak, setCatatanCetak] = useState<string>("");
  const [designFile, setDesignFile] = useState<DesignFileSelection>({
    method: "upload",
    fileName: "",
  });

  // Mengukur posisi & lebar tepat card rincian (summaryCardRef) agar saat fixed
  // ukuran dan letak horizontalnya tetap sama persis dengan card rincian.
  const summaryCardRef = useRef<HTMLDivElement | null>(null);
  const summaryBarSlotRef = useRef<HTMLDivElement | null>(null);
  const [barGeo, setBarGeo] = useState<FixedBarGeometry>({
    left: 0,
    width: 0,
    bottom: 20,
    docked: true,
  });

  useEffect(() => {
    if (typeof window === "undefined") return;

    const bottomSpace = 20;

    const updateGeometry = () => {
      if (window.innerWidth >= 1010) {
        setBarGeo((prev) => ({ ...prev, docked: true }));
        return;
      }

      const cardEl = summaryCardRef.current;
      const slotEl = summaryBarSlotRef.current;
      if (!cardEl || !slotEl) return;

      const cardRect = cardEl.getBoundingClientRect();
      const slotRect = slotEl.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const barHeight = slotRect.height || 76;

      const fixedTopThreshold = viewportHeight - bottomSpace - barHeight;
      const isDocked = slotRect.top <= fixedTopThreshold;

      setBarGeo({
        left: cardRect.left,
        width: cardRect.width,
        bottom: bottomSpace,
        docked: isDocked,
      });
    };

    updateGeometry();
    window.addEventListener("scroll", updateGeometry, { passive: true });
    window.addEventListener("resize", updateGeometry);

    return () => {
      window.removeEventListener("scroll", updateGeometry);
      window.removeEventListener("resize", updateGeometry);
    };
  }, []);

  const currentQty = useMemo(() => {
    const parsed = parseInt(qtyText || "0", 10);
    return isNaN(parsed) || parsed < 1 ? minimumQty : parsed;
  }, [qtyText, minimumQty]);

  const effectiveQty = Math.max(minimumQty, currentQty);
  const displayedQtyText = useMemo(() => {
    const parsed = parseInt(qtyText || "0", 10);
    if (isNaN(parsed) || parsed < minimumQty) {
      return String(minimumQty);
    }
    return qtyText;
  }, [qtyText, minimumQty]);

  const effectiveUnitPrice = useMemo(() => {
    if (!activeSku) return 0;
    let unit = Number(activeSku.harga_dasar) || 0;
    const tier = activeSku.harga_bertingkat.find(
      (t) => effectiveQty >= Number(t.min) && effectiveQty <= Number(t.max) && t.tipe === "nominal"
    );
    if (tier) {
      unit = Number(tier.nilai);
    }
    return unit;
  }, [activeSku, effectiveQty]);

  const finishingTotal = useMemo(() => {
    let total = 0;
    Object.values(selectedFinishingByCategory).forEach((fin) => {
      if (!fin) return;
      const { harga, tipe } = getActiveFinishingPrice(fin, effectiveQty);
      let biaya = tipe === "persen" ? effectiveUnitPrice * (harga / 100) : harga;
      if (fin.kali_jumlah_pesan) {
        biaya = biaya * effectiveQty;
      }
      total += biaya;
    });
    return total;
  }, [selectedFinishingByCategory, effectiveUnitPrice, effectiveQty]);

  const estimatedTotal = effectiveUnitPrice * effectiveQty + finishingTotal;

  const handleSelectUtama = (nextUtama: string) => {
    setSelectedUtama(nextUtama);
  };

  const handleSelectTambahan = (idVarian: string, idPilihan: string) => {
    setSelectedTambahanByVarian((prev) => ({
      ...prev,
      [idVarian]: idPilihan,
    }));
  };

  const handleSelectFinishing = (kategori: string, val: string) => {
    if (!activeSku) return;
    const found =
      activeSku.opsi_finishing.find((f) => String(f.id_sku_finishing) === String(val)) ?? null;
    setFinishingOverridesBySku((prev) => ({
      ...prev,
      [activeSku.id_sku]: {
        ...(prev[activeSku.id_sku] ?? buildDefaultFinishingMap(activeSku)),
        [kategori]: found,
      },
    }));
  };

  const handleBlurQty = () => {
    let parsed = parseInt((displayedQtyText || "").replace(/\D/g, ""), 10);
    if (isNaN(parsed) || parsed < minimumQty) {
      parsed = minimumQty;
    }
    if (kelipatanQty > 1 && parsed % kelipatanQty !== 0) {
      parsed = Math.ceil(parsed / kelipatanQty) * kelipatanQty;
    }
    setQtyText(String(parsed));
  };

  const stepQty = (delta: number) => {
    const base = parseInt(displayedQtyText || String(minimumQty), 10) || minimumQty;
    const step = kelipatanQty > 0 ? kelipatanQty : 1;
    const next = Math.max(minimumQty, base + delta * step);
    setQtyText(String(next));
  };

  const additionalSummaryText = useMemo(() => {
    const labels: string[] = [];
    fieldsTambahan.forEach((field) => {
      const chosenId = resolvedTambahanByVarian[field.name];
      const found = field.options.find((opt) => opt.value === chosenId);
      if (found) {
        labels.push(found.label);
      }
    });
    return labels.length > 0 ? labels.join(", ") : "-";
  }, [fieldsTambahan, resolvedTambahanByVarian]);

  const finishingSummaryText = useMemo(() => {
    const activeList = Object.values(selectedFinishingByCategory).filter(
      (f): f is OpsiFinishingItem => f !== null
    );
    if (activeList.length === 0) return "-";
    return activeList
      .map((f) => f.nama_pilihan ?? f.kategori_finishing)
      .filter(Boolean)
      .join(", ");
  }, [selectedFinishingByCategory]);

  const getDesignSummaryText = () => {
    if (designFile.method === "upload" && designFile.fileName) {
      return `Upload: ${designFile.fileName}`;
    }
    if (designFile.method === "link" && designFile.linkUrl?.trim()) {
      return `Link: ${designFile.linkUrl.trim()}`;
    }
    if (designFile.method === "email") {
      return designFile.emailNote?.trim()
        ? `Email (${designFile.emailNote.trim()})`
        : "Kirim via Email";
    }
    return "Belum dilampirkan";
  };

  const handleAddOrder = () => {
    if (!activeSku) return;
    const label = `${produk.nama_produk} - ${activeSku.nama_sku} (${effectiveQty} ${activeSku.satuan})`;
    addToCart(label, estimatedTotal);
  };

  const surfaceClass = isLight
    ? "border-slate-200 bg-white text-slate-900"
    : "border-blue-400/20 bg-brand-primary/45 text-white";

  const mutedTextClass = isLight ? "text-slate-600" : "text-blue-100/80";

  const renderMobileOrderBar = () => {
    if (!activeSku) return null;

    return (
      <div className="lg:hidden">
        <div className="flex items-center justify-between gap-2">
          <div className="flex shrink-0 items-center rounded-xl border border-blue-300/30 bg-brand-navy/65">
            <button
              type="button"
              onClick={() => stepQty(-1)}
              aria-label="Kurangi jumlah"
              className="px-2.5 py-2 text-sm font-extrabold text-white transition hover:text-brand-accent"
            >
              -
            </button>
            <input
              type="number"
              aria-label="Jumlah Pesanan"
              value={displayedQtyText}
              min={minimumQty}
              step={kelipatanQty}
              onChange={(e) => setQtyText(e.target.value)}
              onBlur={handleBlurQty}
              className="w-14 bg-transparent text-center font-heading text-xs font-extrabold text-white focus:outline-none"
            />
            <button
              type="button"
              onClick={() => stepQty(1)}
              aria-label="Tambah jumlah"
              className="px-2.5 py-2 text-sm font-extrabold text-white transition hover:text-brand-accent"
            >
              +
            </button>
          </div>

          <div className="min-w-0 flex-1">
            <span className="block text-[9px] font-bold uppercase tracking-wider text-blue-200">
              Total Estimasi
            </span>
            <span className="block truncate font-heading text-sm font-extrabold text-brand-accent">
              {formatIdr(estimatedTotal)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleAddOrder}
            aria-label="Tambah ke Keranjang"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-accent text-brand-navy transition hover:bg-brand-accent-hover"
          >
            <ShoppingCart className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-2 text-[11px] font-semibold text-brand-accent">
          {kelipatanQty > 1
            ? `* Minimum order ${minimumQty} ${activeSku.satuan} dan harus kelipatan ${kelipatanQty} ${activeSku.satuan}`
            : `* Konfigurasi pesanan ini mewajibkan minimum ${minimumQty} ${activeSku.satuan}`}
        </p>
      </div>
    );
  };

  return (
    <section
      className={`py-8 pb-28 transition-colors md:py-12 lg:pb-12 ${
        isLight ? "bg-white text-slate-900" : "bg-brand-navy text-white"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/#katalog"
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-bold transition ${
              isLight
                ? "border-slate-200 bg-slate-50 text-slate-700 hover:border-brand-electric hover:text-brand-electric"
                : "border-blue-400/25 bg-brand-primary/50 text-blue-100 hover:border-brand-accent"
            }`}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali ke Katalog</span>
          </Link>

          <div className="flex items-center gap-2 text-xs">
            <span
              className={`rounded-md px-2.5 py-1 font-bold ${
                isLight
                  ? "border border-blue-200 bg-blue-50 text-brand-electric"
                  : "bg-brand-electric text-brand-accent"
              }`}
            >
              {produk.kategori?.nama_kategori ?? "Produk Cetak"}
            </span>
            <span className={`font-mono text-[11px] ${mutedTextClass}`}>{produk.id_produk}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <div className={`rounded-2xl border p-5 sm:p-6 ${surfaceClass}`}>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
                <div className="md:col-span-5">
                  <div className="relative flex aspect-4/3 w-full items-center justify-center overflow-hidden rounded-xl border border-blue-300/30 bg-brand-electric text-white">
                    {produk.gambar_urls[0] ? (
                      <Image
                        src={produk.gambar_urls[0]}
                        alt={produk.nama_produk}
                        fill
                        sizes="(max-width: 768px) 100vw, 320px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-1.5 text-blue-100">
                        <ImageIcon className="h-8 w-8 text-brand-accent" />
                        <span className="text-xs font-semibold">Gambar Produk</span>
                        <span className="text-[10px] text-blue-200/80">
                          {activeSku?.id_sku ?? produk.id_produk}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col justify-between space-y-4 md:col-span-7">
                  <div>
                    <h1 className="font-heading text-2xl font-extrabold sm:text-3xl">
                      {produk.nama_produk}
                    </h1>
                    <p className={`mt-2 text-xs leading-relaxed sm:text-sm ${mutedTextClass}`}>
                      {produk.deskripsi_singkat}
                    </p>
                  </div>

                  {activeSku && (
                    <div
                      className={`grid grid-cols-2 gap-2.5 rounded-xl border p-3.5 text-xs sm:grid-cols-3 ${
                        isLight
                          ? "border-slate-200 bg-slate-50/80"
                          : "border-blue-300/20 bg-brand-navy/50"
                      }`}
                    >
                      <div>
                        <span className={`block text-[10px] font-bold uppercase ${mutedTextClass}`}>
                          Satuan
                        </span>
                        <span className="mt-0.5 block font-bold capitalize">
                          {activeSku.satuan}
                        </span>
                      </div>
                      <div>
                        <span className={`block text-[10px] font-bold uppercase ${mutedTextClass}`}>
                          Min. Order
                        </span>
                        <span className="mt-0.5 block font-bold">
                          {minimumQty} {activeSku.satuan}
                        </span>
                      </div>
                      <div>
                        <span className={`block text-[10px] font-bold uppercase ${mutedTextClass}`}>
                          Kelipatan
                        </span>
                        <span className="mt-0.5 block font-bold">
                          {kelipatanQty} {activeSku.satuan}
                        </span>
                      </div>
                      <div className="col-span-2 sm:col-span-3">
                        <span className={`block text-[10px] font-bold uppercase ${mutedTextClass}`}>
                          Detail Bahan &amp; Cetak
                        </span>
                        <span className="mt-0.5 block text-xs">{activeSku.deskripsi}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {activeSku && (
                <div
                  className={`mt-6 border-t pt-5 ${
                    isLight ? "border-slate-200" : "border-blue-300/15"
                  }`}
                >
                  <div className="mb-3 flex items-center gap-2">
                    <Tag
                      className={`h-4 w-4 ${
                        isLight ? "text-brand-electric" : "text-brand-accent"
                      }`}
                    />
                    <h2 className="font-heading text-xs font-extrabold uppercase tracking-wider">
                      Daftar Harga Satuan ({activeSku.id_sku})
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <div
                      className={`rounded-lg border p-3 text-xs ${
                        effectiveQty < (activeSku.harga_bertingkat[0]?.min ?? Infinity)
                          ? "border-brand-electric bg-blue-500/10"
                          : isLight
                          ? "border-slate-200 bg-slate-50/50"
                          : "border-blue-300/20 bg-brand-navy/40"
                      }`}
                    >
                      <p className={`text-[11px] font-semibold ${mutedTextClass}`}>
                        Mulai {activeSku.minimum_pesan} {activeSku.satuan}
                      </p>
                      <p
                        className={`mt-1 font-heading text-sm font-extrabold ${
                          isLight ? "text-brand-electric" : "text-brand-accent"
                        }`}
                      >
                        {formatIdr(activeSku.harga_dasar)}
                        <span className={`text-[11px] font-normal ${mutedTextClass}`}>
                          /{activeSku.satuan}
                        </span>
                      </p>
                    </div>

                    {activeSku.harga_bertingkat.map((tier, idx) => {
                      const isCurrentTier =
                        effectiveQty >= tier.min && effectiveQty <= tier.max;
                      return (
                        <div
                          key={`${tier.min}-${tier.max}-${idx}`}
                          className={`rounded-lg border p-3 text-xs ${
                            isCurrentTier
                              ? "border-brand-electric bg-blue-500/10"
                              : isLight
                              ? "border-slate-200 bg-slate-50/50"
                              : "border-blue-300/20 bg-brand-navy/40"
                          }`}
                        >
                          <p className={`text-[11px] font-semibold ${mutedTextClass}`}>
                            {tier.min.toLocaleString("id-ID")} –{" "}
                            {tier.max >= 99999 ? "Lebih" : tier.max.toLocaleString("id-ID")}{" "}
                            {activeSku.satuan}
                          </p>
                          <p
                            className={`mt-1 font-heading text-sm font-extrabold ${
                              isLight ? "text-brand-electric" : "text-brand-accent"
                            }`}
                          >
                            {formatIdr(tier.nilai)}
                            <span className={`text-[11px] font-normal ${mutedTextClass}`}>
                              /{activeSku.satuan}
                            </span>
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <OrderConfigForm
              produk={produk}
              activeSku={activeSku}
              selectedUtama={selectedUtama}
              onSelectUtama={handleSelectUtama}
              fieldsTambahan={fieldsTambahan}
              selectedTambahanByVarian={resolvedTambahanByVarian}
              onSelectTambahan={handleSelectTambahan}
              groupedFinishings={groupedFinishings}
              selectedFinishingByCategory={selectedFinishingByCategory}
              onSelectFinishing={handleSelectFinishing}
              catatanCetak={catatanCetak}
              onChangeCatatan={setCatatanCetak}
              designFile={designFile}
              onChangeDesignFile={setDesignFile}
              formatPrice={formatIdr}
            />
          </div>

          {/* CARD RINCIAN / RINGKASAN PESANAN */}
          <div ref={summaryCardRef} className="lg:sticky lg:top-24 lg:col-span-4">
            <div className="rounded-2xl border border-blue-300/30 bg-brand-electric p-4 text-white sm:p-6">
              <span className="inline-block rounded bg-brand-navy px-2.5 py-0.5 text-[11px] font-bold text-brand-accent">
                Ringkasan Pesanan
              </span>
              <h2 className="mt-2.5 font-heading text-lg font-extrabold text-white">
                {produk.nama_produk}
              </h2>

              {activeSku && (
                <div className="mt-4 space-y-2.5 border-y border-blue-300/20 py-4 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-blue-100">SKU</span>
                    <span className="text-right font-bold text-white">{activeSku.id_sku}</span>
                  </div>
                  {additionalSummaryText !== "-" && (
                    <div className="flex justify-between gap-2">
                      <span className="text-blue-100">Spek Tambahan</span>
                      <span className="text-right font-bold text-white">
                        {additionalSummaryText}
                      </span>
                    </div>
                  )}
                  {finishingSummaryText !== "-" && (
                    <div className="flex justify-between gap-2">
                      <span className="text-blue-100">Finishing</span>
                      <span className="text-right font-bold text-white">
                        {finishingSummaryText}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between gap-2">
                    <span className="text-blue-100">Harga Satuan</span>
                    <span className="font-bold text-brand-accent">
                      {formatIdr(effectiveUnitPrice)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-blue-100">Jumlah</span>
                    <span className="font-bold text-white">
                      {effectiveQty.toLocaleString("id-ID")} {activeSku.satuan}
                    </span>
                  </div>
                  {finishingTotal > 0 && (
                    <div className="flex justify-between gap-2">
                      <span className="text-blue-100">Biaya Finishing</span>
                      <span className="font-bold text-white">{formatIdr(finishingTotal)}</span>
                    </div>
                  )}
                  <div className="flex justify-between gap-2">
                    <span className="text-blue-100">File Desain</span>
                    <span className="max-w-44 truncate text-right font-semibold text-blue-50">
                      {getDesignSummaryText()}
                    </span>
                  </div>
                </div>
              )}

              {/* WADAH SLOT MOBILE DI DALAM CARD RINCIAN */}
              <div ref={summaryBarSlotRef} className="mt-4 min-h-18 lg:hidden">
                {barGeo.docked && renderMobileOrderBar()}
              </div>

              {/* DESKTOP LAYOUT (lg+) */}
              <div className="hidden lg:block">
                {activeSku && (
                  <div className="mt-4 border-b border-blue-300/20 pb-4">
                    <label className="mb-1.5 block text-[11px] font-extrabold uppercase tracking-wider text-blue-100">
                      Jumlah Pesanan (QTY)
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => stepQty(-1)}
                        className="rounded-xl border border-blue-300/30 bg-brand-navy/65 px-3.5 py-2.5 text-sm font-extrabold text-white transition hover:border-brand-accent hover:text-brand-accent"
                      >
                        -
                      </button>
                      <div className="flex-1 text-slate-900">
                        <FormInput
                          type="number"
                          aria-label="Jumlah Pesanan"
                          value={displayedQtyText}
                          min={minimumQty}
                          step={kelipatanQty}
                          onChange={(e) => setQtyText(e.target.value)}
                          onBlur={handleBlurQty}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => stepQty(1)}
                        className="rounded-xl border border-blue-300/30 bg-brand-navy/65 px-3.5 py-2.5 text-sm font-extrabold text-white transition hover:border-brand-accent hover:text-brand-accent"
                      >
                        +
                      </button>
                    </div>
                    <p className="mt-1.5 text-[11px] font-semibold text-brand-accent">
                      {kelipatanQty > 1
                        ? `* Minimum order ${minimumQty} ${activeSku.satuan} dan harus kelipatan ${kelipatanQty} ${activeSku.satuan}`
                        : `* Konfigurasi pesanan ini mewajibkan minimum ${minimumQty} ${activeSku.satuan}`}
                    </p>
                  </div>
                )}

                <div className="mt-4">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-blue-200">
                    Estimasi Total
                  </span>
                  <span className="font-heading text-2xl font-extrabold text-brand-accent">
                    {formatIdr(estimatedTotal)}
                  </span>
                </div>

                <div className="mt-5 space-y-2.5">
                  <button
                    type="button"
                    onClick={handleAddOrder}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand-accent px-4 py-3 text-sm font-extrabold text-brand-navy transition hover:bg-brand-accent-hover"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>Tambah ke Keranjang</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE FIXED DI BAWAH: ukuran & letak horizontal sama persis dengan card rincian */}
      {activeSku && !barGeo.docked && barGeo.width > 0 && (
        <div
          style={{
            left: `${barGeo.left}px`,
            width: `${barGeo.width}px`,
            bottom: `${barGeo.bottom}px`,
          }}
          className="fixed z-30 rounded-2xl border border-blue-300/30 bg-brand-electric p-4 text-white shadow-lg transition-[bottom] duration-150 ease-out lg:hidden"
        >
          {renderMobileOrderBar()}
        </div>
      )}
    </section>
  );
}

function ProdukDetailByParams() {
  const params = useParams<{ id: string }>();
  const rawId = typeof params?.id === "string" ? params.id : "";
  const produk = useMemo(() => getDummyProdukDetailById(rawId), [rawId]);

  return <ProdukDetailContent key={produk.id_produk} produk={produk} />;
}

export default function ProdukDetailPage() {
  return (
    <React.Suspense
      fallback={<div className="min-h-screen p-8 text-center">Memuat detail produk...</div>}
    >
      <ProdukDetailByParams />
    </React.Suspense>
  );
}