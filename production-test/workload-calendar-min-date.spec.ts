import { afterEach, describe, expect, it } from 'vitest';
import {
  enableAutoUnmount,
  flushPromises,
  mount,
  type VueWrapper
} from '@vue/test-utils';
import { Calendar } from '@pksep/yui';

enableAutoUnmount(afterEach);

/** Монтирует настоящий диапазон YUI, сохраняя props и события панелей дней. */
async function mountCalendar(minDate?: Date): Promise<VueWrapper> {
  // Оболочка поповера не скрывает панели в jsdom, где отсутствует расчёт геометрии.
  const wrapper = mount(Calendar, {
    props: { isRange: true, minDate, range: { start: null, end: null } },
    global: {
      stubs: {
        PopoverWrapper: {
          template: '<div><slot name="trigger" /><slot /></div>'
        },
        RangeCalendarPanel: true
      }
    }
  });
  await flushPromises();

  return wrapper;
}

describe('Нижняя граница периода календаря загрузки', () => {
  it('передаёт нижнюю границу обеим панелям, сохраняя пустой выбор', async (): Promise<void> => {
    const wrapper = await mountCalendar(new Date(2026, 10, 3, 15));
    const panels = wrapper.findAllComponents({ name: 'RangeCalendarPanel' });

    expect(panels).toHaveLength(2);
    expect(panels.map(panel => panel.props('date'))).toEqual([null, null]);
    expect(panels.map(panel => panel.props('startDate'))).toEqual([
      new Date(2026, 10, 3),
      new Date(2026, 10, 3)
    ]);

    panels[0].vm.$emit('change', new Date(2026, 10, 10));
    await flushPromises();
    expect(panels[1].props('startDate')).toEqual(new Date(2026, 10, 10));
  });

  it('блокирует сохранение прошедшего начала и конца, разрешая текущий день', async (): Promise<void> => {
    const wrapper = await mountCalendar(new Date(2026, 10, 3));
    const panels = wrapper.findAllComponents({ name: 'RangeCalendarPanel' });
    const save = wrapper.get('[data-testid="Calendar-DataPickerRange-Save"]');

    panels[0].vm.$emit('change', new Date(2026, 10, 2));
    await flushPromises();
    expect(save.attributes('disabled')).toBeDefined();

    panels[0].vm.$emit('change', new Date(2026, 10, 3));
    panels[1].vm.$emit('change', new Date(2026, 10, 2));
    await flushPromises();
    expect(save.attributes('disabled')).toBeDefined();

    panels[1].vm.$emit('change', new Date(2026, 10, 3));
    await flushPromises();
    expect(save.attributes('disabled')).toBeUndefined();
    await save.trigger('click');
    expect(wrapper.emitted('change')?.[0]).toEqual([
      { start: new Date(2026, 10, 3), end: new Date(2026, 10, 3) }
    ]);
  });

  it('сохраняет прежний выбор прошлых дат для календарей без ограничения', async (): Promise<void> => {
    const wrapper = await mountCalendar();
    const panels = wrapper.findAllComponents({ name: 'RangeCalendarPanel' });

    expect(panels.map(panel => panel.props('startDate'))).toEqual([null, null]);
    panels[0].vm.$emit('change', new Date(2000, 0, 1));
    panels[1].vm.$emit('change', new Date(2000, 0, 2));
    await flushPromises();
    const save = wrapper.get('[data-testid="Calendar-DataPickerRange-Save"]');
    expect(save.attributes('disabled')).toBeUndefined();
    await save.trigger('click');
    expect(wrapper.emitted('change')?.[0]).toEqual([
      { start: new Date(2000, 0, 1), end: new Date(2000, 0, 2) }
    ]);
  });
});
