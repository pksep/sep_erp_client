import { afterEach, describe, expect, it } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import { TimePicker } from '@pksep/yui';
import ManualStartTimeModal from '@/components/ProductionTask/ManualStartTimeModal.vue';

enableAutoUnmount(afterEach);

/** Открывает настоящий редактор с исходной датой строки. */
const mountEditor = (
  startTime: Date | null = new Date(2026, 10, 16, 8, 30),
  isManualStartTime = false
): ReturnType<typeof mount<typeof ManualStartTimeModal>> => {
  // Телепорт изолирован, чтобы проверять действия одного окна.
  return mount(ManualStartTimeModal, {
    props: { open: true, startTime, isManualStartTime },
    global: { stubs: { teleport: true } }
  });
};

describe('Прямой выбор ручного начала работ', () => {
  it('сразу показывает календарь и время с одним набором действий', (): void => {
    const wrapper = mountEditor();

    expect(wrapper.findAll('col-cal')).toHaveLength(1);
    expect(wrapper.getComponent(TimePicker).props('inline')).toBe(true);
    expect(wrapper.find('.popover-trigger').exists()).toBe(false);

    for (const text of ['Отменить', 'Сбросить', 'Сохранить']) {
      expect(
        wrapper.findAll('button').filter(button => button.text() === text)
      ).toHaveLength(1);
    }
    expect(wrapper.emitted('unmount-submit')).toBeUndefined();
  });

  it('сохраняет выбранное время при смене дня только после подтверждения', async (): Promise<void> => {
    const original = new Date(2026, 10, 16, 8, 30);
    const wrapper = mountEditor(original);

    wrapper
      .getComponent(TimePicker)
      .vm.$emit(
        'update:modelValue',
        new Date(2026, 10, 16, 9, 45).toISOString()
      );
    await wrapper.vm.$nextTick();
    wrapper.get('col-cal').element.dispatchEvent(
      new CustomEvent('change-date', {
        detail: { date: new Date(2026, 11, 2) }
      })
    );
    await wrapper.vm.$nextTick();

    expect(wrapper.emitted('unmount-submit')).toBeUndefined();
    await wrapper
      .get('.manual-start-time-modal__actions button:last-child')
      .trigger('click');
    expect(wrapper.emitted('unmount-submit')).toEqual([
      [new Date(2026, 11, 2, 9, 45)]
    ]);
    expect(original).toEqual(new Date(2026, 10, 16, 8, 30));
  });

  it('отменяет черновик и открывает актуальную дату другой строки', async (): Promise<void> => {
    const wrapper = mountEditor();
    wrapper
      .getComponent(TimePicker)
      .vm.$emit('update:modelValue', new Date(2026, 10, 20, 12).toISOString());
    await wrapper
      .findAll('button')
      .find(button => button.text() === 'Отменить')!
      .trigger('click');

    expect(wrapper.emitted('unmount-close')).toHaveLength(1);
    expect(wrapper.emitted('unmount-submit')).toBeUndefined();
    await wrapper.setProps({ open: false });
    const nextDate = new Date(2026, 11, 3, 10, 15);
    await wrapper.setProps({ open: true, startTime: nextDate });
    expect(wrapper.getComponent(TimePicker).props('modelValue')).toEqual(
      nextDate
    );
  });

  it('сбрасывает только сохранённое ручное начало прежней командой null', async (): Promise<void> => {
    const wrapper = mountEditor();
    const reset = wrapper.get('.manual-start-time-modal__reset');

    expect(reset.attributes('disabled')).toBeDefined();
    await reset.trigger('click');
    expect(wrapper.emitted('unmount-submit')).toBeUndefined();
    await wrapper.setProps({ isManualStartTime: true });
    await reset.trigger('click');
    expect(wrapper.emitted('unmount-submit')).toEqual([[null]]);
  });

  it('не сохраняет пустую дату и позволяет выбрать день без исходного значения', async (): Promise<void> => {
    const wrapper = mountEditor(null);
    const save = wrapper.get(
      '.manual-start-time-modal__actions button:last-child'
    );

    expect(save.attributes('disabled')).toBeDefined();
    await save.trigger('click');
    expect(wrapper.emitted('unmount-submit')).toBeUndefined();
    wrapper.get('col-cal').element.dispatchEvent(
      new CustomEvent('change-date', {
        detail: { date: new Date(2026, 10, 17) }
      })
    );
    await wrapper.vm.$nextTick();
    await save.trigger('click');
    expect(wrapper.emitted('unmount-submit')).toEqual([
      [new Date(2026, 10, 17)]
    ]);
  });

  it('переключает циферблат внутри того же окна', async (): Promise<void> => {
    const wrapper = mountEditor();

    await wrapper.get('.manual-start-time-modal__clock').trigger('click');
    expect(wrapper.find('.clock-face').exists()).toBe(true);
    expect(wrapper.emitted('unmount-submit')).toBeUndefined();
  });
});
