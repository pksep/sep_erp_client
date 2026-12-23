import type {
  IMaterialPurchaseHistory,
  TMaterialPurchaseItem
} from '@/api/interface/material-purchase-request.interface';

/** Выгружает материалы и историю по поставщикам в текущем представлении. */
export async function exportMaterialPurchaseRequest(
  name: string,
  materials: TMaterialPurchaseItem[],
  suppliers: IMaterialPurchaseHistory[],
  historyByMaterial: Map<number, Map<number, IMaterialPurchaseHistory>>
): Promise<void> {
  const { utils, writeFile } = await import('xlsx');
  const header = [
    'Материал',
    ...suppliers.flatMap(supplier => [
      `${supplier.companyName} — цена за ед.`,
      `${supplier.companyName} — ед. изм.`,
      `${supplier.companyName} — последний приход`
    ])
  ];

  // Числовые ячейки сохраняют возможность сортировки и расчёта в Excel.
  const rows = materials.map(material => [
    material.name,
    ...suppliers.flatMap(supplier => {
      const item = historyByMaterial.get(material.id)?.get(supplier.companyId);

      return [
        item?.unitPrice ?? null,
        item?.unitName ?? '',
        item?.lastDeliveryDate ?? ''
      ];
    })
  ]);
  const sheet = utils.aoa_to_sheet([header, ...rows]);
  sheet['!cols'] = header.map((_, index) => ({ wch: index === 0 ? 44 : 24 }));

  const workbook = utils.book_new();
  utils.book_append_sheet(workbook, sheet, 'Материалы');
  writeFile(
    workbook,
    `${name.trim().replace(/[<>:"/\\|?*]/g, '_') || 'Заявка'}.xlsx`
  );
}
