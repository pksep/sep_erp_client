import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, shallowMount } from '@vue/test-utils';
import type { VueWrapper } from '@vue/test-utils';
import { ProductionOperationType, QueueStatusEnum } from '@pksep/zod-shared';
import ModalMark from '@/components/Sclad/ModalMark.vue';

const mocks = vi.hoisted(() => ({ showMessage: vi.fn() }));

vi.mock('@/utils/api/server-api', async () => {
  const { Reqi } = await import('@pksep/reqi');

  return { default: new Reqi('http://erp.test/api') };
});
vi.mock('@/utils', () => ({ showMessage: mocks.showMessage }));
vi.mock('@/stores/operation', () => ({
  useOperationStore: () => ({
    getTypeOperations: [{ id: 7, users: [{ id: 17 }] }],
    getAllTypeOperations: vi.fn().mockResolvedValue(undefined)
  })
}));
vi.mock('@/stores/users', () => ({
  useUsersStore: () => ({
    getUsers: [{ id: 17, login: 'executor', initial: 'Исполнитель' }],
    getAllUsers: vi.fn().mockResolvedValue(undefined)
  })
}));
vi.mock('vue-router', () => ({ useRouter: () => ({}) }));
vi.mock('@/UI/ModalRight.vue', () => ({
  default: {
    name: 'ModalRight',
    props: ['open'],
    template: '<div><slot /></div>'
  }
}));
vi.mock('@/UI/Accordion/Accordion.vue', () => ({
  default: { template: '<div><slot /></div>' }
}));
vi.mock('@/components/Editor/ModalHistoryAction.vue', () => ({
  default: { template: '<div />' }
}));

const requests: Request[] = [];
const responses: Response[] = [];
const wrappers: VueWrapper[] = [];
const currentMark = {
  id: 9,
  kol: 1,
  quantity_shipped: 0,
  brak: false,
  ban: false,
  date_build: '2026-10-27T00:00:00Z',
  execution_time: 1,
  user: { id: 17 }
};

/** Открывает настоящую форму с ответом существующего API и доступным исполнителем. */
async function openMark(update = false): Promise<VueWrapper> {
  // DTO чтения формируется сервером; создание и обновление используют те же поля операции.
  responses.push(
    Response.json({
      id: 22,
      typeIzd: ProductionOperationType.metalworking,
      tOperationId: 7,
      entityName: 'Деталь',
      entityDesignation: 'Д-1',
      kolvo_shipments: 10,
      kolvo_create: 0,
      current: {
        id: 4,
        name: 'Операция',
        preTime: 0,
        mainTime: 1,
        helperTime: 0,
        marks: update ? [currentMark] : []
      }
    })
  );
  const wrapper = shallowMount(ModalMark, {
    props: {
      open: false,
      update,
      markId: update ? 9 : undefined,
      id: 22,
      operationId: 4
    },
    global: {
      renderStubDefaultSlot: true,
      stubs: {
        YButton: {
          props: ['disabled'],
          template: '<button :disabled="disabled"><slot /></button>'
        }
      }
    }
  });
  wrappers.push(wrapper);
  await wrapper.setProps({ open: true });
  await flushPromises();

  return wrapper;
}

beforeEach((): void => {
  requests.length = 0;
  responses.length = 0;
  mocks.showMessage.mockClear();
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });

  // Используем настоящий API-клиент, подменяя только HTTP-ответ сервера.
  vi.spyOn(globalThis, 'fetch').mockImplementation(async input => {
    requests.push(input instanceof Request ? input : new Request(input));
    const response = responses.shift();
    if (!response) throw new Error('Неожиданный запрос API');

    return response;
  });
});

afterEach((): void => {
  wrappers.splice(0).forEach(wrapper => wrapper.unmount());
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('прямые вызовы API из формы отметки', () => {
  it('создаёт отметку, показывает уведомление и передаёт модель перед закрытием', async (): Promise<void> => {
    const wrapper = await openMark();
    responses.push(
      Response.json({ status: QueueStatusEnum.completed, data: { id: 9 } })
    );
    await wrapper.get('[data-testid="ModalMark-Button-Save"]').trigger('click');
    await flushPromises();
    await vi.advanceTimersByTimeAsync(1);

    expect(requests[1].method).toBe('POST');
    expect(requests[1].url).toBe('http://erp.test/api/marks/mark');
    expect(wrapper.emitted('unmount')).toEqual([[{ id: 9 }, []]]);
    expect(wrapper.emitted('close')).toHaveLength(1);
    expect(mocks.showMessage).toHaveBeenCalledWith(
      '',
      'Отметка успешно создана',
      's'
    );
  });

  it('сохраняет ошибку очереди создания и прежнее закрытие формы', async (): Promise<void> => {
    const wrapper = await openMark();
    responses.push(
      Response.json({
        status: QueueStatusEnum.error,
        message: 'Недостаточно остатка'
      })
    );
    await wrapper.get('[data-testid="ModalMark-Button-Save"]').trigger('click');
    await flushPromises();
    await vi.advanceTimersByTimeAsync(1);

    expect(wrapper.emitted('unmount')).toBeUndefined();
    expect(wrapper.emitted('close')).toHaveLength(1);
    expect(mocks.showMessage).toHaveBeenCalledWith(
      '',
      'Недостаточно остатка',
      'e'
    );
  });

  it('сохраняет null в событии создания при пустом ответе API', async (): Promise<void> => {
    const wrapper = await openMark();
    responses.push(Response.json(null));
    await wrapper.get('[data-testid="ModalMark-Button-Save"]').trigger('click');
    await flushPromises();

    expect(wrapper.emitted('unmount')).toEqual([[null, []]]);
    expect(mocks.showMessage).not.toHaveBeenCalled();
  });

  it('обновляет отметку и закрывает форму после получения готовой модели', async (): Promise<void> => {
    const wrapper = await openMark(true);
    responses.push(
      Response.json({ status: QueueStatusEnum.completed, data: { id: 9 } })
    );
    await wrapper
      .get('[data-testid="ModalMark-Button-Update"]')
      .trigger('click');
    await flushPromises();
    await vi.advanceTimersByTimeAsync(1);

    expect(requests[1].method).toBe('PUT');
    expect(wrapper.emitted('unmount')).toEqual([[{ id: 9 }, [currentMark]]]);
    expect(wrapper.emitted('close')).toHaveLength(1);
    expect(mocks.showMessage).toHaveBeenCalledWith(
      '',
      'Отметка успешно обновлена',
      's'
    );
  });

  it('оставляет форму открытой и не отправляет событие при ошибке очереди обновления', async (): Promise<void> => {
    const wrapper = await openMark(true);
    responses.push(Response.json({ status: QueueStatusEnum.error }));
    await wrapper
      .get('[data-testid="ModalMark-Button-Update"]')
      .trigger('click');
    await flushPromises();
    await vi.advanceTimersByTimeAsync(1);

    expect(wrapper.emitted('unmount')).toBeUndefined();
    expect(wrapper.emitted('close')).toBeUndefined();
    expect(wrapper.getComponent({ name: 'ModalRight' }).props('open')).toBe(
      true
    );
    expect(mocks.showMessage).toHaveBeenCalledWith(
      '',
      'Произошла ошибка при обновлении отметки',
      'e'
    );
  });
});
