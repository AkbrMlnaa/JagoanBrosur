"use client";

import React from "react";
import { Zap } from "lucide-react";

interface FooterProps {
  onShowInfo: (msg: string) => void;
}

export default function Footer({ onShowInfo }: FooterProps) {
  return (
    <footer id="footer" className="border-t border-blue-400/20 bg-brand-navy pb-20 pt-14 text-blue-100 md:pb-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 border-b border-blue-400/15 pb-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Col 1 */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-300/30 bg-brand-electric">
                <Zap className="h-5 w-5 fill-current text-brand-accent" />
              </div>
              <span className="font-heading text-xl font-extrabold text-white">
                Jagoan<span className="text-brand-accent">Brosur</span>
              </span>
            </div>
            <p className="text-xs leading-relaxed text-blue-200">
              Tempat Percetakan Cetak Brosur Murah &amp; Kilat. Melayani juga cetak kalender, cetak undangan, cetak notes, cetak majalah, cetak buku, kartu nama, dll. dengan kualitas terbaik.
            </p>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-lg border border-blue-400/25 bg-brand-navy px-2.5 py-1 text-[11px] font-bold text-brand-accent">
                Express 3 Jam
              </span>
              <span className="rounded-lg border border-blue-400/25 bg-brand-navy px-2.5 py-1 text-[11px] font-bold text-white">
                Offset Grosir
              </span>
            </div>
          </div>

          {/* Col 2 */}
          <div>
            <h4 className="mb-4 font-heading text-sm font-extrabold text-white">Kategori Produk</h4>
            <ul className="space-y-2.5 text-xs text-blue-200">
              <li>
                <a href="#kalkulator" className="transition-colors hover:text-brand-accent">
                  Cetak Brosur Express 3 Jam
                </a>
              </li>
              <li>
                <a href="#kalkulator" className="transition-colors hover:text-brand-accent">
                  Cetak Brosur Hemat 5 Hari
                </a>
              </li>
              <li>
                <a href="#katalog" className="transition-colors hover:text-brand-accent">
                  Kartu Nama Rp 15.000/box
                </a>
              </li>
              <li>
                <a href="#katalog" className="transition-colors hover:text-brand-accent">
                  Kalender Dinding, Meja &amp; Poster
                </a>
              </li>
              <li>
                <a href="#katalog" className="transition-colors hover:text-brand-accent">
                  Majalah, Buku &amp; Block Notes
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3 */}
          <div>
            <h4 className="mb-4 font-heading text-sm font-extrabold text-white">Informasi &amp; Bantuan</h4>
            <ul className="space-y-2.5 text-xs text-blue-200">
              <li>
                <a href="#paket-kecepatan" className="transition-colors hover:text-brand-accent">
                  Paket Kecepatan Cetak
                </a>
              </li>
              <li>
                <a href="#cek-ongkir" className="transition-colors hover:text-brand-accent">
                  Cek Ongkos Kirim
                </a>
              </li>
              <li>
                <a
                  href="#panduan-file"
                  onClick={(e) => {
                    e.preventDefault();
                    onShowInfo(
                      "Format file cetak terbaik: PDF/AI/CDR mode warna CMYK resolusi 300 dpi dengan bleed 3mm."
                    );
                  }}
                  className="transition-colors hover:text-brand-accent"
                >
                  Panduan File Siap Cetak
                </a>
              </li>
              <li>
                <a
                  href="#garansi"
                  onClick={(e) => {
                    e.preventDefault();
                    onShowInfo(
                      "Garansi cetak ulang 100% apabila hasil produksi cacat atau tidak sesuai spesifikasi order."
                    );
                  }}
                  className="transition-colors hover:text-brand-accent"
                >
                  Garansi Kepuasan Pelanggan
                </a>
              </li>
            </ul>
          </div>

          {/* Col 4 */}
          <div className="space-y-4">
            <h4 className="font-heading text-sm font-extrabold text-white">Layanan Pelanggan</h4>
            <p className="text-xs leading-relaxed text-blue-200">
              WhatsApp Order: <strong className="text-brand-accent">0812-3456-7890</strong>
              <br />
              Email: cs@jagoanbrosur.com
              <br />
              Jam Operasional: Senin – Sabtu (08.00 – 21.00)
            </p>
            <div>
              <span className="mb-2 block text-[11px] font-bold text-blue-200">
                Dukungan Kurir &amp; Pembayaran:
              </span>
              <div className="flex flex-wrap gap-1.5 text-[10px] font-extrabold text-white">
                <span className="rounded-md border border-blue-400/25 bg-brand-navy px-2.5 py-1">JNE</span>
                <span className="rounded-md border border-blue-400/25 bg-brand-navy px-2.5 py-1">J&amp;T</span>
                <span className="rounded-md border border-blue-400/25 bg-brand-navy px-2.5 py-1">POS</span>
                <span className="rounded-md border border-blue-400/25 bg-brand-navy px-2.5 py-1">CARGO</span>
                <span className="rounded-md border border-blue-400/25 bg-brand-navy px-2.5 py-1 text-brand-accent">
                  QRIS / VA
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 pt-6 text-xs text-blue-300/75 sm:flex-row">
          <p>&copy; 2026 JagoanBrosur.com — Pilihan Tepat Jagonya Cetak Brosur. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#syarat" className="hover:text-brand-accent">
              Syarat &amp; Ketentuan
            </a>
            <a href="#privasi" className="hover:text-brand-accent">
              Kebijakan Privasi
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}