import { RevisionEntityTypes } from '@pksep/zod-shared';

export const revisionTypeNames: Record<RevisionEntityTypes, string> = {
  material: 'Материал',
  detal: 'Деталь',
  cbed: 'Сборка',
  product: 'Изделие',
  instrument: 'Инструмент',
  equipment: 'Оборудование',
  inventary: 'Техника и инвентарь'
};

/** Старые ссылки с одним номером открывают материал. */
export function revisionType(value: unknown): RevisionEntityTypes | undefined {
  return Object.values(RevisionEntityTypes).find(type => type === value);
}
