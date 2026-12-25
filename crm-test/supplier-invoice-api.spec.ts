import { beforeEach, expect, it, vi } from 'vitest';
import { ClientError, ServerError } from '@pksep/reqi';
import useWaybill from '@/api/waybill';
import { ApiFetchError } from '@/utils/api/error-interceptor';
import { API_ERROR_MESSAGES } from '@/utils/constants/api-error-messages';

const api = vi.hoisted(() => ({ post: vi.fn() }));
vi.mock('@/utils/api/server-api', () => ({ default: api }));

beforeEach((): void => {
  api.post.mockReset();
});

it.each([
  [
    new ServerError(504, API_ERROR_MESSAGES.SAVE_RESULT_UNKNOWN),
    'Истекло время ожидания распознавания. Попробуйте ещё раз.'
  ],
  [
    new ServerError(500, API_ERROR_MESSAGES.SAVE_RESULT_UNKNOWN),
    'Не удалось распознать документ. Попробуйте ещё раз.'
  ],
  [
    new ApiFetchError(API_ERROR_MESSAGES.SAVE_RESULT_UNKNOWN, new TypeError()),
    API_ERROR_MESSAGES.NETWORK_ERROR
  ]
])(
  'сообщает причину сбоя запроса распознавания',
  async (error, message): Promise<void> => {
    api.post.mockRejectedValueOnce(error);
    const document = new File(['mock'], 'Счёт.jpg', { type: 'image/jpeg' });

    await expect(
      useWaybill().recognizeSupplierInvoice(document)
    ).rejects.toMatchObject({
      message,
      cause: error
    });
    expect(api.post).toHaveBeenCalledOnce();
  }
);

it('передаёт конкретную ошибку формата и принимает результат при повторной загрузке', async (): Promise<void> => {
  const error = new ClientError(
    400,
    'Не удалось прочитать изображение документа'
  );
  const result = { positions: [], skippedRows: 0 };
  api.post.mockRejectedValueOnce(error).mockResolvedValueOnce(result);
  const document = new File(['mock'], 'Счёт.jpg', { type: 'image/jpeg' });
  const { recognizeSupplierInvoice } = useWaybill();

  await expect(recognizeSupplierInvoice(document)).rejects.toBe(error);
  await expect(recognizeSupplierInvoice(document)).resolves.toEqual(result);
});
