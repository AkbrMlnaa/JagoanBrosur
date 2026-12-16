"use client";

import React, { useState } from "react";
import { CategoryFilter, ProductKey, SpeedKey } from "@/types/jagoanbrosur";
import { useStorefront } from "@/app/layout";
import HeroSpeedSection from "@/components/shared/HeroSpeedSection";
import ProductCatalogSection from "@/components/shared/ProductCatalogSection";

export default function HomePage() {
  const { searchQuery, setCalcState, addToCart, showToast } = useStorefront();
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("all");

  const handleSelectSpeed = (speed: SpeedKey) => {
    setCalcState((prev) => ({ ...prev, speed }));
    document.getElementById("katalog")?.scrollIntoView({ behavior: "smooth" });
    showToast("Paket kecepatan produksi dipilih.");
  };

  const handleQuickSelectProduct = (productKey: ProductKey, label: string) => {
    setCalcState((prev) => ({ ...prev, product: productKey }));
    showToast(`Produk "${label}" dipilih.`);
  };

  return (
    <div className="bg-brand-navy">
      <HeroSpeedSection onSelectSpeed={handleSelectSpeed} />

      <ProductCatalogSection
        activeCategory={activeCategory}
        searchQuery={searchQuery}
        onSelectCategory={setActiveCategory}
        onQuickSelectProduct={handleQuickSelectProduct}
        onAddToCart={(name, price) => addToCart(name, price)}
      />
    </div>
  );
}