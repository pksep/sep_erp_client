import { describe, expect, it } from 'bun:test';
import { spawnSync } from 'node:child_process';
import { JSDOM } from 'jsdom';

const originalDocument = globalThis.document;
globalThis.document = new JSDOM('').window.document;

// Модуль локальных дат использует настройки языка страницы при импорте.
const { formatActionDates } = await import(
  '../src/utils/date/format-action-dates'
);
const { removeTagOverContent } = await import(
  '../src/utils/strings/remove-tag-over-content'
);
globalThis.document = originalDocument;

const historyText =
  'Установка начала работ производственных заданий: ' +
  'было "<time datetime="2026-11-20T05:00:00.000Z">2026-11-20T05:00:00.000Z</time>", ' +
  'стало "<time datetime="2026-11-23T05:00:00.000Z">2026-11-23T05:00:00.000Z</time>"';

/** Изолирует пояс процесса, так как Intl кеширует локальные форматтеры дат. */
const formatInTimeZone = (text: string, timeZone: string): string => {
  // Проверяем настоящую утилиту и стандартный Intl, не подменяя расчёт смещения.
  const result = spawnSync(
    process.execPath,
    [
      '-e',
      `import { JSDOM } from 'jsdom';
      globalThis.document = new JSDOM('').window.document;
      const { formatActionDates } = await import('./src/utils/date/format-action-dates');
      process.stdout.write(formatActionDates(await Bun.stdin.text()));`
    ],
    {
      cwd: new URL('..', import.meta.url),
      env: { ...process.env, TZ: timeZone },
      input: text,
      encoding: 'utf8',
      timeout: 10000
    }
  );

  expect(result.error).toBeUndefined();
  expect(result.status).toBe(0);

  return result.stdout;
};

describe('action history dates', (): void => {
  it.each([
    ['UTC', '05:00:00'],
    ['Europe/Moscow', '08:00:00'],
    ['Asia/Yekaterinburg', '10:00:00'],
    ['America/New_York', '00:00:00']
  ])('shows the reader time in %s', (timeZone, time): void => {
    expect(formatInTimeZone(historyText, timeZone)).toBe(
      `Установка начала работ производственных заданий: было "20.11.2026 ${time}", стало "23.11.2026 ${time}"`
    );
  });

  it('restores the local day and year around midnight', (): void => {
    expect(
      formatInTimeZone(
        'Стало "<time datetime="2026-12-31T22:00:00.000Z">2026-12-31T22:00:00.000Z</time>"',
        'Europe/Moscow'
      )
    ).toBe('Стало "01.01.2027 01:00:00"');
  });

  it('uses the offset at the date of the change, including daylight saving', (): void => {
    expect(
      formatInTimeZone(
        '<time datetime="2026-07-01T05:00:00.000Z">2026-07-01T05:00:00.000Z</time>',
        'America/New_York'
      )
    ).toBe('01.07.2026 01:00:00');
  });

  it('keeps entity links and formats dates before stripping tags in the action chain', (): void => {
    const link = '<mark data-key=":user#10">Иванов</mark>';
    const formatted = formatInTimeZone(
      `${link}: ${historyText}`,
      'Europe/Moscow'
    );

    expect(formatted).toContain(link);
    expect(removeTagOverContent(formatted)).toBe(
      'Иванов: Установка начала работ производственных заданий: ' +
        'было "20.11.2026 08:00:00", стало "23.11.2026 08:00:00"'
    );
    expect(formatActionDates(formatted)).toBe(formatted);
  });

  it.each([
    '',
    'Начало работ: было "20.11.2026 05:00:00", стало "23.11.2026 05:00:00"',
    'Начало работ: было "не заполнено", стало "не заполнено"',
    'Комментарий: 2026-11-23T05:00:00.000Z',
    '<mark data-key="2026-11-23T05:00:00.000Z">Ссылка</mark>',
    '<time datetime="2026-99-23T05:00:00.000Z">Повреждённая дата</time>',
    '<time datetime="2026-11-23T05:00:00">Дата без пояса</time>'
  ])('preserves unmarked, legacy and invalid values: %s', (text): void => {
    expect(formatActionDates(text)).toBe(text);
  });
});
