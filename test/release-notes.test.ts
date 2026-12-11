import { describe, expect, test } from 'bun:test';
import {
  parseErpReleaseNotes,
  readErpReleaseUpdate
} from '../src/utils/release-notes';

const firstLaunch = 'erp_release_first_launch_version';
const currentVersion = 'erp_release_current_version';
const technicalRelease =
  '## v1.43.56\n\nВ сводке нет пользовательских изменений.';
const notes = [
  '# Что нового в ERP',
  '## v1.44.00\n\n- В доске можно восстановить удалённую колонку.',
  technicalRelease,
  '## v1.43.55\n\n- В комментариях появился поиск.\n\nКоммиты [abc](https://example.com).'
].join('\n\n');

/** Имитирует постоянное хранилище браузера для последовательных запусков. */
function createStorage(values: Record<string, string> = {}): {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
} {
  const entries = new Map(Object.entries(values));

  return {
    getItem: key => entries.get(key) ?? null,
    setItem: (key, value) => {
      entries.set(key, value);
    }
  };
}

describe('Что нового в ERP', () => {
  test('при первом входе сохраняет обе версии и пропускает сводку', () => {
    const storage = createStorage();

    expect(readErpReleaseUpdate(storage, notes)).toBeNull();
    expect(storage.getItem(firstLaunch)).toBe('v1.44.00');
    expect(storage.getItem(currentVersion)).toBe('v1.44.00');
  });

  test('показывает только новые выпуски и запоминает показ', () => {
    const storage = createStorage({
      [firstLaunch]: 'v1.43.54',
      [currentVersion]: 'v1.43.55'
    });

    expect(readErpReleaseUpdate(storage, notes)).toEqual({
      versionLabel: 'v1.43.55-v1.44.00',
      releases: [
        {
          version: 'v1.44.00',
          changes: ['В доске можно восстановить удалённую колонку.']
        }
      ]
    });
    expect(storage.getItem(firstLaunch)).toBe('v1.43.54');
    expect(storage.getItem(currentVersion)).toBe('v1.44.00');
    expect(readErpReleaseUpdate(storage, notes)).toBeNull();
  });

  test('сохраняет технический релиз без открытия окна', () => {
    const storage = createStorage({
      [firstLaunch]: 'v1.43.55',
      [currentVersion]: 'v1.43.55'
    });

    expect(readErpReleaseUpdate(storage, technicalRelease)).toBeNull();
    expect(storage.getItem(currentVersion)).toBe('v1.43.56');
  });

  test('не перезаписывает версию после возврата к старой сборке', () => {
    const storage = createStorage({
      [firstLaunch]: 'v1.43.55',
      [currentVersion]: 'v1.44.1'
    });

    expect(readErpReleaseUpdate(storage, notes)).toBeNull();
    expect(storage.getItem(currentVersion)).toBe('v1.44.1');
  });

  test('технические ссылки остаются только в файле релиза', () => {
    expect(parseErpReleaseNotes(notes).at(-1)?.changes).toEqual([
      'В комментариях появился поиск.'
    ]);
  });
});
