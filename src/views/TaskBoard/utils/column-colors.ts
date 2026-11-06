import { KANBAN_COLUMN_COLORS, getKanbanColumnColor } from '@pksep/erp-widgets';

// Для насыщенного цвета заголовок списка использует соответствующий фон доски.
const COLUMN_HEADER_BACKGROUNDS: Readonly<Record<string, string>> = {
  '--text-secondary': 'var(--taskboard-gray-bg)',
  '--calendar-pink-stroke': 'var(--taskboard-pinkLight-bg)',
  '--calendar-purple-stroke': 'var(--taskboard-purpleLight-bg)',
  '--calendar-link-stroke': 'var(--taskboard-blue-bg)',
  '--calendar-blue-stroke': 'var(--taskboard-blueLight-bg)',
  '--status-success': 'var(--taskboard-green-bg)',
  '--status-warning': 'var(--taskboard-orangeLight-bg)',
  '--status-error': 'var(--taskboard-red-bg)'
};

/** Подбирает фон заголовка списка без изменения сохранённого цвета колонки. */
export function getColumnHeaderBackground(
  color: string | null | undefined
): string {
  // Прежние сохранённые цвета распознаются общей палитрой без миграции данных.
  const semanticColor = getKanbanColumnColor(color ?? '');
  const token = semanticColor.match(/^\s*var\(\s*(--[\w-]+)/)?.[1];
  const background = token ? COLUMN_HEADER_BACKGROUNDS[token] : undefined;

  // Фоны нижнего ряда применяются напрямую, без повторного смешивания с темой.
  if (
    token?.startsWith('--taskboard-') &&
    KANBAN_COLUMN_COLORS.includes(semanticColor)
  ) {
    return semanticColor;
  }

  // Произвольные старые CSS-цвета смягчаем на семантической поверхности темы.
  return (
    background ??
    (color
      ? `color-mix(in srgb, ${color} 15%, var(--surface-overlay))`
      : 'var(--surface-overlay)')
  );
}
