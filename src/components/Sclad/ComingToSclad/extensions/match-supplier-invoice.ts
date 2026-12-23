import type { ISupplierInvoicePosition } from '@/api/interface/waybill.interface';
import type {
  IPendingSupplierInvoicePosition,
  IProviderItem
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import { RecourcesEntityEnum } from '@/utils/enums';

const cyrillicLookalikes: Record<string, string> = {
  а: 'a',
  в: 'b',
  е: 'e',
  к: 'k',
  м: 'm',
  н: 'h',
  о: 'o',
  р: 'p',
  с: 'c',
  т: 't',
  х: 'x',
  у: 'y'
};

/** Нормализует оформление названия и сохраняет отличия в размерах и кодах. */
function normalizeName(name: string): string {
  return name
    .normalize('NFKC')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[\u2010-\u2015]/g, '-')
    .replace(/(\d)[.](?=\d)/g, '$1,')
    .replace(/[×х](?=\s*\d)/g, 'x')
    .replace(/[a-zа-я\d]+/g, part =>
      /\d/.test(part)
        ? part.replace(/[авекмнорстху]/g, letter => cyrillicLookalikes[letter])
        : part
    )
    .replace(/[\s«»"'“”|]/g, '')
    .replace(/[.,]$/, '');
}

/** Проверяет одну ошибку OCR в русском слове, не изменяя артикулы и размеры. */
function isSingleLetterDifference(left: string, right: string): boolean {
  if (!/^[а-я]{5,}$/.test(left) || !/^[а-я]{5,}$/.test(right)) return false;
  if (Math.abs(left.length - right.length) > 1) return false;

  const [shorter, longer] =
    left.length <= right.length ? [left, right] : [right, left];
  const offset = [...shorter].findIndex(
    (letter, index) => letter !== longer[index]
  );
  if (offset === -1) return shorter.length !== longer.length;

  return (
    shorter.slice(offset + Number(shorter.length === longer.length)) ===
    longer.slice(offset + 1)
  );
}

/** Сравнивает наименования с одной ошибкой OCR в слове при точных числах и кодах. */
function hasOneOcrWordDifference(left: string, right: string): boolean {
  if (!/\d/.test(left)) return false;

  const leftWords = left
    .trim()
    .replace(/(\d)-\s+(?=\d)/g, '$1-')
    .split(/\s+/)
    .map(normalizeName);
  const rightWords = right
    .trim()
    .replace(/(\d)-\s+(?=\d)/g, '$1-')
    .split(/\s+/)
    .map(normalizeName);
  if (leftWords.length !== rightWords.length) return false;

  const differences = leftWords.flatMap((word, index) =>
    word === rightWords[index] ? [] : [index]
  );
  if (differences.length !== 1) return false;

  const [index] = differences;
  return isSingleLetterDifference(leftWords[index], rightWords[index]);
}

/** Приводит распространённые обозначения единиц в счетах к обозначениям ERP. */
function normalizeUnit(unit: string): string {
  const value = unit
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[.\s^]/g, '');

  if (value === 'штука' || value === 'штук') return 'шт';
  if (value === 'мкуб') return 'м3';

  return value;
}

/** Коэффициент перевода количества документа в единицу позиции заказа. */
function quantityFactor(
  documentUnit: string | null,
  orderUnit: string
): number {
  const source = documentUnit ? normalizeUnit(documentUnit) : null;
  const target = normalizeUnit(orderUnit);

  if (!source || source === target) return 1;
  if (source === 'т' && target === 'кг') return 1000;
  if (source === 'кг' && target === 'т') return 0.001;

  return 0;
}

/**
 * Находит все материалы выбранного заказа по названию или алиасу.
 * Если один материал занимает несколько строк заказа, распределяет количество по их остаткам.
 */
export function matchSupplierInvoice(
  positions: ISupplierInvoicePosition[],
  orderItems: IProviderItem[],
  selectedItems: IProviderItem[],
  materialId?: number
): {
  additions: IProviderItem[];
  issues: string[];
  pending: IPendingSupplierInvoicePosition[];
} {
  const byName = new Map<string, Map<number, IProviderItem[]>>();
  const byMaterialId = new Map<number, IProviderItem[]>();
  const alreadySelected = new Set(selectedItems.map(item => item.id));
  const imported = new Map<number, IProviderItem>();
  const issues: string[] = [];
  const pending: IPendingSupplierInvoicePosition[] = [];

  for (const item of orderItems) {
    if (item.type !== RecourcesEntityEnum.material || !item.entityId) continue;

    const materialLines = byMaterialId.get(item.entityId) ?? [];
    materialLines.push(item);
    byMaterialId.set(item.entityId, materialLines);

    const names = new Set(
      [item.name, ...(item.aliases ?? [])].map(normalizeName)
    );
    for (const name of names) {
      if (!name) continue;
      const byMaterial = byName.get(name) ?? new Map<number, IProviderItem[]>();
      const lines = byMaterial.get(item.entityId) ?? [];
      lines.push(item);
      byMaterial.set(item.entityId, lines);
      byName.set(name, byMaterial);
    }
  }

  for (const position of positions) {
    const exact = byName.get(normalizeName(position.name));
    const approximate =
      !exact && materialId === undefined
        ? [...byMaterialId.values()].filter(([line]) =>
            [line.name, ...(line.aliases ?? [])].some(name =>
              hasOneOcrWordDifference(position.name, name)
            )
          )
        : [];
    const assigned =
      materialId === undefined ? undefined : byMaterialId.get(materialId);
    const candidates =
      materialId !== undefined
        ? assigned
          ? [assigned]
          : []
        : exact
          ? [...exact.values()]
          : approximate.length === 1
            ? approximate
            : [];

    if (!candidates.length) {
      pending.push({
        position,
        reason:
          approximate.length > 1
            ? 'В заказе несколько похожих материалов.'
            : 'Материал не найден по наименованию или алиасам.'
      });
      continue;
    }

    let added = false;
    let failure = '';
    for (const lines of candidates) {
      if (lines.some(line => alreadySelected.has(line.id))) {
        failure = `«${lines[0].name}» уже есть в выбранных позициях.`;
        continue;
      }

      let remaining = position.quantity;
      const parts: {
        line: IProviderItem;
        quantity: number;
        documentQuantity: number;
      }[] = [];
      for (const line of lines) {
        const factor = quantityFactor(position.unit, line.unitType);
        const available =
          (line.availableQuantity ?? 0) -
          (imported.get(line.id)?.countParish ?? 0);
        if (!factor || available <= 0) continue;

        const quantity = Math.min(
          available,
          Number((remaining * factor).toFixed(6))
        );
        if (quantity <= 0) continue;

        const documentQuantity = quantity / factor;
        parts.push({ line, quantity, documentQuantity });
        remaining -= documentQuantity;
        if (remaining <= 1e-6) break;
      }

      if (!parts.length || remaining > 1e-6) {
        failure = `Для «${lines[0].name}» не хватает остатка в заказе или не совпадает единица измерения.`;
        continue;
      }

      const totalCents = Math.round(position.amountWithoutVat * 100);
      let allocatedCents = 0;
      let processedQuantity = 0;
      parts.forEach(({ line, quantity, documentQuantity }, index) => {
        processedQuantity += documentQuantity;
        const cumulativeCents =
          index === parts.length - 1
            ? totalCents
            : Math.round((totalCents * processedQuantity) / position.quantity);
        const previous = imported.get(line.id);
        imported.set(line.id, {
          ...line,
          countParish: Number(
            ((previous?.countParish ?? 0) + quantity).toFixed(6)
          ),
          sum:
            (Math.round((previous?.sum ?? 0) * 100) +
              cumulativeCents -
              allocatedCents) /
            100
        });
        allocatedCents = cumulativeCents;
      });
      added = true;
    }

    if (!added) pending.push({ position, reason: failure });
    else if (failure) issues.push(failure);

    if (approximate.length === 1 && added) {
      issues.push(
        `«${position.name}» сопоставлено с «${approximate[0][0].name}». Проверьте наименование.`
      );
    }

    if (candidates.length > 1) {
      issues.push(
        `Для «${position.name}» найдено несколько материалов. Проверьте выбранные позиции.`
      );
    }
  }

  return { additions: [...imported.values()], issues, pending };
}
