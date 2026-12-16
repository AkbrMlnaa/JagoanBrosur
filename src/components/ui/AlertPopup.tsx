"use client";

import React from "react";

export interface ToastMessage {
  id: number;
  text: string;
}

interface AlertPopupProps {
  toasts: ToastMessage[];
}

export default function AlertPopup({ toasts }: AlertPopupProps) {
  return (
    <div className="pointer-events-none fixed bottom-20 right-5 z-50 flex flex-col gap-2 md:bottom-5">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex items-center gap-3 rounded-xl border border-brand-accent/50 bg-brand-navy px-4 py-3.5 text-xs font-semibold text-white shadow-2xl transition-all duration-300"
        >
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-brand-accent" />
          <span>{toast.text}</span>
        </div>
      ))}
    </div>
  );
}