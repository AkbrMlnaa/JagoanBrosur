import React, { Suspense } from "react";
import KatalogSkuClient from "@/components/shared/KatalogSkuClient";

export default function KatalogPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm font-semibold">
          Memuat katalog spesifikasi cetak...
        </div>
      }
    >
      <KatalogSkuClient />
    </Suspense>
  );
}