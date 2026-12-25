import {
  getFirstUnits,
  returnEzName,
  type ModelMaterial
} from '@pksep/zod-shared';
import type {
  IInvoiceMaterialChoice,
  IPendingSupplierInvoicePosition,
  IProviderDraftPosition,
  IProviderItem
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import { RecourcesEntityEnum } from '@/utils/enums';
import { getAliases } from '@/utils/helpers/alias.utils';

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

/** Ранжирует совпадения OCR по точности названия или алиаса. */
export function scoreInvoiceMaterialName(
  recognized: string,
  name: string,
  aliases: string[]
): number {
  const exact = normalizeName(recognized);
  const names = [name, ...aliases];

  if (names.some(candidate => normalizeName(candidate) === exact)) return 2;

  return Number(
    names.some(
      candidate =>
        hasOneOcrWordDifference(recognized, candidate) ||
        hasMissingInitialWord(recognized, candidate) ||
        hasReorderedWords(recognized, candidate)
    )
  );
}

/** Ищет по названию и алиасам через штатную пагинацию каталога. */
export async function searchInvoiceCatalog(
  name: string,
  fetchPage: (searchString: string) => Promise<ModelMaterial[]>
): Promise<IInvoiceMaterialChoice[]> {
  const query = name.trim().replace(/[%_]/g, ' ');
  const words = query.match(/[a-zа-яё]{3,}/gi) ?? [];
  const numbers = query.match(/\d+(?:-\s*\d+)+|\d{2,}/g) ?? [];
  const longestWord = words.sort(
    (left, right) => right.length - left.length
  )[0];
  const longestNumber = numbers
    .map(number => number.replace(/\s/g, ''))
    .sort((left, right) => right.length - left.length)[0];
  const queries = new Set([query, longestWord, longestNumber]);
  const matches = new Map<number, { material: ModelMaterial; score: number }>();

  for (const searchString of queries) {
    if (!searchString) continue;

    const materials = await fetchPage(searchString);
    for (const material of materials) {
      if (material.ban) continue;

      const aliases =
        'aliases' in material
          ? getAliases(material).map(alias => alias.alias)
          : [];
      const score = scoreInvoiceMaterialName(name, material.name, aliases);
      if (score || searchString === query) {
        matches.set(material.id, { material, score });
      }
    }

    if (matches.size) break;
  }

  return [...matches.values()]
    .sort((left, right) => right.score - left.score)
    .slice(0, 10)
    .map(({ material }) => ({
      id: material.id,
      name: material.name,
      unit: returnEzName(getFirstUnits(material))
    }));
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
 * Привязывает подтверждённый материал по идентификатору и распределяет количество по строкам заказа.
 * Повторное подтверждение документа сохраняет количество и сумму ранее подтверждённых строк.
 */
export function matchSupplierInvoice(
  positions: IProviderDraftPosition[],
  orderItems: IProviderItem[],
  selectedItems: IProviderItem[],
  accumulatedIds: ReadonlySet<number> = new Set()
): {
  additions: IProviderItem[];
  updates: IProviderItem[];
  pending: IPendingSupplierInvoicePosition[];
} {
  const byMaterialId = new Map<number, IProviderItem[]>();
  const selectedById = new Map(selectedItems.map(item => [item.id, item]));
  const imported = new Map<number, IProviderItem>();
  const pending: IPendingSupplierInvoicePosition[] = [];

  for (const item of orderItems) {
    if (item.type !== RecourcesEntityEnum.material || !item.entityId) continue;

    const materialLines = byMaterialId.get(item.entityId) ?? [];
    materialLines.push(item);
    byMaterialId.set(item.entityId, materialLines);
  }

  // Сортируем группу один раз, даже если материал встречается в нескольких строках документа.
  for (const lines of byMaterialId.values()) {
    lines.sort(
      (a, b) => Number(selectedById.has(b.id)) - Number(selectedById.has(a.id))
    );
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

    const lines = byMaterialId.get(position.materialId);
    if (!lines?.length) {
      pending.push({
        position,
        reason: 'В выбранном заказе нет этого материала.'
      });
      continue;
    }

    let remaining = position.quantity;
    const parts: {
      line: IProviderItem;
      previous: IProviderItem | undefined;
      quantity: number;
      documentQuantity: number;
    }[] = [];
    // Сначала заполняем строки, которые уже добавлены вручную.
    for (const line of lines) {
      const factor = quantityFactor(position.unit, line.unitType);
      const previous =
        imported.get(line.id) ??
        (accumulatedIds.has(line.id) ? selectedById.get(line.id) : undefined);
      const available =
        (line.availableQuantity ?? 0) - (previous?.countParish ?? 0);
      if (!factor || available <= 0) continue;

      const quantity = Math.min(
        available,
        Number((remaining * factor).toFixed(6))
      );
      if (quantity <= 0) continue;

      const documentQuantity = quantity / factor;
      parts.push({ line, previous, quantity, documentQuantity });
      remaining -= documentQuantity;
      if (remaining <= 1e-6) break;
    }

    if (!parts.length || remaining > 1e-6) {
      pending.push({
        position,
        reason:
          'Не хватает остатка в заказе или не совпадает единица измерения.'
      });
      continue;
    }

    const totalCents = Math.round(position.amountWithoutVat * 100);
    let allocatedCents = 0;
    let processedQuantity = 0;
    parts.forEach(({ line, previous, quantity, documentQuantity }, index) => {
      processedQuantity += documentQuantity;
      const cumulativeCents =
        index === parts.length - 1
          ? totalCents
          : Math.round((totalCents * processedQuantity) / position.quantity);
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
  }

  const rows = [...imported.values()];
  return {
    additions: rows.filter(row => !selectedById.has(row.id)),
    updates: rows.filter(row => selectedById.has(row.id)),
    pending
  };
}
