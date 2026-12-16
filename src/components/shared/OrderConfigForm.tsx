"use client";

import React, { useMemo } from "react";
import { Sliders } from "lucide-react";
import { useStorefront } from "@/app/layout";
import {
  OpsiFinishingItem,
  ProdukDetailItem,
  SkuDetailItem,
} from "@/types/produk";
import FormSelect from "@/components/ui/FormSelect";
import FormTextarea from "@/components/ui/FormTextarea";
import FileUpload, { DesignFileSelection } from "@/components/ui/FileUpload";

export interface ConfigSelectOption {
  label: string;
  value: string;
}

export interface ConfigFieldGroup {
  name: string;
  label: string;
  options: ConfigSelectOption[];
}

export function getCleanMainVariantLabel(
  produk: ProdukDetailItem,
  namaSku: string,
  skuKombinasiPilihan?: string[]
): string {
  let labelBersih = namaSku;
  const prefix = `${produk.id_produk}-${produk.nama_produk}-`;

  if (labelBersih.startsWith(prefix)) {
    labelBersih = labelBersih.slice(prefix.length);
  } else {
    const escapedName = produk.nama_produk.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`^(?:[A-Z0-9]+-\\d+-)?${escapedName}-?`, "i");
    labelBersih = labelBersih.replace(regex, "");
  }

  const varianTambahan = produk.varians?.filter((v) => v.jenis_varian === "tambahan") ?? [];
  const choiceSet = new Set((skuKombinasiPilihan ?? []).map((id) => String(id)));

  const hasExtraVariantInSku = varianTambahan.some((v) =>
    v.pilihan_varian.some((pv) => choiceSet.has(String(pv.id_pilihan)))
  );

  if (hasExtraVariantInSku && labelBersih.includes("-")) {
    const lastDashIndex = labelBersih.lastIndexOf("-");
    labelBersih = labelBersih.slice(0, lastDashIndex).trim();
  }

  return labelBersih || "Standar";
}

export function buildFieldsUtama(produk: ProdukDetailItem): ConfigFieldGroup[] {
  if (!produk.skus || produk.skus.length === 0) return [];

  const uniqueLabels = new Set<string>();
  produk.skus.forEach((sku) => {
    const clean = getCleanMainVariantLabel(produk, sku.nama_sku, sku.kombinasi_pilihan);
    uniqueLabels.add(clean);
  });

  return [
    {
      name: "kombinasi_utama",
      label: "Pilihan Spesifikasi Dasar",
      options: Array.from(uniqueLabels).map((label) => ({
        label,
        value: label,
      })),
    },
  ];
}

export function buildFieldsTambahan(
  produk: ProdukDetailItem,
  selectedUtamaLabel: string
): ConfigFieldGroup[] {
  const varianTambahan = produk.varians?.filter((v) => v.jenis_varian === "tambahan") ?? [];
  if (varianTambahan.length === 0) return [];

  const validSkus = produk.skus.filter(
    (s) => getCleanMainVariantLabel(produk, s.nama_sku, s.kombinasi_pilihan) === selectedUtamaLabel
  );

  const availableOptionIds = new Set<string>();
  validSkus.forEach((sku) => {
    (sku.kombinasi_pilihan ?? []).forEach((id) => availableOptionIds.add(String(id)));
  });

  const groups: ConfigFieldGroup[] = [];
  for (const varian of varianTambahan) {
    const validOptions = varian.pilihan_varian
      .filter((pv) => availableOptionIds.has(String(pv.id_pilihan)))
      .map((pv) => ({
        label: pv.nama_pilihan,
        value: String(pv.id_pilihan),
      }));

    if (validOptions.length > 0) {
      groups.push({
        name: varian.id_varian,
        label: varian.nama_varian,
        options: validOptions,
      });
    }
  }

  return groups;
}

export function groupSkuFinishings(sku?: SkuDetailItem): Record<string, OpsiFinishingItem[]> {
  if (!sku || !Array.isArray(sku.opsi_finishing) || sku.opsi_finishing.length === 0) {
    return {};
  }

  const groups: Record<string, OpsiFinishingItem[]> = {};
  sku.opsi_finishing.forEach((item) => {
    const key = (item.kategori_finishing ?? "Finishing").trim() || "Finishing";
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(item);
  });

  return groups;
}

interface OrderConfigFormProps {
  produk: ProdukDetailItem;
  activeSku: SkuDetailItem | null;
  selectedUtama: string;
  onSelectUtama: (val: string) => void;
  fieldsTambahan: ConfigFieldGroup[];
  selectedTambahanByVarian: Record<string, string>;
  onSelectTambahan: (idVarian: string, idPilihan: string) => void;
  groupedFinishings: Record<string, OpsiFinishingItem[]>;
  selectedFinishingByCategory: Record<string, OpsiFinishingItem | null>;
  onSelectFinishing: (kategori: string, val: string) => void;
  catatanCetak: string;
  onChangeCatatan: (val: string) => void;
  designFile: DesignFileSelection;
  onChangeDesignFile: (next: DesignFileSelection) => void;
  formatPrice: (amount: number) => string;
}

export default function OrderConfigForm({
  produk,
  activeSku,
  selectedUtama,
  onSelectUtama,
  fieldsTambahan,
  selectedTambahanByVarian,
  onSelectTambahan,
  groupedFinishings,
  selectedFinishingByCategory,
  onSelectFinishing,
  catatanCetak,
  onChangeCatatan,
  designFile,
  onChangeDesignFile,
  formatPrice,
}: OrderConfigFormProps) {
  const { theme } = useStorefront();
  const isLight = theme === "light";

  const fieldsUtama = useMemo(() => buildFieldsUtama(produk), [produk]);
  const finishingEntries = useMemo(
    () => Object.entries(groupedFinishings),
    [groupedFinishings]
  );

  const hasAnyAdditionalOrFinishing =
    fieldsTambahan.length > 0 || finishingEntries.length > 0;

  return (
    <div
      className={`rounded-2xl border p-5 transition-colors sm:p-6 ${
        isLight
          ? "border-slate-200 bg-white text-slate-900"
          : "border-blue-400/20 bg-brand-primary/45 text-white"
      }`}
    >
      <div
        className={`mb-5 flex items-center gap-2 border-b pb-4 ${
          isLight ? "border-slate-200" : "border-blue-300/15"
        }`}
      >
        <Sliders
          className={`h-4 w-4 ${isLight ? "text-brand-electric" : "text-brand-accent"}`}
        />
        <h2 className="font-heading text-base font-extrabold">Atur Spesifikasi Pesanan</h2>
      </div>

      <div className="space-y-6">
        {/* PILIHAN SPESIFIKASI DASAR (Varian Utama) */}
        {fieldsUtama.map((field) => (
          <FormSelect
            key={field.name}
            label={field.label}
            value={selectedUtama}
            onChange={(e) => onSelectUtama(e.target.value)}
            options={field.options}
          />
        ))}

        {/* VARIAN TAMBAHAN & FINISHING */}
        {hasAnyAdditionalOrFinishing && (
          <div className="space-y-4 border-t border-slate-200 pt-5 dark:border-blue-300/15">
            <p
              className={`font-heading text-xs font-extrabold uppercase tracking-wider ${
                isLight ? "text-brand-electric" : "text-brand-accent"
              }`}
            >
              Spesifikasi Tambahan
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {fieldsTambahan.map((field) => (
                <FormSelect
                  key={field.name}
                  label={field.label}
                  value={selectedTambahanByVarian[field.name] ?? ""}
                  onChange={(e) => onSelectTambahan(field.name, e.target.value)}
                  options={field.options}
                />
              ))}

              {finishingEntries.map(([groupName, addons]) => {
                const hasZero = addons.some((a) => Number(a.harga_tambahan) === 0);
                const options: ConfigSelectOption[] = [];

                if (!hasZero) {
                  options.push({
                    value: "",
                    label: `Tanpa ${groupName}`,
                  });
                }

                addons.forEach((fin) => {
                  const priceLabel =
                    Number(fin.harga_tambahan) > 0
                      ? ` (+${formatPrice(Number(fin.harga_tambahan))})`
                      : "";
                  options.push({
                    value: String(fin.id_sku_finishing),
                    label: `${fin.nama_pilihan ?? groupName}${priceLabel}`,
                  });
                });

                const currentFin = selectedFinishingByCategory[groupName] ?? null;
                const selectedVal = currentFin ? String(currentFin.id_sku_finishing) : "";

                return (
                  <FormSelect
                    key={groupName}
                    label={groupName}
                    value={selectedVal}
                    onChange={(e) => onSelectFinishing(groupName, e.target.value)}
                    options={options}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* CATATAN CETAK */}
        {activeSku && (
          <div className="border-t border-slate-200 pt-5 dark:border-blue-300/15">
            <FormTextarea
              label="Catatan Cetak"
              rows={2}
              value={catatanCetak}
              onChange={(e) => onChangeCatatan(e.target.value)}
              placeholder="Contoh: Potong pola, laminasi doff..."
              helperText="Opsional — informasi tambahan untuk tim produksi"
            />
          </div>
        )}

        {/* FILE DESAIN */}
        <FileUpload
          value={designFile}
          onChange={onChangeDesignFile}
          label="File Desain"
          hintText="* JPG, PNG, TIF (MAKS 200MB)"
        />
      </div>
    </div>
  );
}