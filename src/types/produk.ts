export type TipeKalkulasi = "satuan" | "dimensi" | "paket" | "cetak_meteran" | "cetak_buku";
export type JenisVarian = "utama" | "tambahan";
export type TipeHargaBertingkat = "nominal" | "persen" | "harga_satuan";

export interface KategoriProduk {
  id_kategori: string;
  nama_kategori: string;
  urutan: number;
  is_active: boolean;
  icon?: string | null;
}

export interface PilihanVarianItem {
  id_pilihan: string;
  nama_pilihan: string;
  harga_tambahan?: number;
}

export interface VarianProduk {
  id_varian: string;
  nama_varian: string;
  jenis_varian: JenisVarian;
  pilihan_varian: PilihanVarianItem[];
}

export interface HargaBertingkatItem {
  min: number;
  max: number;
  tipe: TipeHargaBertingkat;
  nilai: number;
  pengerjaan?: string;
}

export interface DiskonCustomerItem {
  id_role_customer: string;
  tipe: "persen" | "nominal";
  nilai: number;
}

export interface OpsiFinishingItem {
  id_sku_finishing: string | number;
  id_pilihan_finishing: string;
  kategori_finishing: string | null;
  nama_pilihan: string | null;
  minimum_pesan: number;
  harga_tambahan: number;
  tipe: "nominal" | "persen";
  kali_jumlah_pesan: boolean;
  kali_dimensi: boolean;
  harga_bertingkat: HargaBertingkatItem[];
}

export interface SkuDetailItem {
  id_sku: string;
  nama_sku: string;
  gambar: string[];
  satuan: string;
  deskripsi: string;
  tipe_kalkulasi: TipeKalkulasi;
  minimum_pesan: number;
  kelipatan_pesan: number;
  harga_dasar: number;
  harga_tambahan_dimensi: number;
  kombinasi_pilihan: string[];
  harga_bertingkat: HargaBertingkatItem[];
  diskon_customer: DiskonCustomerItem[];
  opsi_finishing: OpsiFinishingItem[];
}

export interface ProdukSummaryItem {
  id_produk: string;
  nama_produk: string;
  urutan: number;
  kategori: KategoriProduk | null;
  is_active: boolean;
  gambar_urls: string[];
  harga_mulai_dari: number;
  diskon_roles: Record<string, number>;
  dataSkus: {
    nama_sku: string;
    harga: number;
    satuan: string;
    tipe_kalkulasi: TipeKalkulasi;
  }[];
  updated_at?: string;
}

export interface ProdukDetailItem {
  id_produk: string;
  nama_produk: string;
  urutan: number;
  kategori: KategoriProduk | null;
  is_active: boolean;
  gambar_urls: string[];
  deskripsi_singkat: string;
  updated_at?: string;
  varians: VarianProduk[];
  skus: SkuDetailItem[];
}

export const DUMMY_PRODUK_DETAIL_LIST: ProdukDetailItem[] = [
  {
    id_produk: "PRD-BROSUR-01",
    nama_produk: "Cetak Brosur Promo",
    urutan: 1,
    kategori: {
      id_kategori: "brosur",
      nama_kategori: "Brosur & Promosi",
      urutan: 1,
      is_active: true,
    },
    is_active: true,
    gambar_urls: [],
    deskripsi_singkat:
      "Cetak brosur tajam untuk promosi toko, event, dan katalog singkat. Tersedia berbagai ukuran, bahan kertas, dan opsi finishing.",
    updated_at: "2026-12-01T10:00:00Z",
    varians: [
      {
        id_varian: "VAR-UTAMA-BRS",
        nama_varian: "Bahan & Ukuran",
        jenis_varian: "utama",
        pilihan_varian: [
          { id_pilihan: "PIL-A5-120", nama_pilihan: "Art Paper 120 gr A5" },
          { id_pilihan: "PIL-A4-150", nama_pilihan: "Art Paper 150 gr A4" },
          { id_pilihan: "PIL-A3-150", nama_pilihan: "Art Paper 150 gr A3" },
        ],
      },
      {
        id_varian: "VAR-TAMBAHAN-SISI",
        nama_varian: "Sisi Cetak",
        jenis_varian: "tambahan",
        pilihan_varian: [
          { id_pilihan: "SISI-1", nama_pilihan: "1 Sisi" },
          { id_pilihan: "SISI-2", nama_pilihan: "2 Sisi (Bolak-Balik)" },
        ],
      },
    ],
    skus: [
      {
        id_sku: "SKU-BRS-A5-120-1S",
        nama_sku: "PRD-BROSUR-01-Cetak Brosur Promo-Art Paper 120 gr A5-1 Sisi",
        gambar: [],
        satuan: "lembar",
        deskripsi: "Cocok untuk sebar brosur massal cetak 1 sisi dengan hasil warna cerah.",
        tipe_kalkulasi: "satuan",
        minimum_pesan: 500,
        kelipatan_pesan: 100,
        harga_dasar: 220,
        harga_tambahan_dimensi: 0,
        kombinasi_pilihan: ["PIL-A5-120", "SISI-1"],
        harga_bertingkat: [
          { min: 1000, max: 2999, tipe: "nominal", nilai: 195 },
          { min: 3000, max: 999999, tipe: "nominal", nilai: 165 },
        ],
        diskon_customer: [],
        opsi_finishing: [
          {
            id_sku_finishing: "FIN-LIPAT-2",
            id_pilihan_finishing: "LIPAT-2",
            kategori_finishing: "Lipatan",
            nama_pilihan: "Lipat 2 (Bi-Fold)",
            minimum_pesan: 500,
            harga_tambahan: 25,
            tipe: "nominal",
            kali_jumlah_pesan: true,
            kali_dimensi: false,
            harga_bertingkat: [],
          },
          {
            id_sku_finishing: "FIN-LIPAT-3",
            id_pilihan_finishing: "LIPAT-3",
            kategori_finishing: "Lipatan",
            nama_pilihan: "Lipat 3 (Tri-Fold)",
            minimum_pesan: 500,
            harga_tambahan: 35,
            tipe: "nominal",
            kali_jumlah_pesan: true,
            kali_dimensi: false,
            harga_bertingkat: [],
          },
          {
            id_sku_finishing: "FIN-LAM-GLOSS",
            id_pilihan_finishing: "LAM-GLOSS",
            kategori_finishing: "Laminasi",
            nama_pilihan: "Laminasi Glossy",
            minimum_pesan: 500,
            harga_tambahan: 75,
            tipe: "nominal",
            kali_jumlah_pesan: true,
            kali_dimensi: false,
            harga_bertingkat: [],
          },
          {
            id_sku_finishing: "FIN-LAM-DOFF",
            id_pilihan_finishing: "LAM-DOFF",
            kategori_finishing: "Laminasi",
            nama_pilihan: "Laminasi Doff",
            minimum_pesan: 500,
            harga_tambahan: 85,
            tipe: "nominal",
            kali_jumlah_pesan: true,
            kali_dimensi: false,
            harga_bertingkat: [],
          },
        ],
      },
      {
        id_sku: "SKU-BRS-A5-120-2S",
        nama_sku: "PRD-BROSUR-01-Cetak Brosur Promo-Art Paper 120 gr A5-2 Sisi (Bolak-Balik)",
        gambar: [],
        satuan: "lembar",
        deskripsi: "Brosur Art Paper 120 gr A5 cetak 2 sisi (bolak-balik) lebih informatif.",
        tipe_kalkulasi: "satuan",
        minimum_pesan: 500,
        kelipatan_pesan: 100,
        harga_dasar: 340,
        harga_tambahan_dimensi: 0,
        kombinasi_pilihan: ["PIL-A5-120", "SISI-2"],
        harga_bertingkat: [
          { min: 1000, max: 2999, tipe: "nominal", nilai: 300 },
          { min: 3000, max: 999999, tipe: "nominal", nilai: 260 },
        ],
        diskon_customer: [],
        opsi_finishing: [
          {
            id_sku_finishing: "FIN-A5-2S-LIPAT-3",
            id_pilihan_finishing: "LIPAT-3",
            kategori_finishing: "Lipatan",
            nama_pilihan: "Lipat 3 (Tri-Fold)",
            minimum_pesan: 500,
            harga_tambahan: 35,
            tipe: "nominal",
            kali_jumlah_pesan: true,
            kali_dimensi: false,
            harga_bertingkat: [],
          },
        ],
      },
      {
        id_sku: "SKU-BRS-A4-150-2S",
        nama_sku: "PRD-BROSUR-01-Cetak Brosur Promo-Art Paper 150 gr A4-2 Sisi (Bolak-Balik)",
        gambar: [],
        satuan: "lembar",
        deskripsi: "Kertas lebih tebal ukuran A4 cetak 2 sisi, ideal untuk katalog promo atau menu.",
        tipe_kalkulasi: "satuan",
        minimum_pesan: 500,
        kelipatan_pesan: 100,
        harga_dasar: 480,
        harga_tambahan_dimensi: 0,
        kombinasi_pilihan: ["PIL-A4-150", "SISI-2"],
        harga_bertingkat: [
          { min: 1000, max: 2999, tipe: "nominal", nilai: 425 },
          { min: 3000, max: 999999, tipe: "nominal", nilai: 375 },
        ],
        diskon_customer: [],
        opsi_finishing: [
          {
            id_sku_finishing: "FIN-A4-LAM-GLOSS",
            id_pilihan_finishing: "LAM-GLOSS",
            kategori_finishing: "Laminasi",
            nama_pilihan: "Laminasi Glossy",
            minimum_pesan: 500,
            harga_tambahan: 110,
            tipe: "nominal",
            kali_jumlah_pesan: true,
            kali_dimensi: false,
            harga_bertingkat: [],
          },
        ],
      },
      {
        id_sku: "SKU-BRS-A3-150-1S",
        nama_sku: "PRD-BROSUR-01-Cetak Brosur Promo-Art Paper 150 gr A3-1 Sisi",
        gambar: [],
        satuan: "lembar",
        deskripsi: "Ukuran lebar A3 dengan bahan Art Paper 150 gr.",
        tipe_kalkulasi: "satuan",
        minimum_pesan: 300,
        kelipatan_pesan: 50,
        harga_dasar: 750,
        harga_tambahan_dimensi: 0,
        kombinasi_pilihan: ["PIL-A3-150", "SISI-1"],
        harga_bertingkat: [{ min: 1000, max: 999999, tipe: "nominal", nilai: 640 }],
        diskon_customer: [],
        opsi_finishing: [],
      },
    ],
  },
  {
    id_produk: "PRD-4004",
    nama_produk: "Kalender Dinding Klepseng",
    urutan: 2,
    kategori: {
      id_kategori: "kalender",
      nama_kategori: "Kalender",
      urutan: 2,
      is_active: true,
    },
    is_active: true,
    gambar_urls: [],
    deskripsi_singkat:
      "Kalender dinding dengan finishing klepseng rapi. Pilih spesifikasi dasar dan jumlah lembar kalender sesuai kebutuhan.",
    updated_at: "2026-12-01T10:00:00Z",
    varians: [
      {
        id_varian: "VAR-UTAMA-KAL",
        nama_varian: "Bahan & Ukuran",
        jenis_varian: "utama",
        pilihan_varian: [
          { id_pilihan: "PIL-HVS80-3248", nama_pilihan: "HVS 80 Gsm 32x48 cm" },
          { id_pilihan: "PIL-HVS100-3264", nama_pilihan: "HVS 100 Gsm 32x64 cm" },
        ],
      },
      {
        id_varian: "VAR-TAMBAHAN-LBR",
        nama_varian: "Jumlah Lembar Kalender",
        jenis_varian: "tambahan",
        pilihan_varian: [
          { id_pilihan: "LBR-1", nama_pilihan: "1 Lembar" },
          { id_pilihan: "LBR-2", nama_pilihan: "2 Lembar" },
          { id_pilihan: "LBR-3", nama_pilihan: "3 Lembar" },
          { id_pilihan: "LBR-6", nama_pilihan: "6 Lembar" },
          { id_pilihan: "LBR-12", nama_pilihan: "12 Lembar" },
        ],
      },
    ],
    skus: [
      {
        id_sku: "SKU-4004-HVS80-1L",
        nama_sku: "PRD-4004-Kalender Dinding Klepseng-HVS 80 Gsm 32x48 cm-1 Lembar",
        gambar: [],
        satuan: "pcs",
        deskripsi: "Kalender dinding HVS 80 Gsm ukuran 32x48 cm 1 lembar dengan klem seng.",
        tipe_kalkulasi: "satuan",
        minimum_pesan: 100,
        kelipatan_pesan: 50,
        harga_dasar: 3500,
        harga_tambahan_dimensi: 0,
        kombinasi_pilihan: ["PIL-HVS80-3248", "LBR-1"],
        harga_bertingkat: [
          { min: 300, max: 999, tipe: "nominal", nilai: 3000 },
          { min: 1000, max: 999999, tipe: "nominal", nilai: 2600 },
        ],
        diskon_customer: [],
        opsi_finishing: [
          {
            id_sku_finishing: "FIN-KAL-LAM-1",
            id_pilihan_finishing: "KAL-LAM-GLOSS",
            kategori_finishing: "Laminasi",
            nama_pilihan: "Laminasi Glossy",
            minimum_pesan: 100,
            harga_tambahan: 1200,
            tipe: "nominal",
            kali_jumlah_pesan: true,
            kali_dimensi: false,
            harga_bertingkat: [],
          },
          {
            id_sku_finishing: "FIN-KAL-LAM-2",
            id_pilihan_finishing: "KAL-LAM-DOFF",
            kategori_finishing: "Laminasi",
            nama_pilihan: "Laminasi Doff",
            minimum_pesan: 100,
            harga_tambahan: 1350,
            tipe: "nominal",
            kali_jumlah_pesan: true,
            kali_dimensi: false,
            harga_bertingkat: [],
          },
        ],
      },
      {
        id_sku: "SKU-4004-HVS80-6L",
        nama_sku: "PRD-4004-Kalender Dinding Klepseng-HVS 80 Gsm 32x48 cm-6 Lembar",
        gambar: [],
        satuan: "pcs",
        deskripsi: "Kalender dinding HVS 80 Gsm ukuran 32x48 cm isi 6 lembar.",
        tipe_kalkulasi: "satuan",
        minimum_pesan: 100,
        kelipatan_pesan: 50,
        harga_dasar: 7800,
        harga_tambahan_dimensi: 0,
        kombinasi_pilihan: ["PIL-HVS80-3248", "LBR-6"],
        harga_bertingkat: [{ min: 300, max: 999999, tipe: "nominal", nilai: 6900 }],
        diskon_customer: [],
        opsi_finishing: [],
      },
      {
        id_sku: "SKU-4004-HVS100-12L",
        nama_sku: "PRD-4004-Kalender Dinding Klepseng-HVS 100 Gsm 32x64 cm-12 Lembar",
        gambar: [],
        satuan: "pcs",
        deskripsi: "Kalender dinding HVS 100 Gsm ukuran 32x64 cm isi 12 lembar.",
        tipe_kalkulasi: "satuan",
        minimum_pesan: 100,
        kelipatan_pesan: 50,
        harga_dasar: 12500,
        harga_tambahan_dimensi: 0,
        kombinasi_pilihan: ["PIL-HVS100-3264", "LBR-12"],
        harga_bertingkat: [{ min: 300, max: 999999, tipe: "nominal", nilai: 10800 }],
        diskon_customer: [],
        opsi_finishing: [],
      },
    ],
  },
  {
    id_produk: "PRD-KARTUNAMA-01",
    nama_produk: "Kartu Nama Bisnis",
    urutan: 3,
    kategori: {
      id_kategori: "kartunama",
      nama_kategori: "Kartu Nama",
      urutan: 3,
      is_active: true,
    },
    is_active: true,
    gambar_urls: [],
    deskripsi_singkat:
      "Kartu nama ukuran standar 5.5 x 9 cm dengan bahan Art Carton tebal, cocok untuk identitas profesional.",
    updated_at: "2026-12-01T10:00:00Z",
    varians: [
      {
        id_varian: "VAR-UTAMA-KN",
        nama_varian: "Bahan & Sisi Cetak",
        jenis_varian: "utama",
        pilihan_varian: [
          { id_pilihan: "PIL-KN-1S", nama_pilihan: "Art Carton 260 gr (1 Sisi)" },
          { id_pilihan: "PIL-KN-2S", nama_pilihan: "Art Carton 260 gr (2 Sisi)" },
        ],
      },
    ],
    skus: [
      {
        id_sku: "SKU-KN-1S",
        nama_sku: "PRD-KARTUNAMA-01-Kartu Nama Bisnis-Art Carton 260 gr (1 Sisi)",
        gambar: [],
        satuan: "box",
        deskripsi: "1 box isi ±100 kartu, cetak full color 1 sisi di bahan Art Carton 260 gr.",
        tipe_kalkulasi: "satuan",
        minimum_pesan: 1,
        kelipatan_pesan: 1,
        harga_dasar: 15000,
        harga_tambahan_dimensi: 0,
        kombinasi_pilihan: ["PIL-KN-1S"],
        harga_bertingkat: [{ min: 5, max: 999, tipe: "nominal", nilai: 13000 }],
        diskon_customer: [],
        opsi_finishing: [
          {
            id_sku_finishing: "FIN-KN-LAM-1",
            id_pilihan_finishing: "KN-LAM-DOFF",
            kategori_finishing: "Laminasi",
            nama_pilihan: "Laminasi Doff",
            minimum_pesan: 1,
            harga_tambahan: 5000,
            tipe: "nominal",
            kali_jumlah_pesan: true,
            kali_dimensi: false,
            harga_bertingkat: [],
          },
          {
            id_sku_finishing: "FIN-KN-POT-1",
            id_pilihan_finishing: "KN-ROUND",
            kategori_finishing: "Potong",
            nama_pilihan: "Rounded Corner",
            minimum_pesan: 1,
            harga_tambahan: 3000,
            tipe: "nominal",
            kali_jumlah_pesan: true,
            kali_dimensi: false,
            harga_bertingkat: [],
          },
        ],
      },
      {
        id_sku: "SKU-KN-2S",
        nama_sku: "PRD-KARTUNAMA-01-Kartu Nama Bisnis-Art Carton 260 gr (2 Sisi)",
        gambar: [],
        satuan: "box",
        deskripsi: "1 box isi ±100 kartu, cetak bolak-balik full color di bahan Art Carton 260 gr.",
        tipe_kalkulasi: "satuan",
        minimum_pesan: 1,
        kelipatan_pesan: 1,
        harga_dasar: 22000,
        harga_tambahan_dimensi: 0,
        kombinasi_pilihan: ["PIL-KN-2S"],
        harga_bertingkat: [{ min: 5, max: 999, tipe: "nominal", nilai: 19000 }],
        diskon_customer: [],
        opsi_finishing: [],
      },
    ],
  },
  {
    id_produk: "PRD-BUKU-01",
    nama_produk: "Majalah & Company Profile",
    urutan: 4,
    kategori: {
      id_kategori: "buku",
      nama_kategori: "Buku & Majalah",
      urutan: 4,
      is_active: true,
    },
    is_active: true,
    gambar_urls: [],
    deskripsi_singkat:
      "Cetak company profile, katalog produk, buku panduan, dan majalah internal dengan hasil cetak rapi.",
    updated_at: "2026-12-01T10:00:00Z",
    varians: [
      {
        id_varian: "VAR-UTAMA-BKU",
        nama_varian: "Model & Jilid",
        jenis_varian: "utama",
        pilihan_varian: [
          { id_pilihan: "PIL-BKU-STP", nama_pilihan: "Jilid Kawat / Staples" },
          { id_pilihan: "PIL-BKU-LEM", nama_pilihan: "Jilid Lem Panas (Binding)" },
        ],
      },
    ],
    skus: [
      {
        id_sku: "SKU-BKU-STP",
        nama_sku: "PRD-BUKU-01-Majalah & Company Profile-Jilid Kawat / Staples",
        gambar: [],
        satuan: "eks",
        deskripsi: "Cocok untuk buklet, company profile tipis, dan katalog event.",
        tipe_kalkulasi: "satuan",
        minimum_pesan: 10,
        kelipatan_pesan: 5,
        harga_dasar: 18000,
        harga_tambahan_dimensi: 0,
        kombinasi_pilihan: ["PIL-BKU-STP"],
        harga_bertingkat: [{ min: 50, max: 9999, tipe: "nominal", nilai: 15500 }],
        diskon_customer: [],
        opsi_finishing: [],
      },
      {
        id_sku: "SKU-BKU-LEM",
        nama_sku: "PRD-BUKU-01-Majalah & Company Profile-Jilid Lem Panas (Binding)",
        gambar: [],
        satuan: "eks",
        deskripsi: "Tampilan punggung buku rapi untuk katalog tebal atau profil perusahaan.",
        tipe_kalkulasi: "satuan",
        minimum_pesan: 10,
        kelipatan_pesan: 5,
        harga_dasar: 24000,
        harga_tambahan_dimensi: 0,
        kombinasi_pilihan: ["PIL-BKU-LEM"],
        harga_bertingkat: [{ min: 50, max: 9999, tipe: "nominal", nilai: 21000 }],
        diskon_customer: [],
        opsi_finishing: [],
      },
    ],
  },
];

export const DUMMY_PRODUK_LIST: ProdukSummaryItem[] = DUMMY_PRODUK_DETAIL_LIST.map((p) => {
  const hargaList = p.skus.map((s) => s.harga_dasar);
  return {
    id_produk: p.id_produk,
    nama_produk: p.nama_produk,
    urutan: p.urutan,
    kategori: p.kategori,
    is_active: p.is_active,
    gambar_urls: p.gambar_urls,
    harga_mulai_dari: hargaList.length > 0 ? Math.min(...hargaList) : 0,
    diskon_roles: {},
    dataSkus: p.skus.map((s) => ({
      nama_sku: s.nama_sku,
      harga: s.harga_dasar,
      satuan: s.satuan,
      tipe_kalkulasi: s.tipe_kalkulasi,
    })),
    updated_at: p.updated_at,
  };
});

export function getDummyProdukDetailById(id: string): ProdukDetailItem {
  const decodedId = decodeURIComponent(id);
  const exactMatch = DUMMY_PRODUK_DETAIL_LIST.find(
    (item) => item.id_produk.toLowerCase() === decodedId.toLowerCase()
  );
  return exactMatch ?? DUMMY_PRODUK_DETAIL_LIST[0];
}