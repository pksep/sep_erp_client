import { BadgesTypeEnum } from '@pksep/yui';

// Цвета, которые сохранялись штатной палитрой проекта, включая прежние токены.
const TAG_COLOR_PALETTES: Readonly<Record<string, string>> = {
  '--neutral-text': 'default',
  '--neutral-textLight': 'default',
  '--tag-pink': 'pink',
  '--tag-pinkLight': 'pink',
  '#fe3a8b': 'pink',
  '#fedae9': 'pink',
  '--tag-purple': 'purple',
  '--tag-purpleLight': 'purple',
  '#793aff': 'purple',
  '#d8c8ff': 'purple',
  '--text-brand': 'blue',
  '--surface-overlay': 'blue',
  '#548cf6': 'blue',
  '#407bff': 'blue',
  '#d6e4ff': 'blue',
  '--tag-blue': 'blueLight',
  '--tag-blueLight': 'blueLight',
  '#3ad8ff': 'blueLight',
  '#c8f8ff': 'blueLight',
  '--semantic-success': 'green',
  '--table-green': 'green',
  '#0fbe3f': 'green',
  '#d8f2da': 'green',
  '--tag-orange': 'orangeLight',
  '#ffcc00': 'orangeLight',
  '--table-avaActive': 'orange',
  '#ffb833': 'orange',
  '#ffebc1': 'orange',
  '--semantic-error': 'redLight',
  '#ff6868': 'redLight',
  '#ffefee': 'redLight',
  '--table-banActive': 'red',
  '#f42c2b': 'red',
  '#ffd3ca': 'red'
};

const TAG_BADGE_TYPES: Readonly<Record<string, BadgesTypeEnum>> = {
  default: BadgesTypeEnum.default,
  pink: BadgesTypeEnum.pink,
  purple: BadgesTypeEnum.violet,
  blue: BadgesTypeEnum.blue,
  blueLight: BadgesTypeEnum.lightBlue,
  green: BadgesTypeEnum.green,
  orange: BadgesTypeEnum.orange,
  orangeLight: BadgesTypeEnum.yellow,
  red: BadgesTypeEnum.red,
  redLight: BadgesTypeEnum.red
};

/** Сопоставляет сохранённый цвет тега только встроенным вариантам YBadges. */
export function getTaskTagBadgeType(savedColor: string): BadgesTypeEnum {
  // Резервный цвет в var() не влияет на выбранный оттенок палитры.
  const token = savedColor.match(/^\s*var\(\s*(--[\w-]+)/)?.[1];
  const color = token ?? savedColor.trim().toLowerCase();
  const palette =
    TAG_COLOR_PALETTES[color] ??
    color.match(
      /^--tag-(pink|purple|blue|blueLight|green|orange|orangeLight|red|redLight)-(?:text|bg)$/
    )?.[1];

  // Для неизвестного цвета используем стандартный вид без CSS-переопределений.
  return TAG_BADGE_TYPES[palette ?? 'default'] ?? BadgesTypeEnum.default;
}
