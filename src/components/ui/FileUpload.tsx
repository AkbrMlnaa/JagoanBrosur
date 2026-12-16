"use client";

import React, { useRef, useState } from "react";
import { Upload, FileText, X, Link2, Mail } from "lucide-react";
import { useStorefront } from "@/app/layout";

export type FileDeliveryMethod = "upload" | "link" | "email";

export interface DesignFileSelection {
  method: FileDeliveryMethod;
  fileName: string;
  fileSizeText?: string;
  linkUrl?: string;
  emailNote?: string;
}

interface FileUploadProps {
  value: DesignFileSelection;
  onChange: (next: DesignFileSelection) => void;
  label?: string;
  hintText?: string;
  supportEmail?: string;
}

function formatFileSize(bytes: number): string {
  if (bytes <= 0) return "0 B";
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(2)} MB`;
  const kb = bytes / 1024;
  return `${Math.round(kb)} KB`;
}

export default function FileUpload({
  value,
  onChange,
  label = "File Desain",
  hintText = "* JPG, PNG, PDF, CDR (MAKS 200MB)",
  supportEmail = "cs@jagoanbrosur.com",
}: FileUploadProps) {
  const { theme } = useStorefront();
  const isLight = theme === "light";
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = (file?: File) => {
    if (!file) return;
    onChange({
      ...value,
      method: "upload",
      fileName: file.name,
      fileSizeText: formatFileSize(file.size),
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFile(e.target.files?.[0]);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  const handleClearFile = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    onChange({
      ...value,
      fileName: "",
      fileSizeText: undefined,
    });
  };

  const setMethod = (method: FileDeliveryMethod) => {
    onChange({
      ...value,
      method,
    });
  };

  return (
    <div
      className={`rounded-2xl border p-4 transition-colors sm:p-5 ${
        isLight
          ? "border-slate-200 bg-white text-slate-900 shadow-xs"
          : "border-blue-300/25 bg-brand-navy/55 text-white"
      }`}
    >
      {/* Header */}
      <div className="mb-3.5 flex items-center gap-2">
        <Upload
          className={`h-4 w-4 ${isLight ? "text-brand-electric" : "text-brand-accent"}`}
        />
        <span
          className={`font-heading text-xs font-extrabold uppercase tracking-wider ${
            isLight ? "text-brand-electric" : "text-brand-accent"
          }`}
        >
          {label}
        </span>
      </div>

      {/* 3 Tab: UPLOAD | LINK | EMAIL */}
      <div
        className={`grid grid-cols-3 rounded-xl p-1 text-xs font-extrabold uppercase tracking-wide ${
          isLight ? "bg-slate-100" : "bg-brand-primary/70"
        }`}
      >
        {(
          [
            { key: "upload", text: "Upload", Icon: Upload },
            { key: "link", text: "Link", Icon: Link2 },
            { key: "email", text: "Email", Icon: Mail },
          ] as const
        ).map(({ key, text, Icon }) => {
          const active = value.method === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setMethod(key)}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 transition ${
                active
                  ? isLight
                    ? "bg-white text-brand-electric shadow-xs"
                    : "bg-brand-accent text-brand-navy"
                  : isLight
                  ? "text-slate-500 hover:text-slate-800"
                  : "text-blue-200/80 hover:text-white"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{text}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: UPLOAD */}
      {value.method === "upload" && (
        <div className="mt-4">
          <input
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.tif,.tiff,.pdf,.cdr,.ai"
            onChange={handleInputChange}
            className="hidden"
          />

          {value.fileName ? (
            <div
              className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
                isLight
                  ? "border-blue-200 bg-blue-50/40"
                  : "border-blue-300/30 bg-brand-primary/60"
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <FileText
                  className={`h-6 w-6 shrink-0 ${
                    isLight ? "text-brand-electric" : "text-brand-accent"
                  }`}
                />
                <div className="min-w-0">
                  <p
                    className={`truncate text-xs font-extrabold uppercase sm:text-sm ${
                      isLight ? "text-slate-900" : "text-white"
                    }`}
                  >
                    {value.fileName}
                  </p>
                  <p
                    className={`text-xs font-semibold ${
                      isLight ? "text-slate-500" : "text-blue-200/80"
                    }`}
                  >
                    {value.fileSizeText ?? "Siap diproses"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClearFile}
                aria-label="Hapus file"
                className="shrink-0 rounded-lg p-1.5 text-rose-500 transition hover:bg-rose-500/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-7 text-center transition ${
                isDragging
                  ? "border-brand-electric bg-blue-500/10"
                  : isLight
                  ? "border-slate-300 bg-slate-50/60 hover:border-brand-electric"
                  : "border-blue-300/30 bg-brand-primary/35 hover:border-brand-accent"
              }`}
            >
              <Upload
                className={`mb-2 h-6 w-6 ${
                  isLight ? "text-slate-400" : "text-brand-accent"
                }`}
              />
              <p
                className={`text-xs font-extrabold uppercase tracking-wide ${
                  isLight ? "text-slate-600" : "text-blue-100"
                }`}
              >
                Klik / Seret File ke Sini
              </p>
            </div>
          )}

          <p
            className={`mt-3 text-center text-[11px] font-bold uppercase tracking-wide ${
              isLight ? "text-slate-400" : "text-blue-200/70"
            }`}
          >
            {hintText}
          </p>
        </div>
      )}

      {/* Tab 2: LINK */}
      {value.method === "link" && (
        <div className="mt-4 space-y-2">
          <input
            type="url"
            value={value.linkUrl ?? ""}
            onChange={(e) => onChange({ ...value, linkUrl: e.target.value })}
            placeholder="Tempel link Google Drive / Canva / Dropbox..."
            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm transition focus:outline-none ${
              isLight
                ? "border-slate-300 bg-white text-slate-900 placeholder-slate-400 focus:border-brand-electric"
                : "border-blue-300/30 bg-brand-primary/60 text-white placeholder-blue-200/50 focus:border-brand-accent"
            }`}
          />
          <p className={`text-[11px] ${isLight ? "text-slate-500" : "text-blue-200/75"}`}>
            Pastikan akses link sudah dibuka (Anyone with the link) agar tim cetak bisa mengunduh.
          </p>
        </div>
      )}

      {/* Tab 3: EMAIL */}
      {value.method === "email" && (
        <div className="mt-4 space-y-2.5">
          <div
            className={`rounded-xl border p-3 text-xs ${
              isLight
                ? "border-blue-200 bg-blue-50/50 text-slate-700"
                : "border-blue-300/25 bg-brand-primary/50 text-blue-100"
            }`}
          >
            Kirim file desain ke <strong className="font-extrabold">{supportEmail}</strong> dengan
            menyertakan nama pemesan dan judul produk.
          </div>
          <input
            type="text"
            value={value.emailNote ?? ""}
            onChange={(e) => onChange({ ...value, emailNote: e.target.value })}
            placeholder="Contoh: Dikirim dari email budi.usaha@gmail.com"
            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm transition focus:outline-none ${
              isLight
                ? "border-slate-300 bg-white text-slate-900 placeholder-slate-400 focus:border-brand-electric"
                : "border-blue-300/30 bg-brand-primary/60 text-white placeholder-blue-200/50 focus:border-brand-accent"
            }`}
          />
        </div>
      )}
    </div>
  );
}