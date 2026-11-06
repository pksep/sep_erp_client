// Сохранённые цвета штатной палитры используют прежние имена токенов.
const COLUMN_HEADER_BACKGROUNDS: Readonly<Record<string, string>> = {
  '--neutral-text': 'var(--taskboard-gray-bg)',
  '--tag-pink': 'var(--taskboard-pinkLight-bg)',
  '--tag-purple': 'var(--taskboard-purpleLight-bg)',
  '--text-brand': 'var(--taskboard-blue-bg)',
  '--tag-blue': 'var(--taskboard-blueLight-bg)',
  '--semantic-success': 'var(--taskboard-green-bg)',
  '--tag-orange': 'var(--taskboard-orangeLight-bg)',
  '--semantic-error': 'var(--taskboard-red-bg)',
  '--neutral-textLight': 'var(--taskboard-gray-bg)',
  '--tag-pinkLight': 'var(--taskboard-pinkLight-bg)',
  '--tag-purpleLight': 'var(--taskboard-purpleLight-bg)',
  '--surface-overlay': 'var(--taskboard-blue-bg)',
  '--tag-blueLight': 'var(--taskboard-blueLight-bg)',
  '--table-green': 'var(--taskboard-green-bg)',
  '--table-avaActive': 'var(--taskboard-orangeLight-bg)',
  '--table-banActive': 'var(--taskboard-red-bg)'
};

/** Подбирает фон заголовка списка без изменения сохранённого цвета колонки. */
export function getColumnHeaderBackground(
  color: string | null | undefined
): string {
  // Сопоставляем имя токена независимо от записанного в CSS резервного цвета.
  const token = color?.match(/^\s*var\(\s*(--[\w-]+)/)?.[1];
  const background = token ? COLUMN_HEADER_BACKGROUNDS[token] : undefined;

  // Произвольные старые CSS-цвета смягчаем на семантической поверхности темы.
  return (
    background ??
    (color
      ? `color-mix(in srgb, ${color} 15%, var(--surface-overlay))`
      : 'var(--surface-overlay)')
  );
}
