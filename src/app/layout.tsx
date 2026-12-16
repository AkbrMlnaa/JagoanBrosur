/* eslint-disable @next/next/no-location-assign-relative-destination */
"use client";

import React, { Suspense, createContext, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { CalculatorState } from "@/types/jagoanbrosur";
import {
  DUMMY_KERANJANG_DATA,
  FileDesainKeranjang,
  PesananItemKeranjang,
} from "@/types/keranjang";
import Navbar from "@/components/layouts/Navbar";
import Footer from "@/components/layouts/Footer";
import MobileBottomNav from "@/components/layouts/MobileBottomNav";
import AlertPopup, { ToastMessage } from "@/components/ui/AlertPopup";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const DEFAULT_CALC_STATE: CalculatorState = {
  product: "brosur",
  size: "A5",
  paper: "ap150",
  sides: 2,
  speed: "hemat",
  qty: 1000,
  uploadedFile: "",
};

type ThemeMode = "light" | "dark";

interface StorefrontContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  calcState: CalculatorState;
  setCalcState: React.Dispatch<React.SetStateAction<CalculatorState>>;
  activeTotalPrice: number;
  setActiveTotalPrice: (price: number) => void;
  cartItems: PesananItemKeranjang[];
  cartCount: number;
  addToCart: (name: string, price: number) => void;
  toggleSelectCartItem: (id: number | string) => void;
  toggleSelectAllCart: (checked: boolean) => void;
  updateCartQty: (id: number | string, nextQty: number) => void;
  updateCartItemDesign: (id: number | string, fileDesain: FileDesainKeranjang) => void;
  removeCartItem: (id: number | string) => void;
  clearCart: () => void;
  showToast: (text: string) => void;
}

const StorefrontContext = createContext<StorefrontContextValue | null>(null);

export function useStorefront() {
  const ctx = useContext(StorefrontContext);
  if (!ctx) {
    throw new Error("useStorefront harus digunakan di dalam RootLayout");
  }
  return ctx;
}

const AUTH_ROUTES = ["/login", "/register"];

interface AuthAwareChromeProps {
  children: React.ReactNode;
  cartCount: number;
  searchQuery: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onSearchChange: (val: string) => void;
  onShowInfo: (text: string) => void;
}

function AuthAwareChrome({
  children,
  cartCount,
  searchQuery,
  theme,
  onToggleTheme,
  onSearchChange,
  onShowInfo,
}: AuthAwareChromeProps) {
  const pathname = usePathname();
  const isAuthPage = AUTH_ROUTES.includes(pathname);

  return (
    <>
      {!isAuthPage && (
        <Navbar
          cartCount={cartCount}
          searchQuery={searchQuery}
          theme={theme}
          onToggleTheme={onToggleTheme}
          onSearchChange={onSearchChange}
        />
      )}

      <main
        className={`min-h-screen transition-colors ${
          theme === "light" ? "bg-white text-slate-900" : "bg-brand-navy text-white"
        }`}
      >
        {children}
      </main>

      {!isAuthPage && <Footer onShowInfo={onShowInfo} />}

      {!isAuthPage && <MobileBottomNav />}
    </>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [searchQuery, setSearchQuery] = useState("");
  const [calcState, setCalcState] = useState<CalculatorState>(DEFAULT_CALC_STATE);
  const [activeTotalPrice, setActiveTotalPrice] = useState(340000);
  const [cartItems, setCartItems] = useState<PesananItemKeranjang[]>(
    DUMMY_KERANJANG_DATA.pesananItem
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  const showToast = (text: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3400);
  };

  const addToCart = (name: string, price: number) => {
    const newItem: PesananItemKeranjang = {
      id: `ITEM-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      id_pesan: DUMMY_KERANJANG_DATA.id_pesan,
      kode_transaksi: DUMMY_KERANJANG_DATA.kode_transaksi,
      id_sku: "SKU-CUSTOM",
      nama_produk_snapshot: name,
      satuan: "pcs",
      minimum_pesan: 1,
      kelipatan_pesan: 1,
      estimasi_pengerjaan_snapshot: "Reguler",
      jumlah: 1,
      harga_satuan_snapshot: price,
      file_desain: null,
      gambar_url: null,
      selected: true,
      pesananItemFinishing: [],
    };
    setCartItems((prev) => [...prev, newItem]);
    showToast(`"${name}" masuk ke keranjang!`);
  };

  const toggleSelectCartItem = (id: number | string) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, selected: !(item.selected ?? true) } : item
      )
    );
  };

  const toggleSelectAllCart = (checked: boolean) => {
    setCartItems((prev) => prev.map((item) => ({ ...item, selected: checked })));
  };

  const updateCartQty = (id: number | string, nextQty: number) => {
    setCartItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const minQty = item.minimum_pesan || 1;
        return { ...item, jumlah: Math.max(minQty, nextQty) };
      })
    );
  };

  const updateCartItemDesign = (
    id: number | string,
    fileDesain: FileDesainKeranjang
  ) => {
    setCartItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, file_desain: fileDesain } : item))
    );
    showToast("Lampiran file desain berhasil diperbarui.");
  };

  const removeCartItem = (id: number | string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
    showToast("Item dihapus dari keranjang.");
  };

  const clearCart = () => {
    setCartItems([]);
    showToast("Keranjang dikosongkan.");
  };

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    if (typeof window !== "undefined") {
      const currentPath = window.location.pathname;
      if (currentPath !== "/katalog" && val.trim().length > 1) {
        window.location.href = `/katalog?q=${encodeURIComponent(val.trim())}`;
      }
    }
  };

  return (
    <html lang="id" data-theme={theme} className="scroll-smooth">
      <body
        className={`${jakarta.className} min-h-screen antialiased selection:bg-brand-accent selection:text-brand-navy ${
          theme === "light" ? "bg-white text-slate-900" : "bg-brand-navy text-white"
        }`}
      >
        <StorefrontContext.Provider
          value={{
            theme,
            toggleTheme,
            searchQuery,
            setSearchQuery,
            calcState,
            setCalcState,
            activeTotalPrice,
            setActiveTotalPrice,
            cartItems,
            cartCount: cartItems.length,
            addToCart,
            toggleSelectCartItem,
            toggleSelectAllCart,
            updateCartQty,
            updateCartItemDesign,
            removeCartItem,
            clearCart,
            showToast,
          }}
        >
          <AlertPopup toasts={toasts} />

          <Suspense
            fallback={
              <main
                className={`min-h-screen transition-colors ${
                  theme === "light" ? "bg-white text-slate-900" : "bg-brand-navy text-white"
                }`}
              >
                {children}
              </main>
            }
          >
            <AuthAwareChrome
              cartCount={cartItems.length}
              searchQuery={searchQuery}
              theme={theme}
              onToggleTheme={toggleTheme}
              onSearchChange={handleSearchChange}
              onShowInfo={showToast}
            >
              {children}
            </AuthAwareChrome>
          </Suspense>
        </StorefrontContext.Provider>
      </body>
    </html>
  );
}