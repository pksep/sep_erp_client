import { afterEach, describe, expect, it } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import { Calendar, InputNumber } from '@pksep/yui';
import ManualStartTimeModal from '@/components/ProductionTask/ManualStartTimeModal.vue';

enableAutoUnmount(afterEach);

describe('Hours and minutes duration input', (): void => {
  it.each([
    ['1:30', '01:30', 1.5],
    ['-00:30', '-00:30', -0.5],
    ['412:03', '412:03', 412.05],
    ['1:90', '02:30', 2.5],
    ['9000:00', '8760:00', 8760],
    ['-9000:00', '-8760:00', -8760]
  ])(
    'formats %s as %s and retains the numeric hours contract',
    async (text, formatted, hours): Promise<void> => {
      const wrapper = mount(InputNumber, {
        props: {
          inputMessage: '',
          modelValue: 0,
          hoursMinutesFormat: true,
          min: -8760,
          max: 8760
        }
      });
      const input = wrapper.get<HTMLInputElement>('input');

      // Начальное форматирование не отправляет изменение значения.
      expect(input.element.value).toBe('00:00');
      expect(wrapper.emitted('update:modelValue')).toBeUndefined();
      await input.trigger('focus');
      await input.setValue(String(text));
      expect(input.element.value).toBe(formatted);
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([hours]);
    }
  );

  it('finishes partial input, uses a minute step and rejects invalid text', async (): Promise<void> => {
    const wrapper = mount(InputNumber, {
      props: {
        inputMessage: '',
        modelValue: 0,
        hoursMinutesFormat: true,
        min: -8760,
        max: 8760
      }
    });
    const input = wrapper.get<HTMLInputElement>('input');

    // Потеря фокуса дополняет часы и минуты, клавиши стрелок меняют минуты.
    await input.trigger('focus');
    await input.setValue('2');
    await input.trigger('focusout');
    expect(input.element.value).toBe('02:00');
    await input.trigger('keydown', { key: 'ArrowDown' });
    expect(input.element.value).toBe('01:59');
    await input.setValue('invalid');
    expect(input.element.value).toBe('01:59');
    await input.setValue('-0:3');
    await input.trigger('keydown', { key: 'Enter' });
    expect(input.element.value).toBe('-00:03');
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([-0.05]);

    // Дополнение ведущего нуля сохраняет курсор перед двоеточием.
    input.element.value = '1:00';
    input.element.setSelectionRange(1, 1);
    await input.trigger('input');
    expect(input.element.value).toBe('01:00');
    expect(input.element.selectionStart).toBe(2);
  });

  it.each([
    [8750, 'up', '8750:01', (8750 * 60 + 1) / 60],
    [59 / 60, 'up', '01:00', 1],
    [1, 'down', '00:59', 59 / 60],
    [0, 'down', '-00:01', -1 / 60],
    [-1 / 60, 'up', '00:00', 0],
    [-59 / 60, 'down', '-01:00', -1]
  ] as const)(
    'changes %s hours by one minute using the %s button',
    async (hours, direction, formatted, expectedHours): Promise<void> => {
      const wrapper = mount(InputNumber, {
        props: {
          inputMessage: '',
          modelValue: hours,
          hoursMinutesFormat: true,
          min: -8760,
          max: 8760
        }
      });

      // Нажимаем настоящие кнопки и проверяем текст вместе с числовой моделью.
      await wrapper
        .get(`.input-yui-kit__button-${direction}`)
        .trigger('mousedown');
      expect(wrapper.get<HTMLInputElement>('input').element.value).toBe(
        formatted
      );
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
        expectedHours
      ]);
    }
  );

  it('keeps ordinary numeric inputs in the existing decimal format', async (): Promise<void> => {
    const wrapper = mount(InputNumber, {
      props: { inputMessage: '', modelValue: 1.5 }
    });
    const input = wrapper.get<HTMLInputElement>('input');

    // Режим длительности применяется только по явной настройке потребителя.
    expect(input.element.value).toBe('1.5');
    await input.setValue('2,5');
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['2.5']);
  });

  it.each([false, true])(
    'manual start modal preserves saving with useWorkCalendar=%s',
    async (useWorkCalendar): Promise<void> => {
      const start = new Date(2026, 11, 3, 8, 0);
      const wrapper = mount(ManualStartTimeModal, {
        props: {
          open: true,
          startTime: start,
          initialAdditionalHours: 1.5,
          useWorkCalendar
        },
        global: {
          stubs: {
            YModal: { template: '<div><slot /></div>' },
            YTimePicker: true
          }
        }
      });
      const input = wrapper.get<HTMLInputElement>(
        '[data-testid="ManualStartTimeModal-Additional-time"] input'
      );

      // Начальная прибавка остаётся в часах, а введённое смещение — в минутах.
      expect(input.element.value).toBe('01:30');
      await input.trigger('focus');
      await input.setValue('-00:30');
      await input.trigger('keydown', { key: 'Enter' });
      expect(wrapper.emitted('unmount-submit')).toEqual([
        useWorkCalendar
          ? [start, -30]
          : [new Date(start.getTime() - 30 * 60000)]
      ]);
    }
  );

  it('calendar saves a single date change with the entered duration', async (): Promise<void> => {
    const start = new Date(2026, 11, 3, 8, 0);
    const wrapper = mount(Calendar, {
      props: {
        isSelectTime: true,
        setDate: start,
        initialAdditionalHours: 1.5
      },
      global: {
        stubs: {
          // Позиционирование попапа не участвует в преобразовании длительности.
          PopoverWrapper: {
            template: '<div><slot name="trigger" /><slot /></div>'
          }
        }
      }
    });

    // Открываем настоящий редактор, проверяя весь путь от текста до даты.
    await wrapper
      .get('.date-time-picker-yui-kit__header button')
      .trigger('click');
    const input = wrapper.get<HTMLInputElement>(
      '.date-time-picker-yui-kit__addition-input input'
    );

    expect(input.element.value).toBe('01:30');
    await input.trigger('focus');
    await input.setValue('00:45');
    await input.trigger('keydown', { key: 'Enter' });
    expect(wrapper.emitted('change')).toEqual([
      [new Date(start.getTime() + 45 * 60000)]
    ]);
  });
});
