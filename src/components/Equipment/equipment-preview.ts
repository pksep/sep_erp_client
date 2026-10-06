import type { EquipmentPreviewOption } from './interfaces/equipment-preview';
import type { EquipmentPreviewKind } from '@pksep/zod-shared/dist/equipment/schemas/equipment-preview.schema';
import { EquipmentPreviewKindSchema } from '@pksep/zod-shared/dist/equipment/schemas/equipment-preview.schema';

export const EQUIPMENT_PREVIEWS: EquipmentPreviewOption[] = [
  { kind: 'cnc', label: 'Токарный ЧПУ' },
  { kind: 'lathe', label: 'Токарный' },
  { kind: 'milling', label: 'Фрезерный' },
  { kind: 'cutting', label: 'Заготовительный' },
  { kind: 'welding', label: 'Сварочный' },
  { kind: 'assembly', label: 'Сборочный' },
  { kind: 'storage', label: 'Стеллаж' },
  { kind: 'generic', label: 'Автоматически по типу операции' }
];

/** Название иллюстрации не меняет типы операций оборудования. */
export const equipmentPreviewLabel = (kind: EquipmentPreviewKind): string =>
  EQUIPMENT_PREVIEWS.find(preview => preview.kind === kind)?.label ??
  'Универсальное оборудование';

/** Подбирает только изображение по связанным операциям; явно выбранный вид имеет приоритет. */
export const resolveEquipmentPreview = (
  preview: unknown,
  operationNames: readonly string[] = []
): EquipmentPreviewKind => {
  const explicit = EquipmentPreviewKindSchema.safeParse(preview);
  if (explicit.success && explicit.data !== 'generic') return explicit.data;

  const kinds = new Set<EquipmentPreviewKind>();

  for (const operation of operationNames) {
    const name = operation.toLocaleLowerCase('ru-RU');
    // Неизвестные и неоднозначные операции остаются универсальными, без изменения карточки.
    if (/токар/.test(name)) kinds.add(/чпу/.test(name) ? 'cnc' : 'lathe');
    else if (/фрезер|ферезер/.test(name)) kinds.add('milling');
    else if (/свар/.test(name)) kinds.add('welding');
    else if (/резка|рубка/.test(name)) kinds.add('cutting');
    else if (/сборк/.test(name)) kinds.add('assembly');
    else if (/комплектац|склад/.test(name)) kinds.add('storage');
  }

  // Общий токарный станок и токарный ЧПУ — один вид обработки, показываем более конкретный ЧПУ.
  if (kinds.size === 2 && kinds.has('cnc') && kinds.has('lathe')) return 'cnc';

  return kinds.size === 1 ? [...kinds][0] : 'generic';
};
