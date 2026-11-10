// Порядок цветов соответствует двум рядам штатной палитры колонки.
export const KANBAN_COLUMN_COLORS: readonly string[] = [
  'var(--text-secondary)',
  'var(--calendar-pink-stroke)',
  'var(--calendar-purple-stroke)',
  'var(--calendar-link-stroke)',
  'var(--calendar-blue-stroke)',
  'var(--status-success)',
  'var(--status-warning)',
  'var(--status-error)',
  'var(--taskboard-gray-bg)',
  'var(--taskboard-pinkLight-bg)',
  'var(--taskboard-purpleLight-bg)',
  'var(--taskboard-blue-bg)',
  'var(--taskboard-blueLight-bg)',
  'var(--taskboard-green-bg)',
  'var(--taskboard-orangeLight-bg)',
  'var(--taskboard-red-bg)'
];

const LEGACY_COLUMN_COLOR_TOKENS: Readonly<Record<string, string>> = {
  '--neutral-text': '--text-secondary',
  '--tag-pink': '--calendar-pink-stroke',
  '--tag-purple': '--calendar-purple-stroke',
  '--text-brand': '--calendar-link-stroke',
  '--tag-blue': '--calendar-blue-stroke',
  '--semantic-success': '--status-success',
  '--tag-orange': '--status-warning',
  '--semantic-error': '--status-error',
  '--neutral-textLight': '--taskboard-gray-bg',
  '--tag-pinkLight': '--taskboard-pinkLight-bg',
  '--tag-purpleLight': '--taskboard-purpleLight-bg',
  '--surface-overlay': '--taskboard-blue-bg',
  '--tag-blueLight': '--taskboard-blueLight-bg',
  '--table-green': '--taskboard-green-bg',
  '--table-avaActive': '--taskboard-orangeLight-bg',
  '--table-banActive': '--taskboard-red-bg'
};

/** Распознаёт прежнюю палитру без изменения сохранённого цвета колонки. */
export function getKanbanColumnColor(color: string): string {
  // Имя токена сопоставляется независимо от записанного резервного цвета.
  const token = color.match(/^\s*var\(\s*(--[\w-]+)/)?.[1];
  const semanticColor = token
    ? `var(${LEGACY_COLUMN_COLOR_TOKENS[token] ?? token})`
    : color;

  // Произвольные пользовательские CSS-цвета не заменяются палитрой.
  return KANBAN_COLUMN_COLORS.includes(semanticColor) ? semanticColor : color;
}
