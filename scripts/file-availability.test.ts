import { HttpError } from '@pksep/reqi';
import { describe, expect, it } from 'bun:test';
import { createFileAvailability } from '../src/extensions/file/file-availability';
import type { FileAvailability } from '../src/stores/interface/file-availability';

const root = 'https://local.test/dev-erp-api/api/s3/sep-local/';

/** Генерирует разные имена тестовых объектов без файлов на диске. */
function key(index: number): string {
  return (
    '03a91a82-19ff-44d4-9459-' + String(index).padStart(12, '0') + '.sldprt'
  );
}

describe('Групповая проверка файлов карточки', (): void => {
  it('объединяет повторы и сохраняет соответствие при обратном порядке', async (): Promise<void> => {
    const calls: string[][] = [];
    const queue = createFileAvailability(
      root,
      () => 'one',
      async (bucket, keys) => {
        expect(bucket).toBe('sep-local');
        calls.push(keys);

        return keys
          .map(
            (name): FileAvailability =>
              name === key(1)
                ? { key: name, state: 'missing' }
                : {
                    key: name,
                    state: 'available',
                    size: 0,
                    contentType: 'application/octet-stream'
                  }
          )
          .reverse();
      }
    );
    const files = Array.from({ length: 38 }, (_, index) =>
      queue.check(root + key(index))
    );
    files.push(queue.check(root + key(1)));

    const result = await Promise.all(files);

    expect(calls.map(items => items.length)).toEqual([32, 6]);
    expect(result[0]).toMatchObject({ state: 'available', size: 0 });
    expect(result[1]).toEqual({ key: key(1), state: 'missing' });
    expect(result.at(-1)).toEqual(result[1]);
    expect(result[32]?.key).toBe(key(32));
  });

  it('повторяет запрос после восстановления хранилища', async (): Promise<void> => {
    let calls = 0;
    const queue = createFileAvailability(
      root,
      () => 'one',
      async (_bucket, [key]) => {
        calls++;
        if (calls === 1) throw new Error('Недоступно');
        if (calls === 2) return [{ key, state: 'missing' }];

        return [
          { key, state: 'available', size: 64, contentType: 'application/pdf' }
        ];
      }
    );

    expect((await queue.check(root + key(1)))?.state).toBe('unavailable');
    expect((await queue.check(root + key(1)))?.state).toBe('missing');
    expect((await queue.check(root + key(1)))?.state).toBe('available');
  });

  it('не отправляет ссылки из других источников и пути истории', async (): Promise<void> => {
    const queue = createFileAvailability(
      root,
      () => 'one',
      async () => {
        throw new Error('Лишний запрос');
      }
    );

    for (const link of [
      'https://outside.test/' + key(1),
      'file:///doc',
      'blob:test',
      'data:image/png;base64,AA==',
      root + 'photo-search-history/' + key(1),
      root + key(1) + '?signed',
      root + '/' + key(1),
      root + 'legacy.jpg'
    ])
      expect(await queue.check(link)).toBeUndefined();
  });

  it('игнорирует ответ предыдущей сессии', async (): Promise<void> => {
    let owner = 'first';
    const queue = createFileAvailability(
      root,
      () => owner,
      async (_bucket, [key]) => {
        owner = 'second';

        return [
          { key, state: 'available', size: 12, contentType: 'image/jpeg' }
        ];
      }
    );

    expect((await queue.check(root + key(0)))?.state).toBe('unavailable');
    expect((await queue.check(root + key(0)))?.state).toBe('available');
  });

  it.each([404, 502, 503])(
    'при ошибке группового маршрута %i оставляет штатное чтение',
    async status => {
      const queue = createFileAvailability(
        root,
        () => 'one',
        async () => {
          throw new HttpError(status, 'Нет ответа');
        }
      );

      expect(await queue.check(root + key(4))).toBeUndefined();
    }
  );

  it.each([401, 403, 429])(
    'не переходит к отдельному запросу при ответе %i',
    async status => {
      const queue = createFileAvailability(
        root,
        () => 'one',
        async () => {
          throw new HttpError(status, 'Запрос отклонён');
        }
      );

      expect((await queue.check(root + key(4)))?.state).toBe('unavailable');
    }
  );

  it('не начинает отдельный запрос за другую сессию при сетевом сбое', async (): Promise<void> => {
    let owner = 'one';
    const queue = createFileAvailability(
      root,
      () => owner,
      async () => {
        owner = 'two';
        throw new TypeError('Ошибка сети');
      }
    );

    expect((await queue.check(root + key(4)))?.state).toBe('unavailable');
    expect(await queue.check(root + key(4))).toBeUndefined();
  });

  it('при превышении времени ожидания использует обычную проверку', async (): Promise<void> => {
    const queue = createFileAvailability(
      root,
      () => 'one',
      async () => {
        throw new DOMException('Нет ответа', 'TimeoutError');
      }
    );

    expect(await queue.check(root + key(4))).toBeUndefined();
  });
});
