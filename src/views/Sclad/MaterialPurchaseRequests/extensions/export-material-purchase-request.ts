import type {
  IMaterialPurchaseSupplier,
  TMaterialPurchaseItem
} from '@/api/interface/material-purchase-request.interface';

/** Выгружает название материала и его поставщиков с ценами рядом. */
export async function exportMaterialPurchaseRequest(
  name: string,
  materials: TMaterialPurchaseItem[],
  suppliersByMaterial: Map<number, IMaterialPurchaseSupplier[]>
): Promise<void> {
  const { utils, writeFile } = await import('xlsx');
  const rows = materials.map(material => [
    material.name,
    ...(suppliersByMaterial.get(material.id) ?? []).map(
      supplier =>
        `${supplier.companyName} — ${
          supplier.unitPrice === null
            ? 'цена не указана'
            : `${supplier.unitPrice.toLocaleString('ru-RU', { maximumFractionDigits: 2 })} ₽/шт.`
        }`
    )
  ]);
  const supplierCount = Math.max(0, ...rows.map(row => row.length - 1));
  const header = [
    'Материал',
    ...Array.from(
      { length: supplierCount },
      (_, index) => `Поставщик ${index + 1}`
    )
  ];
  const sheet = utils.aoa_to_sheet([header, ...rows]);
  sheet['!cols'] = header.map((_, index) => ({ wch: index === 0 ? 44 : 40 }));

  const workbook = utils.book_new();
  utils.book_append_sheet(workbook, sheet, 'Материалы');
  writeFile(
    workbook,
    `${name.trim().replace(/[<>:"/\\|?*]/g, '_') || 'Заявка'}.xlsx`
  );
}
