import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  AssembleSchema,
  AssembleKitSchema,
  AssembleStatus,
  IzdType,
  MarkStatusEnums,
  OperationSchema,
  ShipmentsSchema,
  StatusAssembleKit,
  StatusScladWorking,
  marksSchema
} from '@pksep/zod-shared';
import type {
  AssembleKitPaginateDtoZodType,
  GetAssembleByOperationPaginationDtoZodType,
  IPaginationReturnData,
  ModelAssembleKit,
  ModelComment,
  ModelMarks
} from '@pksep/zod-shared';
import type {
  IAssemblyKitRow,
  IAssemblyOperationRow
} from '@/api/interface/assemble.interface';
import { useAssemblyOperationTable } from '@/components/Assembly/extenstions/use-assembly-operation-table';
import { useAssemblyKitTable } from '@/views/Sclad/Complect/ComplectKit/composables/use-assembly-kit-table';

const api = vi.hoisted(() => ({
  fetchAssembleTypeOperationPagination: vi.fn(),
  fetchAssembleKitPagination: vi.fn()
}));

vi.mock('@/api/assemble', () => ({ default: () => api }));

/** Создаёт валидную строку с текущей операцией без запросов к серверу. */
function operationRow(
  id: number,
  shipmentDate?: string
): IAssemblyOperationRow {
  return {
    ...AssembleSchema.parse({
      id,
      number_order: String(id),
      type_izd: IzdType.cbed,
      submitted: 0,
      collected: 0,
      kolvo_shipments: 10,
      status: StatusScladWorking.performed
    }),
    shipment: shipmentDate
      ? ShipmentsSchema.parse({
          id,
          date_order: new Date('2026-10-28'),
          date_shipments: new Date(shipmentDate),
          number_order: String(id),
          kol: 10,
          base: '',
          description: '',
          productId: 1,
          buyerId: 1,
          manager_id: 1
        })
      : null,
    current: {
      ...OperationSchema.parse({
        id: 101,
        name: 1,
        full_name: 'Сборка',
        tech_process_id: 1,
        marks: []
      }),
      countCreated: 0
    }
  };
}

/** Создаёт набор для проверки локальных изменений в таблице. */
function assemblyKit(id: number, assemblyId: number): ModelAssembleKit {
  return AssembleKitSchema.parse({
    id,
    assemble_id: assemblyId,
    type_izd: IzdType.cbed,
    status: StatusAssembleKit.collected,
    responsible_id: null,
    receiving_user_id: null
  });
}

/** Создаёт подтверждённую отметку с указанным выполненным количеством. */
function mark(id: number, quantity: number): ModelMarks {
  return marksSchema.parse({
    id,
    assemble_id: 1,
    oper_id: 101,
    kol: quantity,
    date_build: '2026-10-28',
    quantity_shipped: 0,
    brak: false,
    ban: false,
    status: MarkStatusEnums.active,
    execution_time: 0,
    user_id: 1,
    metaloworking_id: 0,
    production_task_id: null
  });
}

const operationFilters: GetAssembleByOperationPaginationDtoZodType = {
  operationId: 1,
  page: 0,
  searchString: '',
  status: AssembleStatus.all,
  sort: []
};

const kitFilters: AssembleKitPaginateDtoZodType = {
  currentPage: 0,
  offset: 0,
  status: 'all',
  searchStr: '',
  sortKitCount: 'all',
  responsibleId: null,
  cbedsIds: [],
  productIds: [],
  isShowDeactivate: false
};

beforeEach((): void => {
  vi.resetAllMocks();
});

describe('Локальное состояние таблиц сборки', () => {
  it('изолирует две таблицы операций и таблицу комплектов при загрузке и сбросе', async (): Promise<void> => {
    const first = useAssemblyOperationTable();
    const second = useAssemblyOperationTable();
    const kits = useAssemblyKitTable();
    api.fetchAssembleTypeOperationPagination
      .mockResolvedValueOnce({ rows: [operationRow(1)], count: 11 })
      .mockResolvedValueOnce({ rows: [operationRow(2)], count: 22 });
    api.fetchAssembleKitPagination.mockResolvedValue({
      rows: [operationRow(3)],
      count: 33
    });

    await first.loadPage(operationFilters);
    await second.loadPage(operationFilters);
    await kits.loadPage(kitFilters);
    first.clear();

    expect(first.rows.value).toEqual([]);
    expect(first.count.value).toBe(0);
    expect(second.rows.value.map(row => row.id)).toEqual([2]);
    expect(second.count.value).toBe(22);
    expect(kits.rows.value.map(row => row.id)).toEqual([3]);
    expect(kits.count.value).toBe(33);
  });

  it('сохраняет сортировку операций и добавление страниц комплектов без повторов', async (): Promise<void> => {
    const operations = useAssemblyOperationTable();
    api.fetchAssembleTypeOperationPagination
      .mockResolvedValueOnce({
        rows: [operationRow(2, '2026-12-01')],
        count: 2
      })
      .mockResolvedValueOnce({
        rows: [operationRow(1, '2026-11-01')],
        count: 2
      });

    await operations.loadPage(operationFilters);
    await operations.loadPage({ ...operationFilters, page: 1 });

    expect(operations.rows.value.map(row => row.id)).toEqual([1, 2]);
    expect(operations.count.value).toBe(2);

    const kits = useAssemblyKitTable();
    api.fetchAssembleKitPagination
      .mockResolvedValueOnce({ rows: [operationRow(1)], count: 3 })
      .mockResolvedValueOnce({
        rows: [operationRow(1), operationRow(2)],
        count: 3
      })
      .mockResolvedValueOnce({ rows: [], count: 3 });

    await kits.loadPage(kitFilters);
    await kits.loadPage({ ...kitFilters, currentPage: 1 });
    expect(kits.count.value).toBe(3);
    await kits.loadPage({ ...kitFilters, currentPage: 2 });

    expect(kits.rows.value.map(row => row.id)).toEqual([1, 2]);
    expect(kits.count.value).toBe(2);
  });

  it('обновляет отметки и техпроцесс только в своей таблице, сохраняя наборы', async (): Promise<void> => {
    const first = useAssemblyOperationTable();
    const second = useAssemblyOperationTable();
    const kit = assemblyKit(8, 1);
    api.fetchAssembleTypeOperationPagination
      .mockResolvedValueOnce({
        rows: [{ ...operationRow(1), assembly_kits: [kit] }],
        count: 1
      })
      .mockResolvedValueOnce({ rows: [operationRow(1)], count: 1 });
    await first.loadPage(operationFilters);
    await second.loadPage(operationFilters);

    first.addMark(mark(1, 3));
    first.updateMark(mark(1, 5));
    expect(first.rows.value[0].current.countCreated).toBe(5);
    expect(second.rows.value[0].current.countCreated).toBe(0);

    const operation = { ...operationRow(1).current, marks: [mark(1, 7)] };
    first.updateProcess({
      ...operationRow(1),
      precentCreated: '0',
      tech_process: { ban: false, description: '', operations: [operation] }
    });

    expect(first.rows.value[0].current.countCreated).toBe(7);
    expect(first.rows.value[0].assembly_kits).toEqual([kit]);
    expect(second.rows.value[0].current.marks).toEqual([]);
  });

  it('применяет изменения набора и комментария только к своей таблице комплектов', async (): Promise<void> => {
    const first = useAssemblyKitTable();
    const second = useAssemblyKitTable();
    const kit = assemblyKit(8, 1);
    api.fetchAssembleKitPagination
      .mockResolvedValueOnce({
        rows: [{ ...operationRow(1), assembly_kits: [kit] }],
        count: 1
      })
      .mockResolvedValueOnce({
        rows: [{ ...operationRow(1), assembly_kits: [kit] }],
        count: 1
      });
    await first.loadPage(kitFilters);
    await second.loadPage(kitFilters);

    first.updateKit({ ...kit, responsible_id: 42 });
    const comment = { id: 1, content: 'Готово' } as ModelComment;
    first.updateComment(comment, 1);

    expect(first.rows.value[0].assembly_kits[0].responsible_id).toBe(42);
    expect(first.rows.value[0].comment).toEqual(comment);
    expect(second.rows.value[0].assembly_kits[0].responsible_id).toBeNull();
    expect(second.rows.value[0].comment).toBeUndefined();
  });

  it('сохраняет загруженные строки при ошибке следующей страницы', async (): Promise<void> => {
    const operations = useAssemblyOperationTable();
    api.fetchAssembleTypeOperationPagination
      .mockResolvedValueOnce({ rows: [operationRow(1)], count: 2 })
      .mockRejectedValueOnce(new Error('Нет соединения'));
    await operations.loadPage(operationFilters);

    await expect(
      operations.loadPage({ ...operationFilters, page: 1 })
    ).rejects.toThrow('Нет соединения');
    expect(operations.rows.value.map(row => row.id)).toEqual([1]);
    expect(operations.count.value).toBe(2);
  });

  it('не возвращает в таблицы строки из ответа, пришедшего после сброса', async (): Promise<void> => {
    const operations = useAssemblyOperationTable();
    const kits = useAssemblyKitTable();
    let resolveOperations!: (
      value: IPaginationReturnData<IAssemblyOperationRow>
    ) => void;
    let resolveKits!: (value: IPaginationReturnData<IAssemblyKitRow>) => void;
    api.fetchAssembleTypeOperationPagination.mockReturnValue(
      new Promise(resolve => {
        resolveOperations = resolve;
      })
    );
    api.fetchAssembleKitPagination.mockReturnValue(
      new Promise(resolve => {
        resolveKits = resolve;
      })
    );

    const pendingOperations = operations.loadPage(operationFilters);
    const pendingKits = kits.loadPage(kitFilters);
    operations.clear();
    kits.clear();
    resolveOperations({ rows: [operationRow(1)], count: 1 });
    resolveKits({ rows: [operationRow(2)], count: 1 });
    await Promise.all([pendingOperations, pendingKits]);

    expect(operations.rows.value).toEqual([]);
    expect(operations.count.value).toBe(0);
    expect(kits.rows.value).toEqual([]);
    expect(kits.count.value).toBe(0);
  });
});
