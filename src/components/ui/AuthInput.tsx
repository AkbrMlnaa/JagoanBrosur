"use client";

import React, { useState } from "react";
import { Mail, Lock, User, Phone, Eye, EyeOff, ArrowRight, ShieldCheck } from "lucide-react";
import { useStorefront } from "@/app/layout";

export type AuthMode = "login" | "register";

export interface AuthFormValues {
  name: string;
  email: string;
  no_hp: string;
  password: string;
  password_confirmation: string;
  remember: boolean;
}

interface AuthInputProps {
  mode: AuthMode;
  onSubmitPreview?: (mode: AuthMode, payload: AuthFormValues) => void;
}

const INITIAL_VALUES: AuthFormValues = {
  name: "",
  email: "",
  no_hp: "",
  password: "",
  password_confirmation: "",
  remember: false,
};

export default function AuthInput({ mode, onSubmitPreview }: AuthInputProps) {
  const { theme, showToast } = useStorefront();
  const isLight = theme === "light";
  const isRegister = mode === "register";

  const [values, setValues] = useState<AuthFormValues>(INITIAL_VALUES);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const updateField = <K extends keyof AuthFormValues>(key: K, val: AuthFormValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: val }));
    if (errorMsg) setErrorMsg(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!values.email.trim() || !values.password.trim()) {
      setErrorMsg("Email dan kata sandi wajib diisi.");
      return;
    }

    if (isRegister) {
      if (!values.name.trim()) {
        setErrorMsg("Nama lengkap wajib diisi.");
        return;
      }
      if (!values.no_hp.trim()) {
        setErrorMsg("Nomor HP / WhatsApp wajib diisi.");
        return;
      }
      if (values.password.length < 8) {
        setErrorMsg("Kata sandi minimal 8 karakter.");
        return;
      }
      if (values.password !== values.password_confirmation) {
        setErrorMsg("Konfirmasi kata sandi tidak cocok.");
        return;
      }
    }

    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      onSubmitPreview?.(mode, values);
      showToast(
        isRegister
          ? `Preview pendaftaran "${values.name}" siap dihubungkan ke API.`
          : `Preview masuk "${values.email}" siap dihubungkan ke API.`
      );
    }, 350);
  };

  const inputBaseClass = `w-full rounded-lg border py-2.5 text-sm transition focus:outline-none ${
    isLight
      ? "border-slate-300 bg-slate-50/60 text-slate-900 placeholder-slate-400 focus:border-brand-electric focus:bg-white"
      : "border-blue-300/25 bg-brand-navy/60 text-white placeholder-blue-200/50 focus:border-brand-accent"
  }`;

  return (
    <div
      className={`w-full rounded-2xl border p-6 transition-colors sm:p-8 ${
        isLight
          ? "border-slate-200 bg-white text-slate-900 shadow-xs"
          : "border-blue-300/25 bg-brand-electric text-white"
      }`}
    >
      {/* Top Bar Form */}
      <div
        className={`mb-6 flex flex-wrap items-center justify-between gap-3 border-b pb-5 ${
          isLight ? "border-slate-200" : "border-blue-300/20"
        }`}
      >
        <div>
          <span
            className={`inline-flex items-center gap-1.5 rounded px-2.5 py-0.5 text-[11px] font-bold ${
              isLight
                ? "border border-blue-200 bg-blue-50 text-brand-electric"
                : "bg-brand-navy text-brand-accent"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Portal
          </span>
          <h2
            className={`mt-2 font-heading text-2xl font-extrabold ${
              isLight ? "text-slate-900" : "text-white"
            }`}
          >
            {isRegister ? "Daftar Akun" : "Masuk Akun"}
          </h2>
        </div>

        {/* Switcher Login / Register */}
        <div
          className={`inline-flex rounded-lg border p-1 text-xs font-bold ${
            isLight ? "border-slate-200 bg-slate-100" : "border-blue-300/25 bg-brand-navy/60"
          }`}
        >
          <a
            href="/login"
            className={`rounded-md px-3 py-1.5 transition ${
              !isRegister
                ? "bg-brand-accent text-brand-navy"
                : isLight
                ? "text-slate-600 hover:text-slate-900"
                : "text-blue-100 hover:text-white"
            }`}
          >
            Login
          </a>
          <a
            href="/register"
            className={`rounded-md px-3 py-1.5 transition ${
              isRegister
                ? "bg-brand-accent text-brand-navy"
                : isLight
                ? "text-slate-600 hover:text-slate-900"
                : "text-blue-100 hover:text-white"
            }`}
          >
            Register
          </a>
        </div>
      </div>

      {/* Pesan Error */}
      {errorMsg && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-rose-400/40 bg-rose-500/15 px-3.5 py-2.5 text-xs font-semibold text-rose-600 dark:text-rose-200"
        >
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {isRegister ? (
          <>
            {/* Baris 1: Nama & No HP */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="auth-name"
                  className={`mb-1.5 block text-xs font-bold ${
                    isLight ? "text-slate-700" : "text-blue-100"
                  }`}
                >
                  Nama Lengkap
                </label>
                <div className="relative">
                  <User
                    className={`absolute left-3 top-3 h-4 w-4 ${
                      isLight ? "text-slate-400" : "text-blue-200/70"
                    }`}
                  />
                  <input
                    id="auth-name"
                    type="text"
                    autoComplete="name"
                    value={values.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    placeholder="Contoh: Budi Santoso"
                    className={`${inputBaseClass} pl-9 pr-3.5`}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-no-hp"
                  className={`mb-1.5 block text-xs font-bold ${
                    isLight ? "text-slate-700" : "text-blue-100"
                  }`}
                >
                  Nomor HP / WhatsApp
                </label>
                <div className="relative">
                  <Phone
                    className={`absolute left-3 top-3 h-4 w-4 ${
                      isLight ? "text-slate-400" : "text-blue-200/70"
                    }`}
                  />
                  <input
                    id="auth-no-hp"
                    type="tel"
                    autoComplete="tel"
                    value={values.no_hp}
                    onChange={(e) => updateField("no_hp", e.target.value)}
                    placeholder="081234567890"
                    className={`${inputBaseClass} pl-9 pr-3.5`}
                  />
                </div>
              </div>
            </div>

            {/* Baris 2: Email */}
            <div>
              <label
                htmlFor="auth-email"
                className={`mb-1.5 block text-xs font-bold ${
                  isLight ? "text-slate-700" : "text-blue-100"
                }`}
              >
                Alamat Email
              </label>
              <div className="relative">
                <Mail
                  className={`absolute left-3 top-3 h-4 w-4 ${
                    isLight ? "text-slate-400" : "text-blue-200/70"
                  }`}
                />
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={values.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  placeholder="nama@email.com"
                  className={`${inputBaseClass} pl-9 pr-3.5`}
                />
              </div>
            </div>

            {/* Baris 3: Password & Konfirmasi */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="auth-password"
                  className={`mb-1.5 block text-xs font-bold ${
                    isLight ? "text-slate-700" : "text-blue-100"
                  }`}
                >
                  Kata Sandi
                </label>
                <div className="relative">
                  <Lock
                    className={`absolute left-3 top-3 h-4 w-4 ${
                      isLight ? "text-slate-400" : "text-blue-200/70"
                    }`}
                  />
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={values.password}
                    onChange={(e) => updateField("password", e.target.value)}
                    placeholder="Minimal 8 karakter"
                    className={`${inputBaseClass} pl-9 pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"}
                    className={`absolute right-2.5 top-2.5 rounded p-0.5 ${
                      isLight
                        ? "text-slate-400 hover:text-slate-700"
                        : "text-blue-200/70 hover:text-white"
                    }`}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-password-confirmation"
                  className={`mb-1.5 block text-xs font-bold ${
                    isLight ? "text-slate-700" : "text-blue-100"
                  }`}
                >
                  Konfirmasi Kata Sandi
                </label>
                <div className="relative">
                  <Lock
                    className={`absolute left-3 top-3 h-4 w-4 ${
                      isLight ? "text-slate-400" : "text-blue-200/70"
                    }`}
                  />
                  <input
                    id="auth-password-confirmation"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={values.password_confirmation}
                    onChange={(e) => updateField("password_confirmation", e.target.value)}
                    placeholder="Ulangi kata sandi"
                    className={`${inputBaseClass} pl-9 pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword ? "Sembunyikan konfirmasi sandi" : "Lihat konfirmasi sandi"
                    }
                    className={`absolute right-2.5 top-2.5 rounded p-0.5 ${
                      isLight
                        ? "text-slate-400 hover:text-slate-700"
                        : "text-blue-200/70 hover:text-white"
                    }`}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Login: Email & Password */}
            <div>
              <label
                htmlFor="auth-email"
                className={`mb-1.5 block text-xs font-bold ${
                  isLight ? "text-slate-700" : "text-blue-100"
                }`}
              >
                Alamat Email
              </label>
              <div className="relative">
                <Mail
                  className={`absolute left-3 top-3 h-4 w-4 ${
                    isLight ? "text-slate-400" : "text-blue-200/70"
                  }`}
                />
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={values.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  placeholder="nama@email.com"
                  className={`${inputBaseClass} pl-9 pr-3.5`}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className={`mb-1.5 block text-xs font-bold ${
                  isLight ? "text-slate-700" : "text-blue-100"
                }`}
              >
                Kata Sandi
              </label>
              <div className="relative">
                <Lock
                  className={`absolute left-3 top-3 h-4 w-4 ${
                    isLight ? "text-slate-400" : "text-blue-200/70"
                  }`}
                />
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={values.password}
                  onChange={(e) => updateField("password", e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className={`${inputBaseClass} pl-9 pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"}
                  className={`absolute right-2.5 top-2.5 rounded p-0.5 ${
                    isLight
                      ? "text-slate-400 hover:text-slate-700"
                      : "text-blue-200/70 hover:text-white"
                  }`}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-0.5 text-xs">
              <label className="flex cursor-pointer items-center gap-2 select-none">
                <input
                  type="checkbox"
                  checked={values.remember}
                  onChange={(e) => updateField("remember", e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-brand-electric"
                />
                <span className={isLight ? "text-slate-600" : "text-blue-100"}>Ingat saya</span>
              </label>
            </div>
          </>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={submitting}
          className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand-accent px-5 py-3 text-sm font-extrabold text-brand-navy transition hover:bg-brand-accent-hover disabled:opacity-60"
        >
          <span>
            {submitting
              ? "Memproses..."
              : isRegister
              ? "Daftar Akun"
              : "Masuk ke Akun"}
          </span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      {/* Footer Switch Link */}
      <div
        className={`mt-6 border-t pt-4 text-center text-xs ${
          isLight ? "border-slate-200 text-slate-600" : "border-blue-300/20 text-blue-100"
        }`}
      >
        {isRegister ? (
          <>
            Sudah punya akun?{" "}
            <a
              href="/login"
              className={`font-extrabold underline-offset-2 hover:underline ${
                isLight ? "text-brand-electric" : "text-brand-accent"
              }`}
            >
              Masuk di sini
            </a>
          </>
        ) : (
          <>
            Belum punya akun?{" "}
            <a
              href="/register"
              className={`font-extrabold underline-offset-2 hover:underline ${
                isLight ? "text-brand-electric" : "text-brand-accent"
              }`}
            >
              Daftar sekarang
            </a>
          </>
        )}
      </div>
    </div>
  );
}