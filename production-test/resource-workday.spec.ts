import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { StockOrderType } from '@pksep/zod-shared';
import WorkloadHoursBadge from '@/components/ProductionTask/Workload/WorkloadHoursBadge.vue';
import ProductionReadinessCalendar from '@/UI/ProductionReadinessCalendar.vue';
import { usePermissionsStore } from '@/stores/permissions';
import { getOperationStartAlert } from '@/utils/date/get-operation-date-alert';

const mocks = vi.hoisted(() => ({ save: vi.fn() }));

vi.mock('@/api/production-task', () => ({
  default: () => ({ setResourceWorkday: mocks.save })
}));

enableAutoUnmount(afterEach);

beforeEach((): void => {
  vi.clearAllMocks();
  usePermissionsStore().$patch({
    _available: true,
    _permissionKeys: ['production.tasks:update']
  });
  mocks.save.mockImplementation(async value => value);
});

const global = {
  stubs: {
    BaseModal: { template: '<div><slot /></div>' },
    YInputNumber: {
      props: ['modelValue', 'min', 'max'],
      emits: ['update:modelValue'],
      template:
        '<input :value="modelValue" @input="$emit(\'update:modelValue\', Number($event.target.value))" />'
    },
    YButton: { template: '<button><slot /></button>' },
    unicon: true
  }
};

describe('Индивидуальная норма рабочего дня', () => {
  it.each([0, 4, 8, 16])(
    'сохраняет %s часов и обновляет сравнение без изменения трудоёмкости',
    async hours => {
      const updated = vi.fn();
      window.addEventListener('production-resource-workday-updated', updated);
      const wrapper = mount(WorkloadHoursBadge, {
        props: {
          minutes: 480,
          resourceId: 2,
          type: StockOrderType.ass,
          workDate: '2026-11-07'
        },
        global
      });

      await wrapper.get('.workload-hours-badge').trigger('click');
      expect(wrapper.get('input').element.value).toBe('8');
      await wrapper.get('input').setValue(hours);
      await wrapper.get('form').trigger('submit');
      await flushPromises();

      expect(mocks.save).toHaveBeenCalledWith({
        entityType: StockOrderType.ass,
        resourceId: 2,
        workDate: '2026-11-07',
        minutes: hours * 60
      });
      expect(updated).toHaveBeenCalledOnce();
      expect(wrapper.get('.workload-hours-badge').text()).toContain('8:00 ч');
      expect(
        wrapper
          .get('.workload-hours-badge')
          .classes()
          .includes('workload-hours-badge_overloaded')
      ).toBe(hours < 8);
      window.removeEventListener(
        'production-resource-workday-updated',
        updated
      );
    }
  );

  it.each([-1, 17])('не отправляет %s часов', async hours => {
    const wrapper = mount(WorkloadHoursBadge, {
      props: {
        resourceId: 2,
        type: StockOrderType.metall,
        workDate: '2026-11-07',
        availableMinutes: 0
      },
      global
    });
    await wrapper.get('.workload-hours-badge').trigger('click');
    expect(wrapper.get('input').element.value).toBe('0');
    await wrapper.get('input').setValue(hours);
    await wrapper.get('form').trigger('submit');
    expect(mocks.save).not.toHaveBeenCalled();
    expect(wrapper.get('[role="alert"]').text()).toContain('от 0 до 16');
  });

  it('сохраняет форму и прежнюю норму при ошибке', async (): Promise<void> => {
    mocks.save.mockRejectedValue(new Error('failed'));
    const wrapper = mount(WorkloadHoursBadge, {
      props: {
        resourceId: 2,
        type: StockOrderType.metall,
        workDate: '2026-11-07',
        availableMinutes: 0
      },
      global
    });
    await wrapper.get('.workload-hours-badge').trigger('click');
    await wrapper.get('input').setValue(4);
    await wrapper.get('form').trigger('submit');
    await flushPromises();
    expect(wrapper.find('form').exists()).toBe(true);
    expect(wrapper.get('[role="alert"]').text()).toContain('Не удалось');
    expect(wrapper.get('.workload-hours-badge').attributes('title')).toContain(
      'Норма: 0:00'
    );
  });

  it('без права изменения открывает прежний список заданий', async (): Promise<void> => {
    usePermissionsStore().$patch({ _permissionKeys: [] });
    const wrapper = mount(WorkloadHoursBadge, {
      props: {
        resourceId: 2,
        type: StockOrderType.metall,
        workDate: '2026-11-07'
      },
      global
    });
    await wrapper.get('.workload-hours-badge').trigger('click');
    expect(wrapper.emitted('open-workload')).toHaveLength(1);
    expect(wrapper.find('form').exists()).toBe(false);
  });
});

describe('Готовность ЗС и ЗП', () => {
  it.each([
    ['2026-11-02T13:00:00+03:00', '2026-11-02T13:30:00+03:00'],
    ['2026-11-02T13:03:00+03:00', '2026-11-02T13:30:00+03:00'],
    ['2026-11-02T13:29:59+03:00', '2026-11-02T13:30:00+03:00'],
    ['2026-11-02T13:30:00+03:00', '2026-11-02T13:30:00+03:00'],
    ['2026-11-07T13:03:00+03:00', '2026-11-07T13:30:00+03:00'],
    ['2026-11-07T20:00:00+03:00', '2026-11-07T20:00:00+03:00']
  ])(
    'исключает обед для начала ресурса и срока ПЗ: %s',
    async (input, expected): Promise<void> => {
      const wrapper = mount(ProductionReadinessCalendar, {
        props: { lunchOnly: true },
        global: {
          stubs: {
            YCalendar: {
              name: 'CalendarStub',
              props: ['setDate'],
              emits: ['change'],
              template: '<button />'
            }
          }
        }
      });
      wrapper
        .findComponent({ name: 'CalendarStub' })
        .vm.$emit('change', new Date(input));
      await flushPromises();
      expect(wrapper.emitted('change')?.[0]).toEqual([new Date(expected)]);
    }
  );

  it.each([
    ['2026-11-02T06:00:00+03:00', '2026-11-02T08:00:00+03:00'],
    ['2026-11-02T18:00:00+03:00', '2026-11-03T08:00:00+03:00'],
    ['2026-11-07T10:00:00+03:00', '2026-11-09T08:00:00+03:00'],
    ['2026-11-02T13:15:00+03:00', '2026-11-02T13:30:00+03:00'],
    ['2026-11-02T16:30:00+03:00', '2026-11-02T16:30:00+03:00']
  ])(
    'ограничивает %s стандартным графиком',
    async (input, expected): Promise<void> => {
      const wrapper = mount(ProductionReadinessCalendar, {
        global: {
          stubs: {
            YCalendar: {
              name: 'CalendarStub',
              props: ['setDate'],
              emits: ['change'],
              template: '<button />'
            }
          }
        }
      });
      wrapper
        .findComponent({ name: 'CalendarStub' })
        .vm.$emit('change', new Date(input));
      await flushPromises();
      expect(wrapper.emitted('change')?.[0]).toEqual([new Date(expected)]);
    }
  );

  it('подсвечивает отрицательную просрочку готовности начала работ', (): void => {
    const future = new Date('2099-11-02T08:00:00+03:00');
    expect(getOperationStartAlert(future, null, false, -1).className).toBe(
      'color_red'
    );
    expect(getOperationStartAlert(future, null, false, 0).className).toBe('');
    expect(getOperationStartAlert(future, null, false, 1).className).toBe('');
  });
});
