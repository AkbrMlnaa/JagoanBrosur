"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
  ArrowUpDown,
  ChevronDown,
  Filter,
  Image as ImageIcon,
  Layers,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { useStorefront } from "@/app/layout";
import {
  DUMMY_PRODUK_DETAIL_LIST,
  ProdukDetailItem,
  SkuDetailItem,
} from "@/types/produk";
import { getCleanMainVariantLabel } from "@/components/shared/OrderConfigForm";

export interface KatalogSkuEntry {
  key: string;
  produk: ProdukDetailItem;
  sku: SkuDetailItem;
  spesifikasiDasar: string;
  spesifikasiTambahanLabels: string[];
  hargaMulai: number;
  sortOrder: number;
}

type SortMode = "terkait" | "terbaru" | "harga_asc" | "harga_desc";

function formatIdr(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function buildAllSkuEntries(): KatalogSkuEntry[] {
  const entries: KatalogSkuEntry[] = [];
  let counter = 0;

  DUMMY_PRODUK_DETAIL_LIST.filter((p) => p.is_active).forEach((produk) => {
    const varianTambahan = produk.varians.filter((v) => v.jenis_varian === "tambahan");
    const choiceMap = new Map<string, string>();
    varianTambahan.forEach((v) => {
      v.pilihan_varian.forEach((pv) => {
        choiceMap.set(String(pv.id_pilihan), pv.nama_pilihan);
      });
    });

    produk.skus.forEach((sku) => {
      counter += 1;
      const spesifikasiDasar = getCleanMainVariantLabel(
        produk,
        sku.nama_sku,
        sku.kombinasi_pilihan
      );

      const tambahanLabels = (sku.kombinasi_pilihan ?? [])
        .map((id) => choiceMap.get(String(id)))
        .filter((lbl): lbl is string => Boolean(lbl));

      const tierPrices = (sku.harga_bertingkat ?? [])
        .filter((t) => t.tipe === "nominal" && Number(t.nilai) > 0)
        .map((t) => Number(t.nilai));

      const hargaMulai =
        tierPrices.length > 0
          ? Math.min(Number(sku.harga_dasar) || 0, ...tierPrices)
          : Number(sku.harga_dasar) || 0;

      entries.push({
        key: `${produk.id_produk}-${sku.id_sku}`,
        produk,
        sku,
        spesifikasiDasar,
        spesifikasiTambahanLabels: tambahanLabels,
        hargaMulai,
        sortOrder: counter,
      });
    });
  });

  return entries;
}

export default function KatalogSkuClient() {
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get("q") ?? "";
  const urlCategory = searchParams.get("kategori") ?? "all";
  const urlProduct = searchParams.get("produk") ?? "all";

  const { theme, searchQuery, setSearchQuery } = useStorefront();
  const isLight = theme === "light";

  const [localSearch, setLocalSearch] = useState<string>(urlQuery || searchQuery || "");
  const [selectedCategory, setSelectedCategory] = useState<string>(urlCategory || "all");
  const [selectedProductId, setSelectedProductId] = useState<string>(urlProduct || "all");
  const [sortMode, setSortMode] = useState<SortMode>("terkait");
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>(() => {
    if (urlCategory && urlCategory !== "all") {
      return { [urlCategory]: true };
    }
    return {};
  });

  const allEntries = useMemo(() => buildAllSkuEntries(), []);

  const categoryTree = useMemo(() => {
    const catMap = new Map<
      string,
      {
        id: string;
        label: string;
        count: number;
        products: Map<string, { id: string; name: string; count: number }>;
      }
    >();

    allEntries.forEach((entry) => {
      const catId = entry.produk.kategori?.id_kategori ?? "umum";
      const catLabel = entry.produk.kategori?.nama_kategori ?? "Umum";
      const prodId = entry.produk.id_produk;
      const prodName = entry.produk.nama_produk;

      let catNode = catMap.get(catId);
      if (!catNode) {
        catNode = {
          id: catId,
          label: catLabel,
          count: 0,
          products: new Map(),
        };
        catMap.set(catId, catNode);
      }
      catNode.count += 1;

      const prevProd = catNode.products.get(prodId);
      if (prevProd) {
        prevProd.count += 1;
      } else {
        catNode.products.set(prodId, { id: prodId, name: prodName, count: 1 });
      }
    });

    return Array.from(catMap.values()).map((c) => ({
      id: c.id,
      label: c.label,
      count: c.count,
      products: Array.from(c.products.values()),
    }));
  }, [allEntries]);

  const activeKeyword = (localSearch || searchQuery || "").trim().toLowerCase();

  const filteredEntries = useMemo(() => {
    const list = allEntries.filter((entry) => {
      const catId = entry.produk.kategori?.id_kategori ?? "umum";
      const matchCategory = selectedCategory === "all" || catId === selectedCategory;
      if (!matchCategory) return false;

      const matchProduct =
        selectedProductId === "all" || entry.produk.id_produk === selectedProductId;
      if (!matchProduct) return false;

      if (!activeKeyword) return true;

      const haystack = [
        entry.spesifikasiDasar,
        entry.produk.nama_produk,
        entry.produk.kategori?.nama_kategori ?? "",
        entry.sku.id_sku,
        entry.sku.nama_sku,
        entry.sku.deskripsi,
        ...entry.spesifikasiTambahanLabels,
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(activeKeyword);
    });

    if (sortMode === "harga_asc") {
      return [...list].sort((a, b) => a.hargaMulai - b.hargaMulai);
    }
    if (sortMode === "harga_desc") {
      return [...list].sort((a, b) => b.hargaMulai - a.hargaMulai);
    }
    if (sortMode === "terbaru") {
      return [...list].sort((a, b) => {
        const timeA = a.produk.updated_at ? Date.parse(a.produk.updated_at) : 0;
        const timeB = b.produk.updated_at ? Date.parse(b.produk.updated_at) : 0;
        return timeB - timeA || a.sortOrder - b.sortOrder;
      });
    }

    return list;
  }, [allEntries, selectedCategory, selectedProductId, activeKeyword, sortMode]);

  const handleSearchInput = (val: string) => {
    setLocalSearch(val);
    setSearchQuery(val);
  };

  const handleResetFilters = () => {
    setLocalSearch("");
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedProductId("all");
    setSortMode("terkait");
  };

  const handleSelectCategoryRow = (catId: string) => {
    setSelectedCategory(catId);
    setSelectedProductId("all");
    setExpandedCategories((prev) => ({
      ...prev,
      [catId]: !prev[catId],
    }));
  };

  const handleSelectProductInCategory = (catId: string, prodId: string) => {
    setSelectedCategory(catId);
    setSelectedProductId((prev) => (prev === prodId ? "all" : prodId));
    setExpandedCategories((prev) => ({
      ...prev,
      [catId]: true,
    }));
  };

  const panelClass = isLight
    ? "border-slate-200 bg-white text-slate-900"
    : "border-blue-400/20 bg-brand-primary/45 text-white";

  const mutedClass = isLight ? "text-slate-600" : "text-blue-100/80";

  return (
    <section
      className={`py-8 transition-colors md:py-12 ${
        isLight ? "bg-white text-slate-900" : "bg-brand-navy text-white"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header Katalog */}
        <div
          className={`mb-7 rounded-2xl border p-6 sm:p-7 ${
            isLight
              ? "border-slate-200 bg-white"
              : "border-blue-400/20 bg-linear-to-r from-brand-primary/80 via-brand-electric/45 to-brand-primary/70"
          }`}
        >
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-brand-electric px-3.5 py-1 text-xs font-bold text-white shadow-xs">
                <Layers className="h-3.5 w-3.5 text-brand-accent" />
                <span>Katalog Spesifikasi &amp; SKU</span>
              </div>
              <h1 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">
                {activeKeyword ? (
                  <>
                    Hasil Pencarian:{" "}
                    <span className={isLight ? "text-brand-electric" : "text-brand-accent"}>
                      &ldquo;{localSearch || searchQuery}&rdquo;
                    </span>
                  </>
                ) : (
                  "Pilih Spesifikasi Dasar Cetak"
                )}
              </h1>
              <p className={`mt-1.5 max-w-2xl text-xs sm:text-sm ${mutedClass}`}>
                Menampilkan detail per SKU / Pilihan Spesifikasi Dasar agar kamu bisa langsung
                membandingkan bahan, ukuran, sisi/lembar, dan harga sebelum mengatur finishing.
              </p>
            </div>

            <div
              className={`rounded-xl border px-4 py-2.5 text-xs font-bold ${
                isLight
                  ? "border-slate-200 bg-slate-50 text-slate-700"
                  : "border-blue-300/20 bg-brand-navy/60 text-blue-100"
              }`}
            >
              Menampilkan{" "}
              <span className={isLight ? "text-brand-electric" : "text-brand-accent"}>
                {filteredEntries.length}
              </span>{" "}
              dari {allEntries.length} spesifikasi SKU
            </div>
          </div>
        </div>

        {/* Layout Utama: Sidebar Filter + Konten Katalog */}
        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
          {/* Sidebar Filter */}
          <aside className="space-y-5 lg:sticky lg:top-24 lg:col-span-3">
            <div className={`rounded-2xl border p-5 ${panelClass}`}>
              <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3 dark:border-blue-300/15">
                <div className="flex items-center gap-2">
                  <Filter
                    className={`h-4 w-4 ${
                      isLight ? "text-brand-electric" : "text-brand-accent"
                    }`}
                  />
                  <h2 className="font-heading text-sm font-extrabold uppercase tracking-wider">
                    Filter Produk
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className={`inline-flex items-center gap-1 text-xs font-bold transition ${
                    isLight
                      ? "text-slate-500 hover:text-brand-electric"
                      : "text-blue-200 hover:text-brand-accent"
                  }`}
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset</span>
                </button>
              </div>

              <div className="space-y-1.5">
                <p
                  className={`mb-2 text-[11px] font-extrabold uppercase tracking-wider ${mutedClass}`}
                >
                  Berdasarkan Kategori &amp; Produk
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("all");
                    setSelectedProductId("all");
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-bold transition ${
                    selectedCategory === "all" && selectedProductId === "all"
                      ? "bg-brand-electric text-white"
                      : isLight
                      ? "text-slate-700 hover:bg-slate-100"
                      : "text-blue-100 hover:bg-brand-navy/60"
                  }`}
                >
                  <span>Semua Produk</span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] ${
                      selectedCategory === "all" && selectedProductId === "all"
                        ? "bg-brand-accent text-brand-navy"
                        : isLight
                        ? "bg-slate-200/80 text-slate-700"
                        : "bg-brand-navy/80 text-blue-200"
                    }`}
                  >
                    {allEntries.length}
                  </span>
                </button>

                {categoryTree.map((cat) => {
                  const isCatSelected =
                    selectedCategory === cat.id && selectedProductId === "all";
                  const isOpen = Boolean(
                    expandedCategories[cat.id] || selectedCategory === cat.id
                  );

                  return (
                    <div key={cat.id} className="space-y-1">
                      <button
                        type="button"
                        onClick={() => handleSelectCategoryRow(cat.id)}
                        aria-expanded={isOpen}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-xs font-bold transition ${
                          isCatSelected
                            ? "bg-brand-electric text-white"
                            : selectedCategory === cat.id
                            ? isLight
                              ? "bg-blue-50 text-brand-electric"
                              : "bg-brand-navy/80 text-brand-accent"
                            : isLight
                            ? "text-slate-700 hover:bg-slate-100"
                            : "text-blue-100 hover:bg-brand-navy/60"
                        }`}
                      >
                        <span className="truncate">{cat.label}</span>
                        <span className="flex shrink-0 items-center gap-1.5">
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                              isCatSelected
                                ? "bg-brand-accent text-brand-navy"
                                : isLight
                                ? "bg-slate-200/80 text-slate-700"
                                : "bg-brand-navy/80 text-blue-200"
                            }`}
                          >
                            {cat.count}
                          </span>
                          <ChevronDown
                            className={`h-3.5 w-3.5 transition-transform duration-200 ${
                              isOpen ? "rotate-180" : ""
                            }`}
                          />
                        </span>
                      </button>

                      {isOpen && (
                        <div
                          className={`ml-3 space-y-1 border-l pl-2.5 ${
                            isLight ? "border-slate-200" : "border-blue-300/20"
                          }`}
                        >
                          {cat.products.map((prod) => {
                            const isProdActive = selectedProductId === prod.id;
                            return (
                              <button
                                key={prod.id}
                                type="button"
                                onClick={() => handleSelectProductInCategory(cat.id, prod.id)}
                                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition ${
                                  isProdActive
                                    ? "bg-brand-electric font-bold text-white"
                                    : isLight
                                    ? "font-medium text-slate-600 hover:bg-slate-100 hover:text-brand-electric"
                                    : "font-medium text-blue-100/85 hover:bg-brand-navy/60 hover:text-brand-accent"
                                }`}
                              >
                                <span className="truncate">{prod.name}</span>
                                <span
                                  className={`shrink-0 text-[10px] ${
                                    isProdActive
                                      ? "text-brand-accent"
                                      : isLight
                                      ? "text-slate-400"
                                      : "text-blue-200/70"
                                  }`}
                                >
                                  {prod.count} SKU
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Kolom Kanan: Bar Sortir + Grid SKU */}
          <div className="space-y-5 lg:col-span-9">
            {/* Bar Pencarian & Urutan */}
            <div className={`rounded-2xl border p-4 ${panelClass}`}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1">
                  <Search
                    className={`absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 ${mutedClass}`}
                  />
                  <input
                    type="text"
                    value={localSearch}
                    onChange={(e) => handleSearchInput(e.target.value)}
                    placeholder="Cari spesifikasi dasar (mis. Art Paper 120 gr A5, HVS 80 Gsm, 2 Sisi)..."
                    className={`w-full rounded-xl border py-2.5 pl-10 pr-4 text-xs font-medium transition focus:outline-none sm:text-sm ${
                      isLight
                        ? "border-slate-300 bg-slate-50 text-slate-900 placeholder-slate-400 focus:border-brand-electric focus:bg-white"
                        : "border-blue-300/25 bg-brand-navy/70 text-white placeholder-blue-200/60 focus:border-brand-accent"
                    }`}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex rounded-xl border border-slate-200 p-1 dark:border-blue-300/20">
                    {(
                      [
                        { id: "terkait", label: "Terkait" },
                        { id: "terbaru", label: "Terbaru" },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setSortMode(tab.id)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                          sortMode === tab.id
                            ? "bg-brand-accent text-brand-navy"
                            : isLight
                            ? "text-slate-600 hover:text-slate-900"
                            : "text-blue-100 hover:text-white"
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="relative flex items-center">
                    <ArrowUpDown
                      className={`pointer-events-none absolute left-3 h-3.5 w-3.5 ${mutedClass}`}
                    />
                    <select
                      aria-label="Urutkan Harga"
                      value={
                        sortMode === "harga_asc" || sortMode === "harga_desc"
                          ? sortMode
                          : "harga_asc"
                      }
                      onChange={(e) => setSortMode(e.target.value as SortMode)}
                      className={`rounded-xl border py-2 pl-8 pr-3 text-xs font-bold focus:outline-none ${
                        isLight
                          ? "border-slate-300 bg-white text-slate-800 focus:border-brand-electric"
                          : "border-blue-300/25 bg-brand-navy/70 text-white focus:border-brand-accent"
                      }`}
                    >
                      <option value="harga_asc">Harga: Terendah</option>
                      <option value="harga_desc">Harga: Tertinggi</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Grid Kartu SKU (Fokus Pilihan Spesifikasi Dasar) */}
            {filteredEntries.length === 0 ? (
              <div className={`rounded-2xl border p-10 text-center ${panelClass}`}>
                <SlidersHorizontal
                  className={`mx-auto mb-3 h-8 w-8 ${
                    isLight ? "text-brand-electric" : "text-brand-accent"
                  }`}
                />
                <h3 className="font-heading text-base font-extrabold">
                  Spesifikasi SKU Tidak Ditemukan
                </h3>
                <p className={`mt-1 text-xs sm:text-sm ${mutedClass}`}>
                  Coba ubah kata kunci pencarian atau pilih kategori lain.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-brand-accent px-4 py-2 text-xs font-extrabold text-brand-navy transition hover:bg-brand-accent-hover"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Tampilkan Semua SKU</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 pt-2 sm:grid-cols-2 xl:grid-cols-3">
                {filteredEntries.map((entry) => {
                  const detailHref = `/produk/${encodeURIComponent(entry.produk.id_produk)}`;

                  return (
                    <Link
                      key={entry.key}
                      href={detailHref}
                      className={`group flex flex-col justify-between rounded-2xl border p-4 transition duration-200 hover:-translate-y-1 ${
                        isLight
                          ? "border-slate-200 bg-white hover:border-brand-electric hover:shadow-md"
                          : "border-blue-400/20 bg-brand-primary/45 hover:border-brand-accent"
                      }`}
                    >
                      <div>
                        {/* Thumbnail SKU */}
                        <div className="relative mb-3.5 flex aspect-4/3 w-full items-center justify-center overflow-hidden rounded-xl bg-brand-electric text-white">
                          {entry.sku.gambar[0] || entry.produk.gambar_urls[0] ? (
                            <Image
                              src={entry.sku.gambar[0] || entry.produk.gambar_urls[0]}
                              alt={`${entry.produk.nama_produk} - ${entry.spesifikasiDasar}`}
                              fill
                              sizes="(max-width: 768px) 100vw, 300px"
                              className="object-cover transition duration-300 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex flex-col items-center gap-1 text-blue-100">
                              <ImageIcon className="h-7 w-7 text-brand-accent" />
                              <span className="text-[11px] font-bold">
                                {entry.produk.kategori?.nama_kategori ?? "Cetak"}
                              </span>
                              <span className="font-mono text-[10px] text-blue-200/80">
                                {entry.sku.id_sku}
                              </span>
                            </div>
                          )}

                          <span className="absolute left-2.5 top-2.5 z-10 rounded-md bg-brand-navy/90 px-2 py-0.5 text-[10px] font-bold text-brand-accent">
                            {entry.produk.nama_produk}
                          </span>
                        </div>

                        {/* Label Pilihan Spesifikasi Dasar */}
                        <p
                          className={`text-[10px] font-extrabold uppercase tracking-wider ${
                            isLight ? "text-brand-electric" : "text-brand-accent"
                          }`}
                        >
                          Pilihan Spesifikasi Dasar
                        </p>
                        <h3 className="mt-1 line-clamp-1 font-heading text-base font-extrabold leading-snug transition group-hover:text-brand-electric dark:group-hover:text-brand-accent">
                          {entry.spesifikasiDasar}
                        </h3>

                        {/* Badge Varian Tambahan (Jika Ada) */}
                        {entry.spesifikasiTambahanLabels.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {entry.spesifikasiTambahanLabels.map((lbl) => (
                              <span
                                key={lbl}
                                className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${
                                  isLight
                                    ? "border-blue-200 bg-blue-50 text-brand-electric"
                                    : "border-blue-300/25 bg-brand-navy/60 text-blue-100"
                                }`}
                              >
                                {lbl}
                              </span>
                            ))}
                          </div>
                        )}

                        <p className={`mt-2 line-clamp-2 text-xs leading-relaxed ${mutedClass}`}>
                          {entry.sku.deskripsi}
                        </p>
                      </div>

                      {/* Footer Harga Mulai Dari */}
                      <div
                        className={`mt-4 flex items-end justify-between gap-2 border-t pt-3 ${
                          isLight ? "border-slate-100" : "border-blue-300/15"
                        }`}
                      >
                        <div className="min-w-0">
                          <span
                            className={`block text-[10px] font-extrabold uppercase tracking-wider ${mutedClass}`}
                          >
                            Mulai Dari
                          </span>
                          <span
                            className={`block truncate font-heading text-base font-extrabold ${
                              isLight ? "text-brand-electric" : "text-brand-accent"
                            }`}
                          >
                            {formatIdr(entry.hargaMulai)}
                          </span>
                          <span className={`ml-1 text-[11px] ${mutedClass}`}>
                            /{entry.sku.satuan}
                          </span>
                        </div>

                        <span
                          className={`shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-extrabold transition ${
                            isLight
                              ? "bg-brand-navy text-brand-accent group-hover:bg-brand-accent group-hover:text-brand-navy"
                              : "bg-brand-primary text-brand-accent group-hover:bg-brand-accent group-hover:text-brand-navy"
                          }`}
                        >
                          Atur &amp; Pesan
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}