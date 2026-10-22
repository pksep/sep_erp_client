import type { TColumnStatus } from '../interface/column-status';

export const COLUMN_STATUS_OPTIONS = [
  {
    value: 'queued',
    label: 'В очереди',
    type: 'orange',
    background: 'var(--tag-orange-bg, #FFEBC1)'
  },
  {
    value: 'in_progress',
    label: 'В работе',
    type: 'blue',
    background: 'var(--tag-blue-bg, #D6E4FF)'
  },
  {
    value: 'completed',
    label: 'Завершено',
    type: 'green',
    background: 'var(--tag-green-bg, #D8F2DA)'
  },
  {
    value: 'in_review',
    label: 'На проверке',
    type: 'violet',
    background: 'var(--tag-violet-bg, #E8DFFF)'
  },
  {
    value: 'archived',
    label: 'Архив',
    type: 'disabled',
    background: 'var(--surface-disabled, #E7E7E7)'
  }
] as const;

/** Нормализует сохранённый статус; старые колонки остаются без выбранного статуса. */
export function normalizeColumnStatus(value: unknown): TColumnStatus | null {
  return (
    COLUMN_STATUS_OPTIONS.find(option => option.value === value)?.value ?? null
  );
}

/** Использует те же цветовые токены, что и стандартные теги статусов. */
export function getColumnStatusBackground(
  status: TColumnStatus | null
): string {
  return (
    COLUMN_STATUS_OPTIONS.find(option => option.value === status)?.background ??
    'var(--surface-disabled, #E7E7E7)'
  );
}
