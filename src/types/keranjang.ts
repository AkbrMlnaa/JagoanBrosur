export type TipeFileDesain = "upload" | "link" | "email";

export interface FileDesainKeranjang {
  tipe: TipeFileDesain;
  nilai: string;
}

export interface PesananItemFinishingDummy {
  id: number | string;
  id_pesanan_item: number | string;
  id_sku_finishing: string;
  nama_finishing_snapshot: string;
  harga_finishing_snapshot: number;
  kali_jumlah_pesan?: 0 | 1 | boolean;
}

export interface PesananItemKeranjang {
  id: number | string;
  id_pesan: string;
  kode_transaksi: string;
  id_sku: string;
  nama_produk_snapshot: string;
  satuan?: string;
  minimum_pesan?: number;
  kelipatan_pesan?: number;
  estimasi_pengerjaan_snapshot?: string;
  jumlah: number;
  harga_satuan_snapshot: number;
  harga_dasar_awal_snapshot?: number;
  total_diskon_snapshot?: number;
  total_berat_snapshot?: number;
  file_desain: FileDesainKeranjang | null;
  catatan?: string | null;
  gambar_url?: string | null;
  selected?: boolean;
  pesananItemFinishing: PesananItemFinishingDummy[];
}

export interface KeranjangPesananData {
  id_pesan: string;
  kode_transaksi: string;
  id_customer: string;
  id_alamat: string;
  status_operasional: "keranjang" | "menunggu_pembayaran" | "diproses" | string;
  status_pembayaran: "belum_lunas" | "lunas" | string;
  subtotal: number;
  kode_unik?: number;
  ongkir?: number;
  diskon_voucher?: number;
  total_tagihan: number;
  total_dibayar?: number;
  sisa_tagihan?: number;
  pesananItem: PesananItemKeranjang[];
}

export const DUMMY_KERANJANG_DATA: KeranjangPesananData = {
  id_pesan: "PSN-202612-001",
  kode_transaksi: "TRX-JB-20261207-001",
  id_customer: "CUST-001",
  id_alamat: "ALM-001",
  status_operasional: "keranjang",
  status_pembayaran: "belum_lunas",
  subtotal: 220000,
  kode_unik: 0,
  ongkir: 0,
  diskon_voucher: 0,
  total_tagihan: 220000,
  total_dibayar: 0,
  sisa_tagihan: 220000,
  pesananItem: [
    {
      id: 101,
      id_pesan: "PSN-202612-001",
      kode_transaksi: "TRX-JB-20261207-001",
      id_sku: "SKU-BRS-A5-120-1S",
      nama_produk_snapshot: "Cetak Brosur Promo — A5 Art Paper 120gr (1 Sisi)",
      satuan: "lembar",
      minimum_pesan: 500,
      kelipatan_pesan: 100,
      estimasi_pengerjaan_snapshot: "1–2 Hari",
      jumlah: 500,
      harga_satuan_snapshot: 220,
      harga_dasar_awal_snapshot: 250,
      total_diskon_snapshot: 0,
      total_berat_snapshot: 1200,
      file_desain: {
        tipe: "upload",
        nilai: "desain_pesanan/PSN-202612-001-brosur-promo-a5.pdf",
      },
      catatan: "Potong rata pinggir, warna CMYK pekat",
      gambar_url: null,
      selected: true,
      pesananItemFinishing: [
        {
          id: 1,
          id_pesanan_item: 101,
          id_sku_finishing: "FIN-LIPAT-01",
          nama_finishing_snapshot: "LIPATAN: Lipat 2 (Z-Fold)",
          harga_finishing_snapshot: 0,
          kali_jumlah_pesan: 0,
        },
      ],
    },
    {
      id: 102,
      id_pesan: "PSN-202612-001",
      kode_transaksi: "TRX-JB-20261207-001",
      id_sku: "SKU-KRT-AP260-2S",
      nama_produk_snapshot: "Kartu Nama Bisnis — Art Carton 260gr (2 Sisi)",
      satuan: "box",
      minimum_pesan: 1,
      kelipatan_pesan: 1,
      estimasi_pengerjaan_snapshot: "1 Hari",
      jumlah: 2,
      harga_satuan_snapshot: 55000,
      harga_dasar_awal_snapshot: 60000,
      total_diskon_snapshot: 0,
      total_berat_snapshot: 400,
      file_desain: {
        tipe: "link",
        nilai: "https://drive.google.com/drive/folders/desain-kartu-nama-jb",
      },
      catatan: "Laminasi doff 2 sisi",
      gambar_url: null,
      selected: true,
      pesananItemFinishing: [
        {
          id: 2,
          id_pesanan_item: 102,
          id_sku_finishing: "FIN-LAM-DOFF",
          nama_finishing_snapshot: "LAMINASI: Laminasi Doff",
          harga_finishing_snapshot: 0,
          kali_jumlah_pesan: 0,
        },
      ],
    },
  ],
};