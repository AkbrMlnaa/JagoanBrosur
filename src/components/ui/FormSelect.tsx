"use client";

import React from "react";
import { ChevronDown } from "lucide-react";
import { useStorefront } from "@/app/layout";

export interface SelectOption {
  value: string;
  label: string;
}

interface FormSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  helperText?: string;
  error?: string;
  options: SelectOption[];
}

export default function FormSelect({
  label,
  helperText,
  error,
  options,
  className = "",
  ...props
}: FormSelectProps) {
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

      <div className="relative">
        <select
          {...props}
          className={`w-full cursor-pointer appearance-none rounded-xl border py-2.5 pl-3.5 pr-10 text-sm font-bold transition focus:outline-none ${
            isLight
              ? "border-slate-300 bg-white text-slate-900 hover:border-slate-400 focus:border-brand-electric"
              : "border-blue-300/30 bg-brand-navy/65 text-white hover:border-blue-300/50 focus:border-brand-accent"
          } ${className}`}
        >
          {options.map((opt) => (
            <option
              key={opt.value}
              value={opt.value}
              className={isLight ? "bg-white text-slate-900" : "bg-brand-navy text-white"}
            >
              {opt.label}
            </option>
          ))}
        </select>

        <ChevronDown
          className={`pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 ${
            isLight ? "text-slate-500" : "text-blue-200"
          }`}
        />
      </div>

      {error ? (
        <p className="mt-1 text-xs font-semibold text-rose-500">{error}</p>
      ) : (
        helperText && (
          <p className={`mt-1 text-[11px] ${isLight ? "text-slate-500" : "text-blue-200/75"}`}>
            {helperText}
          </p>
        )
      )}
    </div>
  );
}