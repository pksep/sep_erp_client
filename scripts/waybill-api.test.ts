import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  mock,
  spyOn
} from 'bun:test';
import { Reqi } from '@pksep/reqi';
import {
  CreateWaybillDtoZodType,
  QueueStatusEnum,
  WaybilTypeComingEnums
} from '@pksep/zod-shared';

mock.module('../src/utils/api/server-api', () => ({
  default: new Reqi('http://erp.test/api')
}));

const { default: useWaybill } = await import('../src/api/waybill');
const { createWaybill } = useWaybill();
const requests: Request[] = [];
const dto: CreateWaybillDtoZodType = {
  description: 'Приход из производства',
  typeComing: WaybilTypeComingEnums.cbed,
  companyId: null,
  documentsIds: [17],
  productList: []
};
const createdWaybill = { id: 71, name: 'Накладная № 71' };
const fullWaybill = {
  ...createdWaybill,
  description: dto.description,
  type_сoming: dto.typeComing,
  documents: [],
  waybill_product: []
};
let createStatus = 200;
let readStatus = 200;
let missingWaybill = false;
let invalidQueueResponse = false;

beforeEach(() => {
  requests.length = 0;
  createStatus = 200;
  readStatus = 200;
  missingWaybill = false;
  invalidQueueResponse = false;

  // Настоящий HTTP-клиент получает ответы очереди и чтения полной карточки.
  spyOn(globalThis, 'fetch').mockImplementation(async input => {
    const request = input instanceof Request ? input : new Request(input);
    requests.push(request);

    if (request.method === 'POST') {
      return Response.json(
        invalidQueueResponse
          ? 'Некорректный ответ'
          : {
              status: QueueStatusEnum.completed,
              data: createdWaybill,
              message: 'Создание накладной',
              timestamp: '2026-10-27T00:00:00.000Z'
            },
        { status: createStatus }
      );
    }

    return Response.json(missingWaybill ? null : fullWaybill, {
      status: readStatus
    });
  });
});

afterEach(() => {
  mock.restore();
});

describe('создание накладной без Pinia', () => {
  it('передаёт исходный DTO и возвращает полную карточку после ответа очереди', async (): Promise<void> => {
    const result = await createWaybill(dto);

    expect(result).toEqual(fullWaybill);
    expect(requests.map(request => [request.method, request.url])).toEqual([
      ['POST', 'http://erp.test/api/waybill/create'],
      ['GET', 'http://erp.test/api/waybill/71']
    ]);
    expect(await requests[0].json()).toEqual(dto);
  });

  it('не запрашивает карточку после ошибки создания', async (): Promise<void> => {
    createStatus = 409;

    await expect(createWaybill(dto)).rejects.toThrow();

    expect(requests.map(request => request.method)).toEqual(['POST']);
  });

  it('не повторяет создание при ошибке загрузки карточки', async (): Promise<void> => {
    readStatus = 503;

    await expect(createWaybill(dto)).rejects.toThrow();

    expect(requests.map(request => request.method)).toEqual(['POST', 'GET']);
  });

  it('не запрашивает карточку при некорректном ответе очереди', async (): Promise<void> => {
    invalidQueueResponse = true;

    await expect(createWaybill(dto)).rejects.toThrow(TypeError);

    expect(requests.map(request => request.method)).toEqual(['POST']);
  });

  it('сохраняет null при отсутствии созданной карточки', async (): Promise<void> => {
    missingWaybill = true;

    expect(await createWaybill(dto)).toBeNull();
    expect(requests).toHaveLength(2);
  });
});
