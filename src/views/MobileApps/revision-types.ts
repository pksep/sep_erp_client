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

export const revisionActions = {
  'write-off': 'Списать',
  increase: 'Увеличить'
};

/** Обычная ссылка и неизвестное действие открывают форму в режиме списания. */
export function revisionAction(value: unknown): keyof typeof revisionActions {
  return value === 'increase' ? 'increase' : 'write-off';
}

/** Старые ссылки с одним номером открывают материал. */
export function revisionType(value: unknown): RevisionEntityTypes | undefined {
  return Object.values(RevisionEntityTypes).find(type => type === value);
}
