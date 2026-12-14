import { describe, expect, it } from 'bun:test';
import { spawnSync } from 'node:child_process';
import { parseUserDate } from '../src/components/Users/extensions/parse-user-date';

describe('даты профиля', (): void => {
  it.each([
    ['14.12.1990', 14, 12, 1990],
    ['1990-12-14', 14, 12, 1990],
    ['1990-12-14T00:00:00+05:00', 14, 12, 1990],
    ['1990/12/14', 14, 12, 1990],
    ['14/12/1990', 14, 12, 1990],
    ['12/14/1990', 14, 12, 1990],
    ['07/12/1990', 12, 7, 1990],
    ['29.02.2024', 29, 2, 2024]
  ])('читает сохранённое значение %s', (value, day, month, year): void => {
    expect(parseUserDate(value)).toEqual(new Date(year, month - 1, day));
  });

  it.each([null, '', 'Und NaN, NaN', '29.02.2023', '2023-02-31'])(
    'показывает пустой календарь для %s',
    (value): void => {
      expect(parseUserDate(value)).toBeNull();
    }
  );

  it.each(['America/Los_Angeles', 'Asia/Yekaterinburg'])(
    'сохраняет и повторно открывает тот же день в %s',
    (timeZone): void => {
      // Отдельный процесс задаёт пояс до создания первого календарного дня.
      const result = spawnSync(
        process.execPath,
        [
          '-e',
          `import { JSDOM } from 'jsdom';
          import { parseUserDate } from './src/components/Users/extensions/parse-user-date';
          globalThis.document = new JSDOM('').window.document;
          const { getLocalDate } = await import('./src/utils/date/date-to-locale');
          const saved = getLocalDate(new Date(1990, 11, 14));
          const reopened = parseUserDate(saved);
          console.log(JSON.stringify([saved, reopened?.getDate(), getLocalDate(reopened)]));`
        ],
        {
          cwd: new URL('..', import.meta.url),
          env: { ...process.env, TZ: timeZone },
          encoding: 'utf8',
          timeout: 10000
        }
      );

      expect(result.error).toBeUndefined();
      expect(result.status).toBe(0);
      expect(JSON.parse(result.stdout)).toEqual([
        '14.12.1990',
        14,
        '14.12.1990'
      ]);
    }
  );
});
