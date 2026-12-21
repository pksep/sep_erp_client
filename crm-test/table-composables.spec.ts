import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { QueueStatusEnum } from '@pksep/zod-shared';
import type { ICalendarEvent } from '@/api/calendar';
import type useCalendarApi from '@/api/calendar';
import { useMovementObjectHistory } from '@/views/Sclad/MovementObject/composables/use-movement-object-history';
import { useRolePermissions } from '@/views/Settings/composables/use-role-permissions';
import { useDeficitSettings } from '@/views/Settings/composables/use-deficit-settings';
import { useRackTable } from '@/views/Sclad/Racks/composables/use-rack-table';
import { useCalendarState } from '@/views/Calendar/composables/use-calendar-state';
import useDb from '@/components/SaveBaseData/extensions/use-db';
import useInaction from '@/components/SaveBaseData/extensions/use-inaction';
import usePriceHors from '@/components/PriceHors/extensions/use-price-hors';
import useMarkTable from '@/extensions/use-mark-table';
import useConsumptionScladTable from '@/components/Sclad/ConsumptionSclad/extensions/use-consumption-sclad-table';
import useMarksApi from '@/api/marks';

const mocks = vi.hoisted(() => ({
  showMessage: vi.fn(),
  loadFile: vi.fn<(blob: Blob, name: string) => void>(),
  fetchEvents: vi.fn<ReturnType<typeof useCalendarApi>['fetchEvents']>(),
  fetchUsers: vi.fn<ReturnType<typeof useCalendarApi>['fetchUsers']>(),
  fallbackUsers: vi.fn(),
  auth: { id: 17, rolesId: 2 }
}));

vi.mock('@/utils/api/server-api', async () => {
  const { Reqi } = await import('@pksep/reqi');

  return { default: new Reqi('http://erp.test/api') };
});
vi.mock('@/utils', () => ({ showMessage: mocks.showMessage }));
vi.mock('@/utils/helpers/show-message', () => ({
  showMessage: mocks.showMessage
}));
vi.mock('@/utils/file/load-file', () => ({ default: mocks.loadFile }));
vi.mock('@/extensions/filters/use-filter', () => ({
  default: () => ({ setQueries: vi.fn() })
}));
vi.mock('@/stores/auth', () => ({
  useAuthStore: () => ({ getAuth: mocks.auth })
}));
vi.mock('@/stores/users', () => ({
  useUsersStore: () => ({ getAllUsersList: mocks.fallbackUsers })
}));
vi.mock('@/api/calendar', async importOriginal => {
  const original = await importOriginal<typeof import('@/api/calendar')>();

  return {
    ...original,
    default: () => ({
      fetchEvents: mocks.fetchEvents,
      fetchUsers: mocks.fetchUsers
    })
  };
});

const requests: Request[] = [];
const responses: Response[] = [];
const workFilter = { responsibleUserIds: [17], dateRange: null };
const historyFilter = {
  page: 0,
  byParents: { productIds: [4], cbedIds: [], detalIds: [], materialIds: [] },
  isCheckChildrens: false,
  date: { start: new Date('2026-10-01'), end: new Date('2026-10-28') }
};

/** Создаёт полноценное событие для проверки прав и realtime-фильтров. */
function calendarEvent(
  id: string,
  overrides: Partial<ICalendarEvent> = {}
): ICalendarEvent {
  return {
    id,
    type: 'meeting',
    markType: null,
    source: 'calendar',
    title: id,
    description: null,
    startAt: '2026-10-27T08:00:00Z',
    endAt: '2026-10-27T09:00:00Z',
    allDay: false,
    timezone: 'Asia/Yekaterinburg',
    ownerUserId: 17,
    createdByUserId: 17,
    updatedByUserId: null,
    visibility: 'participants',
    callUrl: null,
    metadata: {},
    participants: [],
    externalRefs: [],
    createdAt: '2026-10-27T07:00:00Z',
    updatedAt: '2026-10-27T07:00:00Z',
    ...overrides
  };
}

beforeEach((): void => {
  requests.length = 0;
  responses.length = 0;
  mocks.showMessage.mockClear();
  mocks.loadFile.mockClear();
  mocks.fetchEvents.mockReset();
  mocks.fetchUsers.mockReset();
  mocks.fallbackUsers.mockReset();
  mocks.auth.rolesId = 2;

  // Настоящие API-клиенты получают последовательность серверных ответов.
  vi.spyOn(globalThis, 'fetch').mockImplementation(async input => {
    requests.push(input instanceof Request ? input : new Request(input));
    const response = responses.shift();
    if (!response) throw new Error('Неожиданный запрос API');

    return response;
  });
});

afterEach((): void => {
  vi.restoreAllMocks();
});

describe('локальные данные таблиц без Pinia', () => {
  it('изолирует историю, заменяет первую страницу и сохраняет строки при ошибке', async (): Promise<void> => {
    const first = useMovementObjectHistory();
    const second = useMovementObjectHistory();
    responses.push(
      Response.json({ rows: [{ id: 1 }], count: 3 }),
      Response.json({ rows: [{ id: 2 }], count: 3 }),
      Response.json({ message: 'Ошибка' }, { status: 503 }),
      Response.json({ rows: [{ id: 3 }], count: 1 })
    );

    await first.fetchOneObjectHistory(historyFilter);
    await first.fetchOneObjectHistory({ ...historyFilter, page: 1 });
    expect(first.movementObjectsHistory.map(row => row.id)).toEqual([1, 2]);
    expect(second.movementObjectsHistory).toEqual([]);
    await expect(first.fetchOneObjectHistory(historyFilter)).rejects.toThrow();
    expect(first.movementObjectsHistory.map(row => row.id)).toEqual([1, 2]);
    await first.fetchOneObjectHistory(historyFilter);
    expect(first.movementObjectsHistory.map(row => row.id)).toEqual([3]);
    first.clearMovementObjectHistory();
    expect(first.movementObjectsHistoryCount).toBe(1);
  });

  it('изолирует отметки и сохраняет данные и skeleton при ошибке пагинации', async (): Promise<void> => {
    const first = useMarkTable();
    const second = useMarkTable();
    responses.push(
      Response.json({
        rows: [{ id: 1, date_build: '2026-10-25' }],
        count: 3
      }),
      Response.json({
        rows: [{ id: 2, date_build: '2026-10-26' }],
        count: 3
      }),
      Response.json({ message: 'Ошибка' }, { status: 503 })
    );

    await first.updateDataWithSkeleton(workFilter);
    await first.paginationWithSkeleton(workFilter);
    expect(first.getMarks.value.map(row => row.id)).toEqual([1, 2]);
    expect(second.getMarks.value).toEqual([]);
    await first.paginationWithSkeleton(workFilter);
    expect(first.getMarks.value.map(row => row.id)).toEqual([1, 2]);
    expect(first.state).toMatchObject({
      isFetchError: true,
      isLoading: false,
      isPaginating: false
    });
    first.clearMarkResults();
    expect(first.getMarksCount.value).toBe(0);
    expect(first.page.value).toBe(0);
  });

  it('сохраняет правило пустой следующей страницы отметок', async (): Promise<void> => {
    const table = useMarkTable();
    responses.push(
      Response.json({ rows: [], count: 5 }),
      Response.json({ rows: [], count: 5 })
    );
    await table.updateData(workFilter);
    expect(table.getMarksCount.value).toBe(5);
    await table.paginationFetch(workFilter);
    expect(table.getMarksCount.value).toBe(0);
  });

  it('изолирует расход и сохраняет накопленные строки при ошибке запроса', async (): Promise<void> => {
    const first = useConsumptionScladTable();
    const second = useConsumptionScladTable();
    responses.push(
      Response.json({ rows: [{ id: 1, waybill_id: 20 }], count: 81 }),
      Response.json({ rows: [{ id: 2, waybill_id: 21 }], count: 81 }),
      Response.json({ message: 'Ошибка' }, { status: 503 })
    );
    const viewport = document.createElement('div');
    Object.defineProperties(viewport, {
      clientHeight: { value: 100 },
      scrollHeight: { value: 200 }
    });
    const scroll = (top: number): Promise<void> => {
      viewport.scrollTop = top;
      const event = new Event('scroll');
      Object.defineProperty(event, 'target', { value: viewport });
      return first.callPagination(event);
    };
    await first.fetchConsumptions();
    await scroll(100);
    expect(first.state.items.map(row => row.id)).toEqual([1, 2]);
    expect(second.state.items).toEqual([]);
    await scroll(50);
    await scroll(100);
    expect(first.state.items.map(row => row.id)).toEqual([1, 2]);
    expect(first.state.isErrorFetch).toBe(true);
    responses.push(
      Response.json({ rows: [{ id: 3, waybill_id: 22 }], count: 1 })
    );
    await first.fetchConsumptions();
    expect(first.state.items.map(row => row.id)).toEqual([3]);
  });

  it('архивирует строку только после успешного ответа, сохраняя второй список', async (): Promise<void> => {
    const first = useRackTable();
    const second = useRackTable();
    responses.push(
      Response.json({ rows: [{ id: 1, name: 'Стеллаж-1' }], count: 2 }),
      Response.json({ rows: [{ id: 2, name: 'Стеллаж-2' }], count: 2 }),
      Response.json({ message: 'Ошибка' }, { status: 503 }),
      Response.json({ id: 1, ban: true })
    );
    await first.getAllRacks({ page: 0 });
    await second.getAllRacks({ page: 0 });
    await expect(first.banRack(1)).rejects.toThrow();
    expect(first.allRacks.map(row => row.id)).toEqual([1]);
    await first.banRack(1);
    expect(first.allRacks).toEqual([]);
    expect(first.allRacksCount).toBe(2);
    expect(second.allRacks.map(row => row.id)).toEqual([2]);
    expect(mocks.showMessage).toHaveBeenCalledWith(
      'Успешно',
      'Стеллаж успешно перенесён в архив',
      's'
    );
  });

  it('хранит настройки дефицита отдельно для каждого экземпляра', async (): Promise<void> => {
    const first = useDeficitSettings();
    const second = useDeficitSettings();
    responses.push(
      Response.json([{ id: 1, minRemainder: 2, recommendedRemainder: 3 }])
    );
    await first.fetchDeficit();
    expect(first.getDeficit.value?.minRemainder).toBe(2);
    expect(second.getDeficit.value).toBeUndefined();
  });
});

/** Читает проверяемый файл также в jsdom, где у Blob может отсутствовать text(). */
async function readBackupText(blob: Blob): Promise<string> {
  if (typeof blob.text === 'function') return blob.text();

  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = (): void =>
      reject(reader.error || new Error('Не удалось прочитать резервную копию'));
    reader.onload = (): void => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Ожидалось текстовое содержимое резервной копии'));

        return;
      }

      resolve(reader.result);
    };
    reader.readAsText(blob);
  });
}

describe('формы настроек и резервные копии', () => {
  it('сохраняет независимый список, условие удаления и скачивание blob', async (): Promise<void> => {
    const first = useDb();
    const second = useDb();
    const backup = { name: 'backup.sql', date: '2026-10-27' };
    responses.push(
      Response.json([backup]),
      new Response(''),
      new Response('sql dump'),
      new Response('ok')
    );
    await first.fetchAllDump();
    first.handleChooseDb(backup);
    await first.dropDB();
    expect(first.getDB.value).toEqual([backup]);
    expect(first.choosedDb.value).toEqual(backup);
    await first.downloadDb();
    expect(mocks.loadFile).toHaveBeenCalledWith(
      expect.objectContaining({ size: 8 }),
      backup.name
    );
    expect(await readBackupText(mocks.loadFile.mock.calls[0][0])).toBe(
      'sql dump'
    );
    await first.dropDB();
    expect(first.getDB.value).toEqual([]);
    expect(first.choosedDb.value).toBeNull();
    expect(second.getDB.value).toEqual([]);
  });

  it('сохраняет валидацию и исходное время бездействия', async (): Promise<void> => {
    const settings = useInaction();
    await settings.changeInaction();
    expect(requests).toHaveLength(0);
    responses.push(
      Response.json({ inaction: 5 }),
      Response.json({ inaction: 6 })
    );
    await settings.fetchInaction();
    settings.inaction.value = 6;
    expect(settings.isCanChange.value).toBe(true);
    await settings.changeInaction();
    expect(settings.isCanChange.value).toBe(false);
    expect(requests[1].url).toContain('/settings/inaction/6');
  });

  it('изолирует форму нормо-часов и обновляет исходное значение только при успехе', async (): Promise<void> => {
    let first: ReturnType<typeof usePriceHors>;
    let second: ReturnType<typeof usePriceHors>;
    responses.push(
      Response.json({ id: 1, value: 10 }),
      Response.json({ id: 1, value: 10 })
    );
    const firstWrapper = mount({
      /** Создаёт первый независимый экземпляр формы с mounted-хуком. */
      setup(): () => null {
        first = usePriceHors();

        return () => null;
      }
    });
    const secondWrapper = mount({
      /** Создаёт второй экземпляр для проверки изоляции данных. */
      setup(): () => null {
        second = usePriceHors();

        return () => null;
      }
    });
    await flushPromises();
    first!.horsElement.value!.value = 20;
    expect(second!.horsElement.value!.value).toBe(10);
    expect(first!.isOldValue.value).toBe(false);
    responses.push(Response.json(false), Response.json(true));
    await first!.updateHors();
    expect(first!.oldHorsElement.value!.value).toBe(10);
    await first!.updateHors();
    expect(first!.isOldValue.value).toBe(true);
    firstWrapper.unmount();
    secondWrapper.unmount();
  });
});

describe('версионирование прав роли', () => {
  it('кэширует каталог в пределах страницы и передаёт актуальную версию при сохранении', async (): Promise<void> => {
    const first = useRolePermissions();
    const second = useRolePermissions();
    const resource = {
      code: 'settings.roles',
      parent_id: null,
      title: 'Роли',
      description: '',
      sort_order: 0,
      is_active: true,
      permissions: []
    };
    const role = { roleId: 4, roleName: 'Тестовая роль', isSystem: false };

    responses.push(
      Response.json([{ ...resource, id: 1 }]),
      Response.json([{ ...resource, id: 2 }]),
      Response.json({ ...role, permissionsVersion: 7, permissionIds: [1] }),
      Response.json({
        ...role,
        permissionsVersion: 8,
        permissionIds: [1, 3]
      }),
      Response.json({ message: 'Конфликт версии' }, { status: 409 })
    );
    await first.fetchCatalog();
    await first.fetchCatalog();
    expect(requests).toHaveLength(1);
    await first.fetchCatalog(true);
    expect(first.catalog.map(item => item.id)).toEqual([2]);
    expect(second.catalog).toEqual([]);
    await first.fetchRolePermissions(4);
    await first.saveRolePermissions([3, 1, 3]);
    expect(await requests[3].json()).toEqual({
      roleId: 4,
      permissionsVersion: 7,
      permissionIds: [1, 3]
    });
    await expect(first.saveRolePermissions([2])).rejects.toThrow();
    expect(first.selectedRolePermissions?.permissionsVersion).toBe(8);
    expect(second.selectedRolePermissions).toBeNull();
    first.clearSelectedRole();
    await expect(first.saveRolePermissions([1])).rejects.toThrow(
      'Сначала выберите роль'
    );
    expect(first.catalog).toHaveLength(1);
  });
});

describe('календарь и события сокета', () => {
  it('изолирует данные, сохраняет сортировку и фильтры запроса при ошибке загрузки', async (): Promise<void> => {
    const first = useCalendarState();
    const second = useCalendarState();
    first.setProjectIds([8]);
    first.setUserIds([17]);
    mocks.fetchEvents.mockResolvedValueOnce({
      ok: true,
      status: 200,
      data: [
        calendarEvent('late', { startAt: '2026-10-27T10:00:00Z' }),
        calendarEvent('early')
      ]
    });
    await first.loadEvents();
    expect(first.events.map(event => event.id)).toEqual(['early', 'late']);
    expect(second.events).toEqual([]);
    expect(second.filters.projectIds).toEqual([]);
    expect(mocks.fetchEvents).toHaveBeenCalledWith(
      expect.objectContaining({ projectIds: [8], userIds: [17] })
    );
    mocks.fetchEvents.mockResolvedValueOnce({
      ok: false,
      status: 503,
      data: null
    });
    expect((await first.loadEvents()).ok).toBe(false);
    expect(first.events).toHaveLength(2);
    expect(first.loading).toBe(false);
  });

  it('применяет realtime-события по участникам, проектам и типам, очищает выбранное событие', (): void => {
    const calendar = useCalendarState();
    const own = calendarEvent('own');
    calendar.applyEventForCurrentUser(own);
    calendar.setSelectedEvent(own.id);
    expect(calendar.selectedEvent?.id).toBe(own.id);
    calendar.setProjectIds([8]);
    calendar.applyEventForCurrentUser(own);
    expect(calendar.events).toEqual([]);
    expect(calendar.selectedEvent).toBeNull();
    calendar.applyEventForCurrentUser({
      ...own,
      externalRefs: [
        { source: 'board', externalId: 't1', payload: { projectId: 8 } }
      ]
    });
    expect(calendar.events).toHaveLength(1);
    calendar.applyEventForCurrentUser({
      ...own,
      ownerUserId: 99,
      createdByUserId: 99
    });
    expect(calendar.events).toEqual([]);
    calendar.setTypes(['mark']);
    calendar.setMarkTypes(['holiday']);
    calendar.applyEventForCurrentUser(
      calendarEvent('mark', { type: 'mark', markType: 'vacation' })
    );
    expect(calendar.events).toEqual([]);
    calendar.applyEventForCurrentUser(
      calendarEvent('mark', { type: 'mark', markType: 'holiday' })
    );
    expect(calendar.events.map(event => event.id)).toEqual(['mark']);
    calendar.$reset();
    expect(calendar.events).toEqual([]);
    expect(calendar.filters.types).toEqual(['meeting', 'board_task', 'mark']);
  });

  it('сохраняет fallback списка пользователей при пустом ответе календаря', async (): Promise<void> => {
    const calendar = useCalendarState();
    mocks.fetchUsers.mockResolvedValueOnce({
      ok: true,
      status: 200,
      data: []
    });
    mocks.fallbackUsers.mockResolvedValueOnce([{ id: 17, login: 'user' }]);
    expect((await calendar.loadUsers()).ok).toBe(true);
    expect(calendar.users).toEqual([{ id: 17, login: 'user' }]);
    expect(calendar.usersLoading).toBe(false);
  });
});

describe('очередь создания и обновления отметок', () => {
  const createInput = {
    kol: 1,
    brak: false,
    date_build: new Date('2026-10-27T00:00:00Z'),
    user_id: 17,
    oper_id: 4,
    description: ''
  };

  it('сериализует Date и возвращает ответ очереди без преобразования', async (): Promise<void> => {
    responses.push(
      Response.json({ status: QueueStatusEnum.completed, data: { id: 9 } })
    );
    const result = await useMarksApi().fetchCreateMarks(createInput);
    expect(result).toEqual({
      status: QueueStatusEnum.completed,
      data: { id: 9 }
    });
    expect(requests[0].url).toBe('http://erp.test/api/marks/mark');
    expect((await requests[0].json()).date_build).toBe(
      createInput.date_build.toISOString()
    );
    expect(mocks.showMessage).not.toHaveBeenCalled();
  });

  it('сохраняет ответ очереди для обработки в компоненте', async (): Promise<void> => {
    responses.push(
      Response.json({
        status: QueueStatusEnum.error,
        message: 'Недостаточно остатка'
      }),
      Response.json({ status: QueueStatusEnum.error })
    );
    const api = useMarksApi();
    expect(await api.fetchCreateMarks(createInput)).toMatchObject({
      status: QueueStatusEnum.error,
      message: 'Недостаточно остатка'
    });
    expect(
      await api.fetchUpdateMarks({
        ...createInput,
        id: 9,
        date_build: createInput.date_build.toISOString()
      })
    ).toEqual({ status: QueueStatusEnum.error });
    expect(mocks.showMessage).not.toHaveBeenCalled();
  });
});
