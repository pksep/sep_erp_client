export const defaultArea = 'СЭП';

export const serviceAreas = {
  sep_erp_client: defaultArea,
  sep_erp_server: defaultArea,
  'crm-server': 'CRM',
  board_server: 'Доска задач',
  'knowledge-base': 'База знаний',
  'sep-calendar': 'Календарь',
  notifications: 'Уведомления',
  comments: 'Комментарии',
  'sep-auth': 'Авторизация'
};

const areas = [...new Set(Object.values(serviceAreas))];

/**
 * Распознаёт название раздела в начале пункта. Двоеточия внутри описания сохраняются.
 * @param {string} line
 * @returns {{ area: string | undefined, text: string }}
 */
export function splitReleaseNote(line) {
  const separator = line.indexOf(':');
  const prefix = separator < 0 ? '' : line.slice(0, separator).trim().toLowerCase();
  const area = areas.find(title => title.toLowerCase() === prefix);

  return { area, text: (area ? line.slice(separator + 1) : line).trim() };
}

/**
 * Собирает непустые разделы в порядке первого упоминания, включая выпуски старого формата.
 * @param {string[]} notes
 * @returns {{ title: string, notes: string[] }[]}
 */
export function releaseSections(notes) {
  const sections = new Map();

  for (const line of notes) {
    const { area, text } = splitReleaseNote(line);
    if (!text) continue;

    const title = area ?? defaultArea;
    if (!sections.has(title)) sections.set(title, new Set());
    sections.get(title).add(text);
  }

  return Array.from(sections, ([title, items]) => ({ title, notes: [...items] }));
}
