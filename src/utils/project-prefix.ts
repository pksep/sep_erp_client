const PROJECT_PREFIX_FALLBACK = 'PRJ';
const PROJECT_PREFIX_MAX_LENGTH = 10;
const PROJECT_PREFIX_SEGMENT_LENGTH = 3;

const CYRILLIC_TO_LATIN: Record<string, string> = {
  а: 'a',
  б: 'b',
  в: 'v',
  г: 'g',
  д: 'd',
  е: 'e',
  ё: 'e',
  ж: 'zh',
  з: 'z',
  и: 'i',
  й: 'y',
  к: 'k',
  л: 'l',
  м: 'm',
  н: 'n',
  о: 'o',
  п: 'p',
  р: 'r',
  с: 's',
  т: 't',
  у: 'u',
  ф: 'f',
  х: 'kh',
  ц: 'ts',
  ч: 'ch',
  ш: 'sh',
  щ: 'shch',
  ъ: '',
  ы: 'y',
  ь: '',
  э: 'e',
  ю: 'yu',
  я: 'ya'
};

/** Транслитерирует слово и оставляет только латинские буквы. */
const transliterateProjectWord = (word: string): string =>
  Array.from(word.toLocaleLowerCase('ru-RU'))
    .map(character => CYRILLIC_TO_LATIN[character] ?? character)
    .join('')
    .replace(/[^a-z]/g, '');

/** Генерирует читаемый ключ проекта длиной от 3 до 10 латинских букв. */
export const generateProjectPrefix = (title: string): string => {
  const words = title
    .trim()
    .split(/\s+/)
    .map(transliterateProjectWord)
    .filter(Boolean);

  const generated =
    words.length > 1
      ? words.map(word => word.slice(0, PROJECT_PREFIX_SEGMENT_LENGTH)).join('')
      : words[0] || '';
  const normalized = generated
    .toUpperCase()
    .slice(0, PROJECT_PREFIX_MAX_LENGTH);

  return normalized.length >= 3
    ? normalized
    : `${normalized}${PROJECT_PREFIX_FALLBACK}`.slice(0, 3);
};

/** Преобразует номер попытки в буквенный суффикс: A, B, …, Z, AA. */
const getAlphabeticSuffix = (attempt: number): string => {
  let value = attempt;
  let suffix = '';

  while (value > 0) {
    value -= 1;
    suffix = String.fromCharCode(65 + (value % 26)) + suffix;
    value = Math.floor(value / 26);
  }

  return suffix;
};

/** Создаёт очередной уникализируемый вариант ключа без цифр. */
export const getProjectPrefixCandidate = (
  basePrefix: string,
  attempt: number
): string => {
  if (attempt <= 0) return basePrefix.slice(0, PROJECT_PREFIX_MAX_LENGTH);

  const suffix = getAlphabeticSuffix(attempt);
  const stemLength = PROJECT_PREFIX_MAX_LENGTH - suffix.length;
  return `${basePrefix.slice(0, stemLength)}${suffix}`;
};

export const PROJECT_PREFIX_MAX_ATTEMPTS = 702;
