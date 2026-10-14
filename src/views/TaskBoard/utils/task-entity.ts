import type { ITaskEntity } from '../interface/task-entity';

/** Оставляет только один допустимый объект из стандартного выбора базы продукции. */
export function normalizeTaskEntity(value: unknown): ITaskEntity | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const item = value as Record<string, unknown>;
  if (
    !['product', 'cbed', 'detal'].includes(String(item.type)) ||
    typeof item.id !== 'number' ||
    !Number.isSafeInteger(item.id) ||
    item.id <= 0 ||
    typeof item.name !== 'string' ||
    !item.name.trim() ||
    item.name.length > 512 ||
    (item.designation !== undefined && typeof item.designation !== 'string') ||
    (typeof item.designation === 'string' && item.designation.length > 512)
  )
    return null;

  return {
    type: item.type as ITaskEntity['type'],
    id: item.id,
    name: item.name.trim(),
    designation:
      typeof item.designation === 'string' ? item.designation.trim() : ''
  };
}

/** Даёт одинаковую подпись в атрибуте, подсказке и истории изменений. */
export function taskEntityLabel(entity: ITaskEntity | null): string {
  if (!entity) return 'Не выбрана';
  const type = { product: 'Изделие', cbed: 'Сборка', detal: 'Деталь' }[
    entity.type
  ];

  return `${type}: ${[entity.designation, entity.name].filter(Boolean).join(' ')}`;
}
