import type {
  IMaterialPurchaseRequestDraft,
  IMaterialPurchaseSupplier,
  TMaterialPurchaseItem
} from '@/api/interface/material-purchase-request.interface';

/** Выгружает видимые материалы, их количество и цены видимых поставщиков. */
export async function exportMaterialPurchaseRequest(
  request: Pick<IMaterialPurchaseRequestDraft, 'name' | 'quantities'>,
  materials: TMaterialPurchaseItem[],
  suppliersByMaterial: Map<number, IMaterialPurchaseSupplier[]>
): Promise<void> {
  const rows = materials.map(material => [
    material.name,
    request.quantities[material.id],
    ...(suppliersByMaterial.get(material.id) ?? []).map(
      supplier =>
        `${supplier.companyName} — ${
          supplier.unitPrice === null
            ? 'цена не указана'
            : `${supplier.unitPrice.toLocaleString('ru-RU', { maximumFractionDigits: 2 })} ₽/шт.`
        }`
    )
  ]);
  const supplierCount = Math.max(0, ...rows.map(row => row.length - 2));
  const supplierHeaders =
    supplierCount === 1
      ? ['Поставщик']
      : Array.from(
          { length: supplierCount },
          (_, index) => `Поставщик ${index + 1}`
        );
  const header = ['Материал', 'Количество', ...supplierHeaders];
  const filename = `${request.name.trim().replace(/[<>:"/\\|?*]/g, '_') || 'Заявка'}.xlsx`;

  const { utils, writeFile } = await import('xlsx');
  const sheet = utils.aoa_to_sheet([header, ...rows]);
  sheet['!cols'] = [
    { wch: 44 },
    { wch: 14 },
    ...supplierHeaders.map(() => ({ wch: 40 }))
  ];

  const workbook = utils.book_new();
  utils.book_append_sheet(workbook, sheet, 'Материалы');
  writeFile(workbook, filename);
}
