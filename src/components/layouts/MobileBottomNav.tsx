/* eslint-disable @next/next/no-html-link-for-pages */
"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, PhoneCall, User } from "lucide-react";

const ALLOWED_BOTTOM_NAV_ROUTES = ["/", "/katalog", "/profil"];

export default function MobileBottomNav() {
  const pathname = usePathname();
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);

  const isAllowedRoute = ALLOWED_BOTTOM_NAV_ROUTES.includes(pathname);

  useEffect(() => {
    if (!isAllowedRoute || typeof window === "undefined") return;

    const vv = window.visualViewport;
    const initialHeight = vv ? vv.height : window.innerHeight;

    const updateKeyboardState = () => {
      const currentHeight = vv ? vv.height : window.innerHeight;
      const activeEl = document.activeElement;
      const isTextInputFocused =
        activeEl instanceof HTMLInputElement ||
        activeEl instanceof HTMLTextAreaElement ||
        (activeEl instanceof HTMLElement && activeEl.isContentEditable);

      const viewportShrunk = initialHeight - currentHeight > 120;
      setIsKeyboardOpen(viewportShrunk || isTextInputFocused);
    };

    vv?.addEventListener("resize", updateKeyboardState);
    window.addEventListener("resize", updateKeyboardState);
    document.addEventListener("focusin", updateKeyboardState);
    document.addEventListener("focusout", () => {
      setTimeout(updateKeyboardState, 80);
    });

    return () => {
      vv?.removeEventListener("resize", updateKeyboardState);
      window.removeEventListener("resize", updateKeyboardState);
      document.removeEventListener("focusin", updateKeyboardState);
      document.removeEventListener("focusout", updateKeyboardState);
    };
  }, [isAllowedRoute]);

  if (!isAllowedRoute || isKeyboardOpen) {
    return null;
  }

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-blue-400/20 bg-brand-navy md:hidden">
      <div className="grid grid-cols-4 items-center py-2.5 text-[11px] font-semibold text-blue-100">
        <a
          href="/"
          className={`flex flex-col items-center gap-1 transition hover:text-brand-accent ${
            pathname === "/" ? "text-brand-accent" : ""
          }`}
        >
          <Home className="h-4 w-4" />
          <span>Beranda</span>
        </a>

        <a
          href="/katalog"
          className={`flex flex-col items-center gap-1 transition hover:text-brand-accent ${
            pathname === "/katalog" ? "text-brand-accent" : ""
          }`}
        >
          <LayoutGrid className="h-4 w-4" />
          <span>Katalog</span>
        </a>

        <a
          href="https://wa.me/6281234567890"
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center gap-1 transition hover:text-brand-accent"
        >
          <PhoneCall className="h-4 w-4" />
          <span>Order WA</span>
        </a>

        <a
          href="/profil"
          className={`flex flex-col items-center gap-1 transition hover:text-brand-accent ${
            pathname === "/profil" ? "text-brand-accent" : ""
          }`}
        >
          <User className="h-4 w-4" />
          <span>Profil</span>
        </a>
      </div>
    </nav>
  );
}