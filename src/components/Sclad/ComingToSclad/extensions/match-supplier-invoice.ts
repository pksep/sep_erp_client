import type {
  IPendingSupplierInvoicePosition,
  IProviderDraftPosition,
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

/** Учитывает пропущенное начальное слово при полностью совпадающем остатке названия. */
function hasMissingInitialWord(
  recognized: string,
  catalogName: string
): boolean {
  const suffix = catalogName.trim().replace(/^[а-яё]{3,}\s+/i, '');
  return (
    /\d/.test(recognized) &&
    /[а-яё]/i.test(recognized) &&
    suffix !== catalogName.trim() &&
    normalizeName(recognized) === normalizeName(suffix)
  );
}

/** Учитывает перестановку слов, сохраняя порядок размеров и артикулов. */
function hasReorderedWords(recognized: string, catalogName: string): boolean {
  const words = [recognized, catalogName].map(name =>
    name
      .trim()
      .replace(/(\d)\s+(?=(?:мм|mm)(?:[\s.,)]|$))/gi, '$1')
      .split(/\s+/)
      .map(normalizeName)
      .filter(Boolean)
  );
  const [recognizedWords, catalogWords] = words;
  const recognizedCodes = recognizedWords.filter(word => /\d/.test(word));
  const catalogCodes = catalogWords.filter(word => /\d/.test(word));

  return (
    recognizedCodes.length > 0 &&
    recognizedWords.length > recognizedCodes.length &&
    recognizedCodes.join(' ') === catalogCodes.join(' ') &&
    recognizedWords.sort().join(' ') === catalogWords.sort().join(' ')
  );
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
  positions: IProviderDraftPosition[],
  orderItems: IProviderItem[],
  selectedItems: IProviderItem[],
  materialId?: number
): {
  additions: IProviderItem[];
  updates: IProviderItem[];
  issues: string[];
  pending: IPendingSupplierInvoicePosition[];
} {
  const byName = new Map<string, Map<number, IProviderItem[]>>();
  const byMaterialId = new Map<number, IProviderItem[]>();
  const selectedById = new Map(selectedItems.map(item => [item.id, item]));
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
    if (
      !Number.isFinite(position.quantity) ||
      position.quantity <= 0 ||
      !Number.isFinite(position.amountWithoutVat) ||
      position.amountWithoutVat < 0
    ) {
      pending.push({ position, reason: 'Проверьте количество и сумму.' });
      continue;
    }

    const assignedMaterialId = materialId ?? position.materialId;
    const exact = byName.get(normalizeName(position.name));
    const approximate =
      !exact && assignedMaterialId === undefined
        ? [...byMaterialId.values()].filter(([line]) =>
            [line.name, ...(line.aliases ?? [])].some(
              name =>
                hasOneOcrWordDifference(position.name, name) ||
                hasMissingInitialWord(position.name, name) ||
                hasReorderedWords(position.name, name)
            )
          )
        : [];
    const assigned =
      assignedMaterialId === undefined
        ? undefined
        : byMaterialId.get(assignedMaterialId);
    const candidates =
      assignedMaterialId !== undefined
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
          assignedMaterialId !== undefined
            ? 'В выбранном заказе нет этого материала.'
            : approximate.length > 1
              ? 'В заказе несколько похожих материалов.'
              : 'Материал не найден по наименованию или алиасам.'
      });
      continue;
    }

    let added = false;
    let failure = '';
    for (const lines of candidates) {
      let remaining = position.quantity;
      const parts: {
        line: IProviderItem;
        quantity: number;
        documentQuantity: number;
      }[] = [];
      // Сначала заполняем строки, которые уже добавлены вручную.
      const sortedLines = [...lines].sort(
        (a, b) =>
          Number(selectedById.has(b.id)) - Number(selectedById.has(a.id))
      );
      for (const line of sortedLines) {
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
          ...(selectedById.get(line.id) ?? line),
          note:
            previous?.note ??
            selectedById.get(line.id)?.note ??
            position.note ??
            line.note,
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

  const rows = [...imported.values()];
  return {
    additions: rows.filter(row => !selectedById.has(row.id)),
    updates: rows.filter(row => selectedById.has(row.id)),
    issues,
    pending
  };
}
