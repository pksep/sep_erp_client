import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { WorkStartCalcType } from '@pksep/zod-shared';
import { ClientError } from '@pksep/reqi';
import OperationPathStartTimeControl from '@/components/ProductionTask/OperationPathStartTimeControl.vue';
import ManualStartTimeModal from '@/components/ProductionTask/ManualStartTimeModal.vue';
import type { IOperationPathStartTimeOperation } from '@/components/ProductionTask/interface/operation-path-start-time';

const api = vi.hoisted(() => ({ save: vi.fn(), canUpdate: true }));

vi.mock('@/api/production-task', () => ({
  default: (): object => ({ fetchSetOperationPositionStartTime: api.save })
}));

vi.mock('@/stores/permissions', () => ({
  usePermissionsStore: (): object => ({
    canRequirement: (): boolean => api.canUpdate
  })
}));

vi.mock('@/utils', () => ({ showMessage: vi.fn() }));

enableAutoUnmount(afterEach);

/** Формирует automatic-операцию существующего ПЗ без подмены её серверного id. */
const operation = (): IOperationPathStartTimeOperation => ({
  id: 10,
  idx: 2,
  name: 26,
  full_name: 'Токарная',
  ban: false,
  preTime: 0,
  helperTime: 0,
  mainTime: 10,
  generalCountTime: '',
  description: '',
  instrumentList: '',
  instrumentID: null,
  instrumentMerList: '',
  instrumentMerID: null,
  instrumentOsnList: '',
  instrumentOsnID: null,
  eqList: '',
  eqID: null,
  tOperationId: 26,
  tech_process_id: 3,
  workStartCalcType: WorkStartCalcType.automatic,
  operationPositionId: 71,
  isRelevance: true,
  isManualStartTime: false,
  startTime: '2026-10-29T08:00:00Z'
});

/** Монтирует реальный контрол календаря с изолированными транспортом и правами. */
const mountControl = (value = operation()): ReturnType<typeof mount> =>
  mount(OperationPathStartTimeControl, {
    props: { operation: value },
    global: { stubs: { teleport: true } }
  });

beforeEach((): void => {
  api.canUpdate = true;
  api.save.mockReset().mockResolvedValue(undefined);
});

describe('Начало работ в производственном пути', () => {
  it.each([-90, -61])(
    'подставляет модуль просрочки %s минут с округлением вверх до сотых часа',
    async (delay): Promise<void> => {
      const value = { ...operation(), workStartReadinessDelay: delay };
      const wrapper = mountControl(value);

      await wrapper
        .get('[data-testid="OperationPathStartTime-Edit"]')
        .trigger('click');
      const modal = wrapper.getComponent(ManualStartTimeModal);
      const input = modal.get<HTMLInputElement>(
        '[data-testid="ManualStartTimeModal-Additional-time"] input'
      );

      expect(Number(input.element.value)).toBe(delay === -90 ? 1.5 : 1.02);
      expect(api.save).not.toHaveBeenCalled();
      await modal
        .get('.manual-start-time-modal__actions button:last-child')
        .trigger('click');
      await flushPromises();

      expect(api.save).toHaveBeenLastCalledWith({
        operationPositionId: 71,
        time: new Date(value.startTime!),
        additionalMinutes: Math.abs(delay)
      });
    }
  );

  it.each([undefined, null, 0, 90, NaN, -Infinity])(
    'показывает нулевое смещение при просрочке %s',
    async (workStartReadinessDelay): Promise<void> => {
      const wrapper = mountControl({ ...operation(), workStartReadinessDelay });

      await wrapper
        .get('[data-testid="OperationPathStartTime-Edit"]')
        .trigger('click');

      expect(
        wrapper
          .getComponent(ManualStartTimeModal)
          .get<HTMLInputElement>(
            '[data-testid="ManualStartTimeModal-Additional-time"] input'
          ).element.value
      ).toBe('0');
    }
  );

  it('подставляет просрочку выбранной доли и не заменяет отсутствующую просрочкой всей операции', async (): Promise<void> => {
    const value = operation();
    const wrapper = mountControl({
      ...value,
      workStartReadinessDelay: -300,
      startTimeAssignments: [-90, null].map(
        (workStartReadinessDelay, index) => ({
          id: 81 + index,
          quantity: 2,
          startTime: value.startTime!,
          workStartReadinessDelay,
          isManualStartTime: false,
          isRelevant: true,
          userLogin: null,
          equipmentName: null
        })
      )
    });

    await wrapper
      .findAll('[data-testid="OperationPathStartTime-Edit"]')[0]
      .trigger('click');
    const modal = wrapper.getComponent(ManualStartTimeModal);

    expect(modal.props('initialAdditionalHours')).toBe(1.5);
    await modal
      .findAll('button')
      .find(button => button.text() === 'Отменить')!
      .trigger('click');
    expect(wrapper.getComponent(ManualStartTimeModal).props('open')).toBe(
      false
    );
    await wrapper
      .findAll('[data-testid="OperationPathStartTime-Edit"]')[1]
      .trigger('click');

    const nextModal = wrapper.getComponent(ManualStartTimeModal);

    expect(nextModal.props('initialAdditionalHours')).toBeUndefined();
    expect(
      nextModal.get<HTMLInputElement>(
        '[data-testid="ManualStartTimeModal-Additional-time"] input'
      ).element.value
    ).toBe('0');
    expect(api.save).not.toHaveBeenCalled();
  });

  it.each([1.5, -1.5])(
    'передаёт смещение %s часов выбранной доле и сохраняет черновик после ошибки API',
    async (hours): Promise<void> => {
      const selectedOperation = {
        ...operation(),
        startTimeAssignments: [
          {
            id: 82,
            quantity: 2,
            startTime: operation().startTime,
            workStartReadinessDelay: -90,
            isManualStartTime: false,
            isRelevant: true
          }
        ]
      };
      const wrapper = mount(OperationPathStartTimeControl, {
        props: { operation: selectedOperation },
        attachTo: document.body
      });

      await wrapper
        .get('button[data-testid="OperationPathStartTime-Edit"]')
        .trigger('click');
      const modal = wrapper.getComponent(ManualStartTimeModal);
      expect(modal.props('useWorkCalendar')).toBe(true);
      await modal
        .get('[data-testid="ManualStartTimeModal-Additional-time"] input')
        .setValue(String(hours).replace('.', ','));
      api.save.mockRejectedValueOnce(new ClientError(409, 'Ошибка сохранения'));

      // Сохраняем через кнопку модалки; ошибку перехватывает её родитель.
      await modal
        .get('.manual-start-time-modal__actions button:last-child')
        .trigger('click');
      await flushPromises();

      expect(api.save).toHaveBeenLastCalledWith({
        operationPositionId: 71,
        assignmentId: 82,
        time: new Date(operation().startTime!),
        additionalMinutes: hours * 60
      });
      expect(modal.props('open')).toBe(true);
      expect(
        Number(
          modal.get<HTMLInputElement>(
            '[data-testid="ManualStartTimeModal-Additional-time"] input'
          ).element.value
        )
      ).toBe(hours);

      // Повтор сохраняет исходную дату и ту же прибавку ровно один раз.
      expect(modal.props('submitting')).toBe(false);
      expect(
        modal
          .get('.manual-start-time-modal__actions button:last-child')
          .attributes('disabled')
      ).toBeUndefined();
      await modal
        .get('.manual-start-time-modal__actions button:last-child')
        .trigger('click');
      await flushPromises();
      expect(modal.emitted('unmount-submit')).toHaveLength(2);
      expect(api.save).toHaveBeenCalledTimes(2);
      expect(modal.props('open')).toBe(false);
    }
  );

  it('сохраняет и сбрасывает дату той же позиции, затем запрашивает обновление пути', async (): Promise<void> => {
    const wrapper = mountControl();
    const date = new Date('2026-10-30T09:00:00Z');

    await wrapper
      .get('button[data-testid="OperationPathStartTime-Edit"]')
      .trigger('click');
    const modal = wrapper.getComponent(ManualStartTimeModal);
    expect(modal.props('open')).toBe(true);
    expect(modal.props('startTime')).toBe(operation().startTime);
    expect(
      modal
        .findAll('button')
        .find(button => button.text() === 'Сбросить')
        ?.attributes('disabled')
    ).toBeDefined();
    modal.vm.$emit('unmount-submit', date);
    await flushPromises();

    expect(api.save).toHaveBeenLastCalledWith({
      operationPositionId: 71,
      time: date
    });
    expect(wrapper.emitted('unmount-refresh')).toHaveLength(1);
    expect(wrapper.getComponent(ManualStartTimeModal).props('open')).toBe(
      false
    );

    await wrapper.setProps({
      operation: { ...operation(), isManualStartTime: true, startTime: date }
    });
    await wrapper
      .get('button[data-testid="OperationPathStartTime-Edit"]')
      .trigger('click');
    await wrapper
      .getComponent(ManualStartTimeModal)
      .findAll('button')
      .find(button => button.text() === 'Сбросить')!
      .trigger('click');
    await flushPromises();

    expect(api.save).toHaveBeenLastCalledWith({
      operationPositionId: 71,
      time: null
    });
    expect(wrapper.emitted('unmount-refresh')).toHaveLength(2);
  });

  it('адресует ручное начало только выбранной доле, показывая её собственную дату', async (): Promise<void> => {
    const value = operation();
    value.startTimeAssignments = [
      {
        id: 81,
        quantity: 2,
        startTime: '2026-10-29T09:00:00Z',
        isManualStartTime: false,
        isRelevant: true,
        userLogin: 'Первый',
        equipmentName: null
      },
      {
        id: 82,
        quantity: 3,
        startTime: '2026-10-30T10:00:00Z',
        isManualStartTime: true,
        isRelevant: true,
        userLogin: 'Второй',
        equipmentName: 'Станок 2'
      }
    ];
    const wrapper = mountControl(value);

    await wrapper
      .findAll('button[data-testid="OperationPathStartTime-Edit"]')[1]
      .trigger('click');
    const modal = wrapper.getComponent(ManualStartTimeModal);
    expect(wrapper.text()).toContain('Второй · Станок 2');
    expect(modal.props('startTime')).toBe(
      value.startTimeAssignments[1].startTime
    );
    expect(modal.props('isManualStartTime')).toBe(true);
    modal.vm.$emit('unmount-submit', null);
    await flushPromises();

    expect(api.save).toHaveBeenCalledTimes(1);
    expect(api.save).toHaveBeenCalledWith({
      operationPositionId: 71,
      assignmentId: 82,
      time: null
    });
  });

  it('сохраняет точную долю из компактной строки остального техпроцесса', async (): Promise<void> => {
    const wrapper = mount(OperationPathStartTimeControl, {
      props: { operation: operation(), assignmentId: 82 },
      global: { stubs: { teleport: true } }
    });
    await wrapper
      .get('[data-testid="OperationPathStartTime-Edit"]')
      .trigger('click');
    const date = new Date('2026-10-30T09:00:00Z');
    wrapper.getComponent(ManualStartTimeModal).vm.$emit('unmount-submit', date);
    await flushPromises();
    expect(api.save).toHaveBeenCalledWith({
      operationPositionId: 71,
      assignmentId: 82,
      time: date
    });
    expect(wrapper.emitted('unmount-refresh')).toHaveLength(1);
  });

  it('после отмены разделения скрывает оформление доли, сохраняя её дату и адрес записи', async (): Promise<void> => {
    const primary = {
      id: 81,
      quantity: 2,
      startTime: '2026-10-30T10:00:00Z',
      isManualStartTime: true,
      isRelevant: true,
      userLogin: 'Первый',
      equipmentName: 'Станок'
    };
    const value = {
      ...operation(),
      startTimeAssignments: [primary, { ...primary, id: 82, quantity: 3 }]
    };
    const wrapper = mountControl(value);
    expect(
      wrapper.findAll('.operation-path-start-time__target_assignment')
    ).toHaveLength(2);
    expect(wrapper.text()).toContain('Часть 1: 2 шт.');

    await wrapper.setProps({
      operation: {
        ...value,
        startTimeAssignments: [{ ...primary, quantity: 5 }]
      }
    });
    expect(
      wrapper.find('.operation-path-start-time__assignment').exists()
    ).toBe(false);
    expect(
      wrapper.find('.operation-path-start-time__target_assignment').exists()
    ).toBe(false);
    expect(
      wrapper.findAll('[data-testid="OperationPathStartTime-Edit"]')
    ).toHaveLength(1);
    await wrapper
      .get('[data-testid="OperationPathStartTime-Edit"]')
      .trigger('click');
    const modal = wrapper.getComponent(ManualStartTimeModal);
    expect(modal.props('startTime')).toBe(primary.startTime);
    expect(modal.props('isManualStartTime')).toBe(true);
    modal.vm.$emit('unmount-submit', null);
    await flushPromises();
    expect(api.save).toHaveBeenCalledWith({
      operationPositionId: 71,
      assignmentId: 81,
      time: null
    });
    expect(wrapper.emitted('unmount-refresh')).toHaveLength(1);
  });

  it('открывает редактор для расчёта по дате заказа без включения очереди', async (): Promise<void> => {
    const value = {
      ...operation(),
      workStartCalcType: WorkStartCalcType.byStockOrderDate
    };
    const wrapper = mountControl(value);

    // Тип расчёта сохраняется, а редактор работает с датой выбранной позиции.
    await wrapper
      .get('[data-testid="OperationPathStartTime-Edit"]')
      .trigger('click');
    const modal = wrapper.getComponent(ManualStartTimeModal);

    expect(modal.props('open')).toBe(true);
    expect(modal.props('startTime')).toBe(value.startTime);
    expect(modal.props('queueEnabled')).toBe(false);
    expect(api.save).not.toHaveBeenCalled();
  });

  it.each([{ operationPositionId: null }, { isRelevance: false }])(
    'не открывает редактор неподдерживаемой позиции %j',
    (changes): void => {
      const wrapper = mountControl({ ...operation(), ...changes });

      expect(
        wrapper
          .find('button[data-testid="OperationPathStartTime-Edit"]')
          .exists()
      ).toBe(false);
      expect(api.save).not.toHaveBeenCalled();
    }
  );

  it('сохраняет запрет записи без права редактирования ПЗ', async (): Promise<void> => {
    api.canUpdate = false;
    const wrapper = mountControl();

    const button = wrapper.get(
      'button[data-testid="OperationPathStartTime-Edit"]'
    );
    expect(button.attributes('disabled')).toBeDefined();
    await button.trigger('click');

    expect(wrapper.getComponent(ManualStartTimeModal).props('open')).toBe(
      false
    );
    expect(api.save).not.toHaveBeenCalled();
  });

  it('закрывает старый календарь при переключении ПЗ и исключает повторную запись', async (): Promise<void> => {
    const wrapper = mountControl();
    await wrapper
      .get('button[data-testid="OperationPathStartTime-Edit"]')
      .trigger('click');
    await wrapper.setProps({
      operation: { ...operation(), operationPositionId: 72 }
    });
    const modal = wrapper.getComponent(ManualStartTimeModal);
    expect(modal.props('open')).toBe(false);
    modal.vm.$emit('unmount-submit', null);
    await flushPromises();
    expect(api.save).not.toHaveBeenCalled();

    let finish: (() => void) | undefined;
    api.save.mockImplementationOnce(
      (): Promise<void> =>
        new Promise(resolve => {
          finish = resolve;
        })
    );
    await wrapper
      .get('button[data-testid="OperationPathStartTime-Edit"]')
      .trigger('click');
    wrapper
      .getComponent(ManualStartTimeModal)
      .vm.$emit('unmount-submit', new Date('2026-10-30T09:00:00Z'));
    wrapper.getComponent(ManualStartTimeModal).vm.$emit('unmount-submit', null);
    expect(api.save).toHaveBeenCalledTimes(1);
    finish!();
    await flushPromises();
  });
});
