"use client";

import React from "react";
import { Info, CheckCircle2, AlertTriangle } from "lucide-react";

interface AlertProps {
  message: string;
  variant?: "info" | "success" | "warning";
}

export default function Alert({ message, variant = "info" }: AlertProps) {
  const styles = {
    info: "border-blue-300/30 bg-brand-electric/30 text-blue-100",
    success: "border-emerald-400/40 bg-emerald-950/60 text-emerald-200",
    warning: "border-brand-accent/50 bg-brand-navy/80 text-brand-accent",
  };

  return (
    <div className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${styles[variant]}`}>
      {variant === "success" && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />}
      {variant === "warning" && <AlertTriangle className="h-4 w-4 shrink-0 text-brand-accent" />}
      {variant === "info" && <Info className="h-4 w-4 shrink-0 text-brand-accent" />}
      <span>{message}</span>
    </div>
  );
}