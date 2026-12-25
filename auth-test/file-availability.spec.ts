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
