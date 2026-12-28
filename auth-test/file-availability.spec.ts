// @vitest-environment node

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import useFile from '@/extensions/file/use-file';

const auth = vi.hoisted(() => ({ getAuth: { id: 7 }, _sessionRevision: 0 }));

vi.mock('@/stores/auth', () => ({ useAuthStore: () => auth }));
vi.mock('@/utils/development-services', () => ({
  IS_FILE_SERVICE_ENABLED: true
}));
vi.mock('@/utils/path', () => ({
  PATH_TO_FILE_CDN: 'https://local.test/dev-erp-api/api/s3/sep-local/',
  PATH_TO_FILE_STORAGE: 'https://storage.test/s3/sep-local/'
}));

const read = 'https://local.test/dev-erp-api/api/s3/';
const request = vi.fn<(input: Request) => Promise<Response>>();

/** Разные документы остаются независимыми в кеше успешных проверок. */
function file(index: number): string {
  return '03a91a82-19ff-44d4-9459-' + String(index).padStart(12, '0') + '.pdf';
}

/** Имитирует защищённый ответ о размере без передачи содержимого. */
function head(type: string): Response {
  return new Response(null, {
    headers: { 'Content-Type': type, 'Content-Length': '123' }
  });
}

describe('Открытие вложения через защищённый маршрут СЭП', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    auth.getAuth.id = 7;
    auth._sessionRevision++;
    request.mockReset();
    vi.stubGlobal('fetch', request);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('проверяет доступный документ отдельно при сбое общего запроса', async (): Promise<void> => {
    const path = file(1);
    const target = read + 'sep-local/' + path;
    request
      .mockResolvedValueOnce(
        Response.json({ message: 'Нет связи' }, { status: 503 })
      )
      .mockResolvedValueOnce(head('application/pdf'));

    await expect(useFile().getLoadFile(path, 'pdf')).resolves.toBe(target);
    expect(
      request.mock.calls.map(([r]) => [r.method, r.url, r.credentials])
    ).toEqual([
      ['POST', read + 'availability', 'include'],
      ['HEAD', target, 'include']
    ]);
  });

  it('получает размер отдельно после тайм-аута', async (): Promise<void> => {
    request
      .mockRejectedValueOnce(new DOMException('Нет ответа', 'TimeoutError'))
      .mockResolvedValueOnce(head('application/pdf'));

    await expect(useFile().getFileSize(file(2))).resolves.toBe(123);
    expect(request.mock.calls.map(([r]) => r.method)).toEqual(['POST', 'HEAD']);
  });

  it('отклоняет страницу ошибки вместо документа', async (): Promise<void> => {
    request
      .mockRejectedValueOnce(new TypeError('Нет связи'))
      .mockResolvedValueOnce(head('text/html'));

    await expect(useFile().getLoadFile(file(3), 'pdf')).resolves.toBeNull();
    expect(request).toHaveBeenCalledTimes(2);
  });

  it('не запрашивает отсутствующий файл повторно', async (): Promise<void> => {
    const key = file(4);
    request.mockResolvedValueOnce(Response.json([{ key, state: 'missing' }]));

    await expect(useFile().getLoadFile(key, 'pdf')).resolves.toBeNull();
    expect(request).toHaveBeenCalledTimes(1);
  });

  it.each([401, 403, 429])('останавливается при ответе %i', async status => {
    request.mockResolvedValueOnce(
      Response.json({ message: 'Запрос отклонён' }, { status })
    );

    await expect(useFile().getLoadFile(file(status), 'pdf')).rejects.toThrow(
      'недоступно'
    );
    expect(request).toHaveBeenCalledTimes(1);
  });

  it.each([400, 401, 403, 429])(
    'сохраняет отказ %i даже при повреждённом тексте ошибки',
    async status => {
      request
        .mockResolvedValueOnce(
          new Response('{', {
            status,
            headers: { 'Content-Type': 'application/json' }
          })
        )
        .mockResolvedValueOnce(head('application/pdf'));

      const files = useFile();
      const key = file(status);

      await expect(files.getLoadFile(key, 'pdf')).rejects.toThrow('недоступно');
      expect(files.getCachedFileUrl(key, 'pdf')).toBeNull();
      expect(request).toHaveBeenCalledTimes(1);
    }
  );

  it.each([404, 503])(
    'проверяет файл отдельно при сбое маршрута %i с повреждённым ответом',
    async status => {
      request
        .mockResolvedValueOnce(
          new Response('{', {
            status,
            headers: { 'Content-Type': 'application/json' }
          })
        )
        .mockResolvedValueOnce(head('application/pdf'));

      await expect(useFile().getFileSize(file(status))).resolves.toBe(123);
      expect(request.mock.calls.map(([r]) => r.method)).toEqual([
        'POST',
        'HEAD'
      ]);
    }
  );

  it.each([
    'объект',
    'повреждённый JSON',
    'обрыв тела',
    'пустая порция',
    'нет типа'
  ])(
    'проверяет файл на защищённом маршруте, если в ответе %s',
    async reason => {
      const key = file(6);
      const target = read + 'sep-local/' + key;
      request.mockImplementationOnce(async (): Promise<Response> => {
        if (reason === 'объект') return Response.json({ files: [] });
        if (reason === 'обрыв тела')
          throw new DOMException('Нет ответа', 'AbortError');
        if (reason === 'пустая порция') return Response.json([]);
        if (reason === 'нет типа')
          return Response.json([{ key, state: 'available', size: 123 }]);

        return new Response('[{', {
          headers: { 'Content-Type': 'application/json' }
        });
      });
      request.mockResolvedValueOnce(head('application/pdf'));

      await expect(useFile().getLoadFile(key, 'pdf')).resolves.toBe(target);
      expect(request.mock.calls.map(([r]) => [r.method, r.url])).toEqual([
        ['POST', read + 'availability'],
        ['HEAD', target]
      ]);
    }
  );

  it('отдельно проверяет только испорченную строку одной порции', async (): Promise<void> => {
    const files = useFile();
    request
      .mockResolvedValueOnce(
        Response.json([
          { key: file(7), state: 'missing' },
          null,
          { key: file(8), state: 'unavailable' },
          {
            key: file(9),
            state: 'available',
            size: 'bad',
            contentType: 'image/png'
          }
        ])
      )
      .mockResolvedValueOnce(head('image/png'));

    const results = await Promise.allSettled(
      [7, 8, 9].map(index => files.getLoadFile(file(index), 'img'))
    );

    expect(results[0]).toEqual({ status: 'fulfilled', value: null });
    expect(results[1].status).toBe('rejected');
    expect(results[2]).toEqual({
      status: 'fulfilled',
      value: read + 'sep-local/' + file(9)
    });
    expect(request.mock.calls.map(([r]) => [r.method, r.url])).toEqual([
      ['POST', read + 'availability'],
      ['HEAD', read + 'sep-local/' + file(9)]
    ]);
  });

  it.each(['смена сотрудника', 'повторный вход'])(
    'сбрасывает результат проверки адреса и размера при смене сеанса (%s)',
    async change => {
      const key = file(10);
      const target = read + 'sep-local/' + key;
      const files = useFile();
      request.mockResolvedValueOnce(
        Response.json([
          { key, state: 'available', size: 123, contentType: 'application/pdf' }
        ])
      );

      const [url, size] = await Promise.all([
        files.getLoadFile(key, 'pdf'),
        files.getFileSize(key)
      ]);
      expect([url, size]).toEqual([target, 123]);
      expect(files.getCachedFileUrl(key, 'pdf')).toBe(target);
      expect(files.getCachedFileSize(key)).toBe(123);
      expect(request).toHaveBeenCalledTimes(1);

      if (change === 'смена сотрудника') auth.getAuth.id++;
      else auth._sessionRevision++;

      expect(files.getCachedFileUrl(key, 'pdf')).toBeNull();
      expect(files.getCachedFileSize(key)).toBeNull();
      request.mockResolvedValueOnce(Response.json({}, { status: 403 }));
      await expect(files.getLoadFile(key, 'pdf')).rejects.toThrow('недоступно');
      expect(request).toHaveBeenCalledTimes(2);
    }
  );

  it('не отдаёт старое изображение новому сеансу', async (): Promise<void> => {
    const path = file(11).replace('.pdf', '.png');
    const files = useFile();
    request.mockResolvedValueOnce(
      new Response('image', { headers: { 'Content-Type': 'image/png' } })
    );
    const blob = await files.getImageBlob(path);

    expect(blob?.size).toBe(5);
    expect(files.getCachedImageBlob(path)).toBe(blob);
    auth._sessionRevision++;
    expect(files.getCachedImageBlob(path)).toBeNull();

    request.mockResolvedValueOnce(Response.json({}, { status: 403 }));
    await expect(files.getImageBlob(path)).resolves.toBeNull();
    expect(request).toHaveBeenCalledTimes(2);
  });

  it('не переносит запоздалый ответ одиночного запроса на новый вход', async (): Promise<void> => {
    const files = useFile();
    request
      .mockResolvedValueOnce(Response.json({}, { status: 502 }))
      .mockImplementationOnce(async (): Promise<Response> => {
        auth._sessionRevision++;

        return head('application/pdf');
      });

    await expect(files.getLoadFile(file(12), 'pdf')).resolves.toBeNull();
    expect(files.getCachedFileUrl(file(12), 'pdf')).toBeNull();
    expect(request).toHaveBeenCalledTimes(2);
  });

  it.each(['missing', 'unavailable'])(
    'учитывает явный ответ %s при повторе ключей в разном порядке',
    async state => {
      const a = file(13);
      const b = file(14);
      const info = {
        state: 'available',
        size: 123,
        contentType: 'application/pdf'
      };
      request.mockResolvedValueOnce(
        Response.json([
          { key: a, state },
          { key: b, ...info },
          { key: b, state },
          { key: a, ...info }
        ])
      );

      const files = useFile();
      await expect(
        Promise.all([files.getFileSize(a), files.getFileSize(b)])
      ).resolves.toEqual([null, null]);
      expect(request).toHaveBeenCalledTimes(1);
    }
  );

  it('отменяет отдельную проверку старых путей при повторном входе', async (): Promise<void> => {
    const files = useFile();
    const path = 'legacy/report.pdf';
    request.mockImplementation(
      async (): Promise<Response> => head('application/pdf')
    );

    const url = files.getLoadFile(path, 'pdf');
    const size = files.getFileSize(path);
    auth._sessionRevision++;

    await expect(Promise.all([url, size])).resolves.toEqual([null, null]);
    expect(request).not.toHaveBeenCalled();
    await expect(files.getFileSize(path)).resolves.toBe(123);
    expect(request).toHaveBeenCalledTimes(1);
  });

  it('не заменяет результат нового сеанса запоздавшим ответом на запрос изображения', async (): Promise<void> => {
    const path = file(15).replace('.pdf', '.png');
    const files = useFile();
    const headers = { 'Content-Type': 'image/png' };
    let finish: (value: Response) => void = (): void => {
      throw new Error('Нет отложенного запроса');
    };

    const delayed = new Promise<Response>(resolve => {
      finish = resolve;
    });
    request
      .mockReturnValueOnce(delayed)
      .mockResolvedValueOnce(new Response('new', { headers }));

    const first = files.getImageBlob(path);
    auth._sessionRevision++;
    const second = await files.getImageBlob(path);
    expect(await second?.text()).toBe('new');

    finish(new Response('old', { headers }));
    await expect(first).resolves.toBeNull();
    expect(files.getCachedImageBlob(path)).toBe(second);
    expect(request).toHaveBeenCalledTimes(2);
  });

  it('не повторяет запрос при смене сессии во время сбоя', async (): Promise<void> => {
    request.mockImplementationOnce(async () => {
      auth._sessionRevision++;
      throw new TypeError('Нет связи');
    });

    await expect(useFile().getLoadFile(file(5), 'pdf')).rejects.toThrow(
      'недоступно'
    );
    expect(request).toHaveBeenCalledTimes(1);
  });
});
