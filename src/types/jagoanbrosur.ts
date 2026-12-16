export type ProductKey = "brosur" | "kalender" | "kartunama" | "majalah";
export type SizeKey = "A5" | "A4" | "A3" | "DL";
export type PaperKey = "ap120" | "ap150" | "ac260" | "hvs80";
export type SpeedKey = "hemat" | "cepat" | "kilat" | "super_kilat";
export type SidesOption = 1 | 2;
export type CategoryFilter = "all" | "brosur" | "kalender" | "kartunama" | "buku";

export interface CalculatorState {
  product: ProductKey;
  size: SizeKey;
  paper: PaperKey;
  sides: SidesOption;
  speed: SpeedKey;
  qty: number;
  uploadedFile: string;
}

export interface CartItem {
  id: string;
  name: string;
  price: number;
}

export interface ShippingQuote {
  name: string;
  est: string;
  price: number;
}