"use client";

import React from "react";
import { useStorefront } from "@/app/layout";

interface FormTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  helperText?: string;
}

export default function FormTextarea({
  label,
  helperText,
  className = "",
  ...props
}: FormTextareaProps) {
  const { theme } = useStorefront();
  const isLight = theme === "light";

  return (
    <div>
      {label && (
        <label
          className={`mb-1.5 block text-xs font-extrabold uppercase tracking-wider ${
            isLight ? "text-slate-700" : "text-blue-100"
          }`}
        >
          {label}
        </label>
      )}
      <textarea
        {...props}
        className={`w-full rounded-xl border px-3.5 py-2.5 text-sm transition focus:outline-none ${
          isLight
            ? "border-slate-300 bg-white text-slate-900 placeholder-slate-400 focus:border-brand-electric"
            : "border-blue-300/30 bg-brand-navy/65 text-white placeholder-blue-200/50 focus:border-brand-accent"
        } ${className}`}
      />
      {helperText && (
        <p className={`mt-1 text-[11px] ${isLight ? "text-slate-500" : "text-blue-200/75"}`}>
          {helperText}
        </p>
      )}
    </div>
  );
}