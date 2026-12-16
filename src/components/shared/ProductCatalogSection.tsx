"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Image as ImageIcon } from "lucide-react";
import { CategoryFilter, ProductKey } from "@/types/jagoanbrosur";
import { useStorefront } from "@/app/layout";

interface ProductCardItem {
  id: string;
  idProduk: string;
  category: Exclude<CategoryFilter, "all">;
  badge?: string;
  title: string;
  priceLabel: string;
  priceSuffix: string;
  priceValue: number;
  productKey?: ProductKey;
  quickLabel?: string;
  cartName: string;
  /** Ganti dengan URL gambar produk jika sudah tersedia */
  imageUrl?: string;
}

interface ProductCatalogSectionProps {
  activeCategory: CategoryFilter;
  searchQuery: string;
  onSelectCategory: (cat: CategoryFilter) => void;
  onQuickSelectProduct: (key: ProductKey, label: string) => void;
  onAddToCart: (name: string, price: number) => void;
}

const CATEGORIES: { key: CategoryFilter; label: string }[] = [
  { key: "all", label: "Semua" },
  { key: "brosur", label: "Brosur & Promosi" },
  { key: "kartunama", label: "Kartu Nama" },
  { key: "kalender", label: "Kalender" },
  { key: "buku", label: "Buku & Majalah" },
];

const PRODUCTS_DATA: ProductCardItem[] = [
  // BROSUR & PROMOSI
  {
    id: "brosur-a5",
    idProduk: "PRD-BROSUR-01",
    category: "brosur",
    badge: "Terlaris",
    title: "Brosur Promo A5",
    priceLabel: "Rp 185.000",
    priceSuffix: "/ rim",
    priceValue: 185000,
    productKey: "brosur",
    quickLabel: "Brosur Promo A5",
    cartName: "Brosur Promo A5 (1 Rim)",
  },
  {
    id: "brosur-a4",
    idProduk: "PRD-BROSUR-01",
    category: "brosur",
    title: "Brosur Promo A4",
    priceLabel: "Rp 340.000",
    priceSuffix: "/ rim",
    priceValue: 340000,
    productKey: "brosur",
    quickLabel: "Brosur Promo A4",
    cartName: "Brosur Promo A4 (1 Rim)",
  },
  {
    id: "brosur-a3",
    idProduk: "PRD-BROSUR-01",
    category: "brosur",
    badge: "Express 3 Jam",
    title: "Brosur & Poster A3",
    priceLabel: "Rp 620.000",
    priceSuffix: "/ rim",
    priceValue: 620000,
    productKey: "brosur",
    quickLabel: "Brosur & Poster A3",
    cartName: "Brosur & Poster A3 (1 Rim)",
  },
  {
    id: "undangan-amplop",
    idProduk: "PRD-BROSUR-01",
    category: "brosur",
    title: "Undangan & Amplop",
    priceLabel: "Rp 95.000",
    priceSuffix: "/ box",
    priceValue: 95000,
    cartName: "Undangan & Amplop Custom",
  },
  {
    id: "flyer-dl",
    idProduk: "PRD-BROSUR-01",
    category: "brosur",
    title: "Flyer Ukuran DL",
    priceLabel: "Rp 150.000",
    priceSuffix: "/ rim",
    priceValue: 150000,
    productKey: "brosur",
    quickLabel: "Flyer Ukuran DL",
    cartName: "Flyer Ukuran DL (1 Rim)",
  },

  // KARTU NAMA
  {
    id: "kartu-nama-1sisi",
    idProduk: "PRD-KARTUNAMA-01",
    category: "kartunama",
    badge: "Hemat",
    title: "Kartu Nama 1 Sisi",
    priceLabel: "Rp 15.000",
    priceSuffix: "/ box",
    priceValue: 15000,
    cartName: "Kartu Nama 1 Sisi (5.5x9cm)",
  },
  {
    id: "kartu-nama-2sisi",
    idProduk: "PRD-KARTUNAMA-01",
    category: "kartunama",
    title: "Kartu Nama 2 Sisi",
    priceLabel: "Rp 22.000",
    priceSuffix: "/ box",
    priceValue: 22000,
    cartName: "Kartu Nama 2 Sisi (5.5x9cm)",
  },
  {
    id: "kartu-nama-laminasi",
    idProduk: "PRD-KARTUNAMA-01",
    category: "kartunama",
    badge: "Populer",
    title: "Kartu Nama Laminasi",
    priceLabel: "Rp 32.000",
    priceSuffix: "/ box",
    priceValue: 32000,
    cartName: "Kartu Nama Laminasi Doff/Glossy",
  },
  {
    id: "id-card-lanyard",
    idProduk: "PRD-KARTUNAMA-01",
    category: "kartunama",
    title: "ID Card & Member Card",
    priceLabel: "Rp 8.500",
    priceSuffix: "/ pcs",
    priceValue: 8500,
    cartName: "ID Card / Member Card",
  },

  // KALENDER
  {
    id: "kalender-dinding",
    idProduk: "PRD-4004",
    category: "kalender",
    badge: "Satuan / Grosir",
    title: "Kalender Dinding",
    priceLabel: "Rp 12.500",
    priceSuffix: "/ pcs",
    priceValue: 12500,
    cartName: "Kalender Dinding Custom",
  },
  {
    id: "kalender-meja",
    idProduk: "PRD-4004",
    category: "kalender",
    badge: "Best Seller",
    title: "Kalender Meja Duduk",
    priceLabel: "Rp 18.500",
    priceSuffix: "/ pcs",
    priceValue: 18500,
    cartName: "Kalender Meja Duduk Custom",
  },
  {
    id: "kalender-poster",
    idProduk: "PRD-4004",
    category: "kalender",
    title: "Kalender Poster",
    priceLabel: "Rp 9.500",
    priceSuffix: "/ pcs",
    priceValue: 9500,
    cartName: "Kalender Poster Custom",
  },
  {
    id: "kalender-spiral",
    idProduk: "PRD-4004",
    category: "kalender",
    title: "Kalender Spiral Kawat",
    priceLabel: "Rp 16.000",
    priceSuffix: "/ pcs",
    priceValue: 16000,
    cartName: "Kalender Spiral Kawat Custom",
  },

  // BUKU & MAJALAH
  {
    id: "majalah-company",
    idProduk: "PRD-BUKU-01",
    category: "buku",
    title: "Majalah & Company Profile",
    priceLabel: "Rp 18.000",
    priceSuffix: "/ eks",
    priceValue: 18000,
    cartName: "Majalah / Company Profile",
  },
  {
    id: "block-notes",
    idProduk: "PRD-BUKU-01",
    category: "buku",
    badge: "Seminar Kit",
    title: "Block Notes & Kop Surat",
    priceLabel: "Rp 6.500",
    priceSuffix: "/ buku",
    priceValue: 6500,
    cartName: "Block Notes Seminar Custom",
  },
  {
    id: "katalog-produk",
    idProduk: "PRD-BUKU-01",
    category: "buku",
    title: "Katalog Produk & Buku",
    priceLabel: "Rp 15.000",
    priceSuffix: "/ eks",
    priceValue: 15000,
    cartName: "Katalog Produk / Buku",
  },
  {
    id: "nota-kwitansi",
    idProduk: "PRD-BUKU-01",
    category: "buku",
    title: "Nota / Kwitansi NCR",
    priceLabel: "Rp 14.000",
    priceSuffix: "/ buku",
    priceValue: 14000,
    cartName: "Nota / Kwitansi NCR Custom",
  },
];

function CategoryCarouselRow({
  categoryKey,
  categoryTitle,
  items,
  isLight,
}: {
  categoryKey: Exclude<CategoryFilter, "all">;
  categoryTitle: string;
  items: ProductCardItem[];
  isLight: boolean;
}) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  if (items.length === 0) return null;

  const updateScrollButtons = () => {
    const el = rowRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  const handleSlide = (dir: "prev" | "next") => {
    const el = rowRef.current;
    if (!el) return;
    const distance = Math.max(280, Math.round(el.clientWidth * 0.75));
    el.scrollBy({
      left: dir === "next" ? distance : -distance,
      behavior: "smooth",
    });
  };

  return (
    <div id={`kategori-${categoryKey}`} className="space-y-3.5">
      {/* Header Kategori */}
      <div className="flex items-center justify-between gap-2">
        <h3
          className={`font-heading text-sm font-extrabold uppercase tracking-wider sm:text-base ${
            isLight ? "text-brand-electric" : "text-brand-accent"
          }`}
        >
          {categoryTitle}
        </h3>

        {/* Tombol Slide Kiri/Kanan (Desktop) */}
        <div className="hidden items-center gap-1.5 sm:flex">
          <button
            type="button"
            onClick={() => handleSlide("prev")}
            disabled={!canPrev}
            aria-label={`Geser kiri ${categoryTitle}`}
            className={`flex h-8 w-8 items-center justify-center rounded-lg border transition disabled:opacity-35 ${
              isLight
                ? "border-slate-200 bg-white text-slate-700 hover:border-brand-electric hover:text-brand-electric"
                : "border-blue-400/25 bg-brand-primary/60 text-blue-100 hover:border-brand-accent"
            }`}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => handleSlide("next")}
            disabled={!canNext}
            aria-label={`Geser kanan ${categoryTitle}`}
            className={`flex h-8 w-8 items-center justify-center rounded-lg border transition disabled:opacity-35 ${
              isLight
                ? "border-slate-200 bg-white text-slate-700 hover:border-brand-electric hover:text-brand-electric"
                : "border-blue-400/25 bg-brand-primary/60 text-blue-100 hover:border-brand-accent"
            }`}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Track Slide / Swipe Horizontal */}
      <div
        ref={rowRef}
        onScroll={updateScrollButtons}
        className="scrollbar-hide flex snap-x snap-mandatory gap-4 overflow-x-auto px-0.5 pt-2 pb-3"
      >
        {items.map((item) => (
          <Link
            key={item.id}
            href={`/produk/${item.idProduk}`}
            className={`group flex w-60 shrink-0 snap-start flex-col justify-between rounded-2xl border p-4 transition duration-200 hover:-translate-y-1 sm:w-64 ${
              isLight
                ? "border-slate-200 bg-white text-slate-900 hover:border-brand-electric hover:shadow-md"
                : "border-blue-400/20 bg-brand-primary/45 text-white hover:border-brand-accent"
            }`}
          >
            <div>
              {/* Slot Gambar Produk */}
              <div className="relative mb-3.5 flex aspect-4/3 w-full items-center justify-center overflow-hidden rounded-xl bg-brand-electric text-white">
                {item.badge && (
                  <span className="absolute left-2.5 top-2.5 z-10 rounded-md bg-brand-navy/90 px-2 py-0.5 text-[10px] font-bold text-brand-accent">
                    {item.badge}
                  </span>
                )}

                {item.imageUrl ? (
                  <Image
                    src={item.imageUrl}
                    alt={item.title}
                    fill
                    sizes="(max-width: 640px) 240px, 256px"
                    className="object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-1 text-blue-100">
                    <ImageIcon className="h-7 w-7 text-brand-accent" />
                    <span className="text-[11px] font-bold">{categoryTitle}</span>
                    <span className="font-mono text-[10px] text-blue-200/80">{item.idProduk}</span>
                  </div>
                )}
              </div>

              <p
                className={`text-[10px] font-extrabold uppercase tracking-wider ${
                  isLight ? "text-brand-electric" : "text-brand-accent"
                }`}
              >
                {categoryTitle}
              </p>
              <h4 className="mt-1 line-clamp-1 font-heading text-base font-extrabold leading-snug transition group-hover:text-brand-electric dark:group-hover:text-brand-accent">
                {item.title}
              </h4>
            </div>

            <div
              className={`mt-4 flex items-end justify-between gap-2 border-t pt-3 ${
                isLight ? "border-slate-100" : "border-blue-300/15"
              }`}
            >
              <div className="min-w-0">
                <span
                  className={`block text-[10px] font-extrabold uppercase tracking-wider ${
                    isLight ? "text-slate-500" : "text-blue-200/80"
                  }`}
                >
                  Mulai Dari
                </span>
                <span
                  className={`block truncate font-heading text-base font-extrabold ${
                    isLight ? "text-brand-electric" : "text-brand-accent"
                  }`}
                >
                  {item.priceLabel}
                  <span
                    className={`ml-1 text-[11px] font-normal ${
                      isLight ? "text-slate-500" : "text-blue-100/80"
                    }`}
                  >
                    {item.priceSuffix}
                  </span>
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
        ))}
      </div>
    </div>
  );
}

export default function ProductCatalogSection({
  activeCategory,
  searchQuery,
  onSelectCategory,
}: ProductCatalogSectionProps) {
  const { theme } = useStorefront();
  const isLight = theme === "light";

  const q = searchQuery.toLowerCase().trim();
  const matchingProducts = PRODUCTS_DATA.filter((item) => {
    const matchCategory = activeCategory === "all" || item.category === activeCategory;
    const matchSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.priceLabel.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return matchCategory && matchSearch;
  });

  const categoryRowsToRender = CATEGORIES.filter(
    (cat): cat is { key: Exclude<CategoryFilter, "all">; label: string } =>
      cat.key !== "all" && (activeCategory === "all" || activeCategory === cat.key)
  );

  return (
    <section
      id="katalog"
      className={`py-12 transition-colors md:py-16 ${
        isLight ? "bg-white text-slate-900" : "bg-brand-navy text-white"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header & Filter Kategori */}
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span
              className={`text-xs font-extrabold uppercase tracking-wider ${
                isLight ? "text-brand-electric" : "text-brand-accent"
              }`}
            >
              Katalog Produk
            </span>
            <h2
              className={`mt-1 font-heading text-2xl font-extrabold sm:text-3xl ${
                isLight ? "text-slate-900" : "text-white"
              }`}
            >
              Pilihan Produk Cetak JagoanBrosur
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => onSelectCategory(cat.key)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                    active
                      ? "bg-brand-accent text-brand-navy"
                      : isLight
                      ? "border border-slate-200 bg-white text-slate-700 hover:border-brand-electric"
                      : "bg-brand-primary text-blue-100 hover:bg-brand-electric hover:text-white"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Baris Katalog Per Kategori */}
        <div className="space-y-9">
          {categoryRowsToRender.map((catRow) => (
            <CategoryCarouselRow
              key={catRow.key}
              categoryKey={catRow.key}
              categoryTitle={catRow.label}
              items={matchingProducts.filter((p) => p.category === catRow.key)}
              isLight={isLight}
            />
          ))}
        </div>

        {matchingProducts.length === 0 && (
          <p className={`py-10 text-center text-sm ${isLight ? "text-slate-500" : "text-blue-200"}`}>
            Produk tidak ditemukan.
          </p>
        )}
      </div>
    </section>
  );
}