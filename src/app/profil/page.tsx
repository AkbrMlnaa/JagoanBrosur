"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  ClipboardList,
  Eye,
  EyeOff,
  KeyRound,
  MapPin,
  Phone,
  Plus,
  ShoppingBag,
  Star,
  Trash2,
  User,
} from "lucide-react";
import { useStorefront } from "@/app/layout";

interface AlamatProfil {
  id: string;
  label: string;
  penerima: string;
  noHp: string;
  alamatLengkap: string;
  utama?: boolean;
}

type SisiCardAkun = "info" | "password";

const ALAMAT_AWAL: AlamatProfil[] = [
  {
    id: "alm-1",
    label: "Rumah Utama",
    penerima: "Akbar Maulana",
    noHp: "0812-3456-7890",
    alamatLengkap: "Jl. Raya Telang No. 24, Kamal, Bangkalan, Jawa Timur",
    utama: true,
  },
  {
    id: "alm-2",
    label: "Kantor / Studio",
    penerima: "Akbar Maulana",
    noHp: "0812-3456-7890",
    alamatLengkap: "Jl. Kartini No. 18, Kebomas, Gresik, Jawa Timur",
  },
  {
    id: "alm-3",
    label: "Kampus / Lab",
    penerima: "Akbar Maulana",
    noHp: "0857-8910-1112",
    alamatLengkap: "Jl. Raya Telang PO BOX 2, Kamal, Bangkalan, Jawa Timur",
  },
];

export default function ProfilPage() {
  const { theme, showToast } = useStorefront();
  const isLight = theme === "light";

  // State flip card akun
  const [sisiCard, setSisiCard] = useState<SisiCardAkun>("info");

  // Informasi akun ringkas
  const [namaAkun, setNamaAkun] = useState("Akbar Maulana");
  const [emailAkun, setEmailAkun] = useState("akbar.maulana@example.com");
  const [noHpAkun, setNoHpAkun] = useState("0812-3456-7890");

  // State ubah password
  const [passwordLama, setPasswordLama] = useState("");
  const [passwordBaru, setPasswordBaru] = useState("");
  const [konfirmasiPassword, setKonfirmasiPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);

  // Daftar alamat tersimpan
  const [daftarAlamat, setDaftarAlamat] = useState<AlamatProfil[]>(ALAMAT_AWAL);
  const [showFormAlamat, setShowFormAlamat] = useState(false);

  // Form tambah alamat baru
  const [labelBaru, setLabelBaru] = useState("");
  const [penerimaBaru, setPenerimaBaru] = useState("Akbar Maulana");
  const [noHpBaru, setNoHpBaru] = useState("0812-3456-7890");
  const [alamatBaru, setAlamatBaru] = useState("");

  const alamatUtama = useMemo(
    () => daftarAlamat.find((a) => a.utama) ?? daftarAlamat[0] ?? null,
    [daftarAlamat]
  );

  const cardSurfaceClass = isLight
    ? "border-slate-200 bg-white text-brand-navy"
    : "border-blue-300/20 bg-brand-primary/50 text-white";

  const softPanelClass = isLight
    ? "bg-slate-100 text-brand-navy"
    : "bg-brand-navy/60 text-blue-100";

  const inputClass = isLight
    ? "border-slate-300 bg-white text-brand-navy placeholder:text-slate-400 focus:border-brand-electric"
    : "border-blue-300/25 bg-brand-navy/60 text-white placeholder:text-blue-200/45 focus:border-brand-accent";

  const mutedTextClass = isLight ? "text-slate-500" : "text-blue-100/75";

  const handleSimpanProfil = (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaAkun.trim() || !noHpAkun.trim()) {
      showToast("Nama dan nomor HP wajib diisi.");
      return;
    }
    showToast("Informasi profil berhasil diperbarui.");
  };

  const handleUbahPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordLama.trim()) {
      showToast("Masukkan password saat ini terlebih dahulu.");
      return;
    }
    if (passwordBaru.length < 8) {
      showToast("Password baru minimal 8 karakter.");
      return;
    }
    if (passwordBaru !== konfirmasiPassword) {
      showToast("Konfirmasi password baru tidak cocok.");
      return;
    }

    setPasswordLama("");
    setPasswordBaru("");
    setKonfirmasiPassword("");
    showToast("Password akun berhasil diperbarui.");
    setSisiCard("info");
  };

  const handleJadikanUtama = (id: string) => {
    setDaftarAlamat((prev) =>
      prev.map((item) => ({
        ...item,
        utama: item.id === id,
      }))
    );
    const target = daftarAlamat.find((item) => item.id === id);
    showToast(`${target?.label ?? "Alamat"} ditetapkan sebagai alamat utama.`);
  };

  const handleHapusAlamat = (id: string) => {
    if (daftarAlamat.length <= 1) {
      showToast("Minimal harus ada 1 alamat tersimpan.");
      return;
    }
    const target = daftarAlamat.find((item) => item.id === id);
    const filtered = daftarAlamat.filter((item) => item.id !== id);
    if (target?.utama && filtered.length > 0) {
      filtered[0] = { ...filtered[0], utama: true };
    }
    setDaftarAlamat(filtered);
    showToast(`${target?.label ?? "Alamat"} dihapus dari daftar.`);
  };

  const handleTambahAlamat = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !labelBaru.trim() ||
      !penerimaBaru.trim() ||
      !noHpBaru.trim() ||
      !alamatBaru.trim()
    ) {
      showToast("Lengkapi label, penerima, nomor HP, dan alamat lengkap.");
      return;
    }

    const itemBaru: AlamatProfil = {
      id: `alm-${Date.now()}`,
      label: labelBaru.trim(),
      penerima: penerimaBaru.trim(),
      noHp: noHpBaru.trim(),
      alamatLengkap: alamatBaru.trim(),
      utama: daftarAlamat.length === 0,
    };

    setDaftarAlamat((prev) => [...prev, itemBaru]);
    setLabelBaru("");
    setAlamatBaru("");
    setShowFormAlamat(false);
    showToast(`Alamat "${itemBaru.label}" berhasil ditambahkan.`);
  };

  const renderTogglePojok = () => (
    <div
      role="tablist"
      aria-label="Pilihan tampilan kartu akun"
      className="inline-flex shrink-0 rounded-xl border border-blue-300/25 bg-brand-navy/75 p-0.5"
    >
      <button
        type="button"
        role="tab"
        aria-selected={sisiCard === "info"}
        onClick={() => setSisiCard("info")}
        className={`inline-flex items-center gap-1 rounded-[10px] px-2.5 py-1 text-[10px] font-extrabold transition ${
          sisiCard === "info"
            ? "bg-brand-accent text-brand-navy"
            : "text-blue-100/80 hover:text-white"
        }`}
      >
        <User className="h-3 w-3" />
        <span>Info Akun</span>
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={sisiCard === "password"}
        onClick={() => setSisiCard("password")}
        className={`inline-flex items-center gap-1 rounded-[10px] px-2.5 py-1 text-[10px] font-extrabold transition ${
          sisiCard === "password"
            ? "bg-brand-accent text-brand-navy"
            : "text-blue-100/80 hover:text-white"
        }`}
      >
        <KeyRound className="h-3 w-3" />
        <span>Edit Password</span>
      </button>
    </div>
  );

  return (
    <section
      className={`min-h-[70vh] py-6 transition-colors md:py-10 ${
        isLight ? "bg-slate-50 text-brand-navy" : "bg-brand-navy text-white"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Bar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <Link
              href="/checkout"
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                isLight
                  ? "border-slate-200 bg-white text-brand-navy hover:border-brand-electric hover:text-brand-electric"
                  : "border-blue-300/25 bg-brand-primary/50 text-blue-100 hover:border-brand-accent"
              }`}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Checkout</span>
            </Link>
            <div>
              <h1 className="font-heading text-lg font-black tracking-tight sm:text-2xl">
                Profil &amp; Alamat
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/pesanan"
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-extrabold transition ${
                isLight
                  ? "border-slate-300 bg-white text-brand-navy hover:border-brand-electric hover:text-brand-electric"
                  : "border-blue-300/30 bg-brand-primary/50 text-blue-100 hover:border-brand-accent hover:text-white"
              }`}
            >
              <ClipboardList className="h-3.5 w-3.5" />
              <span>Riwayat Pesanan</span>
            </Link>

            <Link
              href="/katalog"
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-accent px-3.5 py-2 text-xs font-extrabold text-brand-navy transition hover:bg-brand-accent-hover"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Katalog Produk</span>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Kolom Kiri: Daftar Alamat Tersimpan & Form Tambah Alamat */}
          <div className="space-y-4 lg:col-span-8">
            <section
              className={`overflow-hidden rounded-[26px] border p-5 md:p-7 ${cardSurfaceClass}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span
                    className={`text-[9px] font-black uppercase tracking-[0.2em] ${
                      isLight ? "text-brand-accent-hover" : "text-brand-accent"
                    }`}
                  >
                    BUKU ALAMAT
                  </span>
                  <h2 className="mt-1.5 text-lg font-black tracking-tight md:text-xl">
                    Alamat Pengiriman
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setShowFormAlamat((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-electric px-3.5 py-2 text-xs font-extrabold text-white transition hover:bg-brand-primary"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{showFormAlamat ? "Tutup Form" : "Tambah Alamat"}</span>
                </button>
              </div>

              {/* Form Tambah Alamat */}
              {showFormAlamat && (
                <form
                  onSubmit={handleTambahAlamat}
                  className={`mt-4 space-y-3 rounded-2xl border p-4 ${
                    isLight
                      ? "border-slate-200 bg-slate-50"
                      : "border-blue-300/20 bg-brand-navy/60"
                  }`}
                >
                  <p className="text-xs font-black">Tambah Alamat Baru</p>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <label
                        className={`mb-1 block text-[11px] font-bold ${mutedTextClass}`}
                      >
                        Label Alamat
                      </label>
                      <input
                        type="text"
                        value={labelBaru}
                        onChange={(e) => setLabelBaru(e.target.value)}
                        placeholder="Contoh: Gudang / Toko"
                        className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputClass}`}
                      />
                    </div>

                    <div>
                      <label
                        className={`mb-1 block text-[11px] font-bold ${mutedTextClass}`}
                      >
                        Nama Penerima
                      </label>
                      <input
                        type="text"
                        value={penerimaBaru}
                        onChange={(e) => setPenerimaBaru(e.target.value)}
                        placeholder="Nama penerima"
                        className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputClass}`}
                      />
                    </div>

                    <div>
                      <label
                        className={`mb-1 block text-[11px] font-bold ${mutedTextClass}`}
                      >
                        No. HP / WhatsApp
                      </label>
                      <input
                        type="text"
                        value={noHpBaru}
                        onChange={(e) => setNoHpBaru(e.target.value)}
                        placeholder="08xxxxxxxxxx"
                        className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputClass}`}
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      className={`mb-1 block text-[11px] font-bold ${mutedTextClass}`}
                    >
                      Alamat Lengkap
                    </label>
                    <textarea
                      rows={2}
                      value={alamatBaru}
                      onChange={(e) => setAlamatBaru(e.target.value)}
                      placeholder="Nama jalan, nomor rumah, kecamatan, kota/kabupaten"
                      className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputClass}`}
                    />
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowFormAlamat(false)}
                      className={`rounded-xl border px-3.5 py-2 text-xs font-bold ${
                        isLight
                          ? "border-slate-200 bg-white text-brand-navy"
                          : "border-blue-300/25 bg-brand-primary/50 text-blue-100"
                      }`}
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-brand-accent px-4 py-2 text-xs font-extrabold text-brand-navy transition hover:bg-brand-accent-hover"
                    >
                      Simpan Alamat
                    </button>
                  </div>
                </form>
              )}

              {/* Grid Daftar Alamat */}
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {daftarAlamat.map((alamat) => (
                  <div
                    key={alamat.id}
                    className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                      alamat.utama
                        ? isLight
                          ? "border-brand-electric bg-blue-50/60"
                          : "border-brand-accent bg-brand-navy/75"
                        : isLight
                        ? "border-slate-200 bg-white"
                        : "border-blue-300/15 bg-brand-navy/45"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <MapPin
                            className={`h-4 w-4 shrink-0 ${
                              isLight
                                ? "text-brand-electric"
                                : "text-brand-accent"
                            }`}
                          />
                          <span className="text-xs font-black">
                            {alamat.label}
                          </span>
                        </div>

                        {alamat.utama && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-brand-accent px-2 py-0.5 text-[10px] font-black text-brand-navy">
                            <Star className="h-2.5 w-2.5 fill-current" />
                            <span>Utama</span>
                          </span>
                        )}
                      </div>

                      <div
                        className={`mt-2 flex flex-wrap items-center gap-2 text-[11px] font-bold ${mutedTextClass}`}
                      >
                        <span className="inline-flex items-center gap-1">
                          <User className="h-3 w-3" />
                          {alamat.penerima}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {alamat.noHp}
                        </span>
                      </div>

                      <p
                        className={`mt-1.5 text-[11px] leading-relaxed ${mutedTextClass}`}
                      >
                        {alamat.alamatLengkap}
                      </p>
                    </div>

                    <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-slate-200/60 pt-2.5 dark:border-blue-300/15">
                      {!alamat.utama ? (
                        <button
                          type="button"
                          onClick={() => handleJadikanUtama(alamat.id)}
                          className={`inline-flex items-center gap-1 text-[11px] font-extrabold transition ${
                            isLight
                              ? "text-brand-electric hover:underline"
                              : "text-brand-accent hover:underline"
                          }`}
                        >
                          <Check className="h-3 w-3" />
                          <span>Jadikan Utama</span>
                        </button>
                      ) : (
                        <span
                          className={`text-[10px] font-bold ${mutedTextClass}`}
                        >
                          Dipakai default di checkout
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => handleHapusAlamat(alamat.id)}
                        aria-label={`Hapus ${alamat.label}`}
                        className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold transition ${
                          isLight
                            ? "text-slate-500 hover:bg-slate-100 hover:text-brand-navy"
                            : "text-blue-200/75 hover:bg-brand-navy/60 hover:text-white"
                        }`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Kolom Kanan: Flip Card Informasi Akun <-> Edit Password */}
          <div
            className="lg:sticky lg:top-24 lg:col-span-4"
            style={{ perspective: "1200px" }}
          >
            <div
              className="relative transition-transform duration-500"
              style={{
                transformStyle: "preserve-3d",
                transform:
                  sisiCard === "password"
                    ? "rotateY(180deg)"
                    : "rotateY(0deg)",
              }}
            >
              {/* SISI DEPAN: INFORMASI AKUN */}
              <form
                onSubmit={handleSimpanProfil}
                style={{ backfaceVisibility: "hidden" }}
                className={`rounded-[26px] border border-blue-300/30 bg-brand-electric p-5 text-white sm:p-6 ${
                  sisiCard === "password" ? "pointer-events-none" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-block rounded bg-brand-navy px-2.5 py-0.5 text-[11px] font-bold text-brand-accent">
                    Informasi Akun
                  </span>
                  {renderTogglePojok()}
                </div>

                <h2 className="mt-3 font-heading text-lg font-extrabold text-white">
                  Profil Pelanggan
                </h2>

                <div className="mt-4 space-y-3 text-xs">
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-blue-100">
                      Nama Lengkap
                    </label>
                    <input
                      type="text"
                      value={namaAkun}
                      onChange={(e) => setNamaAkun(e.target.value)}
                      className="w-full rounded-xl border border-blue-300/25 bg-brand-navy/70 px-3 py-2 text-xs text-white focus:border-brand-accent focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-blue-100">
                      Email
                    </label>
                    <input
                      type="email"
                      value={emailAkun}
                      onChange={(e) => setEmailAkun(e.target.value)}
                      className="w-full rounded-xl border border-blue-300/25 bg-brand-navy/70 px-3 py-2 text-xs text-white focus:border-brand-accent focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-blue-100">
                      Nomor HP / WhatsApp
                    </label>
                    <input
                      type="text"
                      value={noHpAkun}
                      onChange={(e) => setNoHpAkun(e.target.value)}
                      className="w-full rounded-xl border border-blue-300/25 bg-brand-navy/70 px-3 py-2 text-xs text-white focus:border-brand-accent focus:outline-none"
                    />
                  </div>
                </div>

                {alamatUtama && (
                  <div className="mt-4 rounded-xl border border-blue-300/20 bg-brand-navy/55 p-3">
                    <span className="block text-[10px] font-extrabold uppercase tracking-wider text-brand-accent">
                      Alamat Utama Aktif
                    </span>
                    <p className="mt-1 text-xs font-extrabold text-white">
                      {alamatUtama.label}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-blue-100/85">
                      {alamatUtama.alamatLengkap}
                    </p>
                  </div>
                )}

                <button
                  type="submit"
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-accent px-4 py-3 text-xs font-extrabold uppercase tracking-wider text-brand-navy transition hover:bg-brand-accent-hover sm:text-sm"
                >
                  <span>Simpan Profil</span>
                </button>
              </form>

              {/* SISI BELAKANG: EDIT PASSWORD */}
              <form
                onSubmit={handleUbahPassword}
                style={{
                  backfaceVisibility: "hidden",
                  transform: "rotateY(180deg)",
                }}
                className={`absolute inset-x-0 top-0 rounded-[26px] border border-blue-300/30 bg-brand-electric p-5 text-white sm:p-6 ${
                  sisiCard === "info" ? "pointer-events-none" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-block rounded bg-brand-navy px-2.5 py-0.5 text-[11px] font-bold text-brand-accent">
                    Edit Password
                  </span>
                  {renderTogglePojok()}
                </div>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <h2 className="font-heading text-lg font-extrabold text-white">
                    Keamanan Akun
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowPasswords((prev) => !prev)}
                    className="inline-flex items-center gap-1 rounded-lg border border-blue-300/25 bg-brand-navy/65 px-2.5 py-1 text-[10px] font-bold text-blue-100 transition hover:text-white"
                  >
                    {showPasswords ? (
                      <>
                        <EyeOff className="h-3 w-3" />
                        <span>Sembunyikan</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-3 w-3" />
                        <span>Lihat</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-4 space-y-3 text-xs">
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-blue-100">
                      Password Saat Ini
                    </label>
                    <input
                      type={showPasswords ? "text" : "password"}
                      value={passwordLama}
                      onChange={(e) => setPasswordLama(e.target.value)}
                      placeholder="Masukkan password lama"
                      className="w-full rounded-xl border border-blue-300/25 bg-brand-navy/70 px-3 py-2 text-xs text-white placeholder:text-blue-200/50 focus:border-brand-accent focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-blue-100">
                      Password Baru
                    </label>
                    <input
                      type={showPasswords ? "text" : "password"}
                      value={passwordBaru}
                      onChange={(e) => setPasswordBaru(e.target.value)}
                      placeholder="Minimal 8 karakter"
                      className="w-full rounded-xl border border-blue-300/25 bg-brand-navy/70 px-3 py-2 text-xs text-white placeholder:text-blue-200/50 focus:border-brand-accent focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-blue-100">
                      Konfirmasi Password Baru
                    </label>
                    <input
                      type={showPasswords ? "text" : "password"}
                      value={konfirmasiPassword}
                      onChange={(e) => setKonfirmasiPassword(e.target.value)}
                      placeholder="Ulangi password baru"
                      className="w-full rounded-xl border border-blue-300/25 bg-brand-navy/70 px-3 py-2 text-xs text-white placeholder:text-blue-200/50 focus:border-brand-accent focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-accent px-4 py-3 text-xs font-extrabold uppercase tracking-wider text-brand-navy transition hover:bg-brand-accent-hover sm:text-sm"
                >
                  <span>Perbarui Password</span>
                </button>

                <div
                  className={`mt-3 rounded-xl px-3 py-2 text-center text-[10px] ${softPanelClass}`}
                >
                  Gunakan kombinasi huruf dan angka minimal 8 karakter.
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}