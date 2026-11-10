import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import CalendarTimeGrid from '@/components/Calendar/CalendarTimeGrid.vue';
import {
  getWorkloadWeekday,
  isWorkloadWeekend
} from '@/components/ProductionTask/Workload/extension/workload-date';

describe('Выходные в календаре', () => {
  it('сохраняет календарные даты на границе года и недели', (): void => {
    expect(getWorkloadWeekday('2027-01-02')).toBe('СБ');
    expect(isWorkloadWeekend('2027-01-02')).toBe(true);
    expect(getWorkloadWeekday('2027-01-03')).toBe('ВС');
    expect(isWorkloadWeekend('2027-01-04')).toBe(false);
  });

  it('выделяет выходные, сохраняя сегодняшний день и создание встречи', async (): Promise<void> => {
    const saturday = new Date(2026, 10, 7);
    const sunday = new Date(2026, 10, 8);
    const wrapper = mount(CalendarTimeGrid, {
      props: {
        viewMode: 'week',
        isLoading: false,
        visibleDays: [new Date(2026, 10, 6), saturday, sunday],
        timeSlots: ['09:00'],
        gridStyle: {},
        currentTimeStyle: {},
        isToday: day => day.getDate() === 7,
        isWeekend: day => day.getDay() === 0 || day.getDay() === 6,
        weekdayLabel: day =>
          day.toLocaleDateString('ru-RU', { weekday: 'short' }),
        eventLayoutsForDay: () => [],
        formatEventTime: () => '',
        participantLabel: () => ''
      }
    });

    try {
      expect(wrapper.findAll('.calendar-grid__day-head.weekend')).toHaveLength(
        2
      );
      // В макете выходной выделен только цветом подписи, без заливки колонки.
      expect(wrapper.findAll('.calendar-grid__day.weekend')).toHaveLength(0);
      expect(
        wrapper.find('.calendar-grid__day-head.today.weekend').exists()
      ).toBe(true);
      await wrapper.findAll('.calendar-grid__line')[1].trigger('click');
      expect(wrapper.emitted('create')?.[0]).toEqual([
        {
          date: saturday,
          startAt: new Date(2026, 10, 7, 9),
          endAt: new Date(2026, 10, 7, 10)
        }
      ]);

      // Общий компонент используется и в режиме дня, который не меняем.
      await wrapper.setProps({ viewMode: 'day', visibleDays: [saturday] });
      expect(wrapper.findAll('.calendar-grid__day-head.weekend')).toHaveLength(
        0
      );
      expect(wrapper.find('.calendar-grid__day-head.today').exists()).toBe(
        true
      );
    } finally {
      wrapper.unmount();
    }
  });
});
