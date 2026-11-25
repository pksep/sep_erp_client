import { afterEach, describe, expect, it } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { TimePicker } from '@pksep/yui';
import ManualStartTimeModal from '@/components/ProductionTask/ManualStartTimeModal.vue';
import { StockOrderType, type ResourceQueueSnapshot } from '@pksep/zod-shared';

enableAutoUnmount(afterEach);

describe('Встраивание в автоматическую очередь', (): void => {
  const snapshot: ResourceQueueSnapshot = {
    entityType: StockOrderType.ass,
    resourceId: 1,
    revision: 2,
    pending: false,
    queueStart: new Date(2026, 10, 16, 8),
    sourceAfter: null,
    items: [
      {
        operationPositionId: 10,
        assignmentId: 21,
        productionTaskId: 101,
        label: 'ПЗ №101',
        availableStart: new Date(2026, 10, 16, 9)
      },
      {
        operationPositionId: 10,
        assignmentId: 22,
        productionTaskId: 101,
        label: 'ПЗ №101 · доля 2',
        availableStart: new Date(2026, 10, 16, 9)
      }
    ]
  };

  it('выбирает по идентичности доли, скрывает ручные прибавки и передаёт связь вместо даты', async (): Promise<void> => {
    const wrapper = mountEditor();
    await wrapper.setProps({ queueEnabled: true, queueSnapshot: snapshot });
    expect(wrapper.find('col-cal').exists()).toBe(false);
    expect(wrapper.findComponent(TimePicker).exists()).toBe(false);
    expect(
      wrapper.find('[data-testid="ManualStartTimeModal-Add-time"]').exists()
    ).toBe(false);
    expect(wrapper.find('.manual-start-time-modal__reset').exists()).toBe(true);
    await wrapper.findAll('input[type="radio"]')[2].setValue();
    await wrapper
      .get('.manual-start-time-modal__actions button:last-child')
      .trigger('click');
    expect(wrapper.emitted('queue-submit')).toEqual([
      [{ operationPositionId: 10, assignmentId: 22 }]
    ]);
    expect(wrapper.emitted('unmount-submit')).toBeUndefined();
    expect(wrapper.get('output').attributes('title')).toContain('16.11.2026');
  });

  it('сохраняет прежнее место строки при открытии и блокирует сохранение незавершённого расчёта', async (): Promise<void> => {
    const wrapper = mountEditor();
    await wrapper.setProps({
      queueEnabled: true,
      queueSnapshot: {
        ...snapshot,
        pending: true,
        sourceAfter: { operationPositionId: 10, assignmentId: 21 }
      }
    });
    expect(wrapper.findAll('input[type="radio"]')[1].element.checked).toBe(
      true
    );
    expect(
      wrapper
        .get('.manual-start-time-modal__actions button:last-child')
        .attributes('disabled')
    ).toBeDefined();
  });

  it('сбрасывает настройки выбранной работы отдельным событием и сохраняет прежнее начало рядом с новым', async (): Promise<void> => {
    const wrapper = mountEditor();
    await wrapper.setProps({
      queueEnabled: true,
      queueSnapshot: {
        ...snapshot,
        sourceHasResettableChanges: true
      }
    });
    expect(
      wrapper.findAll('.manual-start-time-modal__queue-card')
    ).toHaveLength(2);
    expect(
      wrapper.findAll('.manual-start-time-modal__queue-card')[1].text()
    ).toContain('08:30');
    await wrapper.get('.manual-start-time-modal__reset').trigger('click');
    expect(wrapper.emitted('queue-reset')).toEqual([[]]);
    expect(wrapper.emitted('unmount-submit')).toBeUndefined();
  });

  it('разрешает календарь и прибавки только после выбора «Остальные»', async (): Promise<void> => {
    const wrapper = mountEditor();
    await wrapper.setProps({ queueEnabled: true, queueSnapshot: snapshot });
    await wrapper
      .get('[data-testid="ManualStartTimeModal-Mode-Current"]')
      .trigger('click');
    expect(
      wrapper
        .get('[data-testid="ManualStartTimeModal-Mode-OptionsList"]')
        .isVisible()
    ).toBe(true);
    await wrapper
      .get('[data-testid="ManualStartTimeModal-Mode-Options-1"]')
      .trigger('click');
    expect(wrapper.find('col-cal').exists()).toBe(true);
    expect(wrapper.findComponent(TimePicker).exists()).toBe(true);
    expect(
      wrapper.find('[data-testid="ManualStartTimeModal-Add-time"]').exists()
    ).toBe(true);
    expect(wrapper.find('input[type="radio"]').exists()).toBe(false);
    await wrapper
      .get('.manual-start-time-modal__actions button:last-child')
      .trigger('click');
    expect(wrapper.emitted('unmount-submit')).toBeDefined();
    expect(wrapper.emitted('queue-submit')).toBeUndefined();

    await wrapper
      .get('[data-testid="ManualStartTimeModal-Mode-Current"]')
      .trigger('click');
    await wrapper
      .get('[data-testid="ManualStartTimeModal-Mode-Options-0"]')
      .trigger('click');
    expect(wrapper.find('col-cal').exists()).toBe(false);
    expect(wrapper.findComponent(TimePicker).exists()).toBe(false);
    expect(wrapper.findAll('input[type="radio"]')).toHaveLength(3);
    expect(wrapper.get('.manual-start-time-modal__mode').text()).toContain(
      'Автоматическая'
    );
  });

  it('блокирует смену режима при сохранении, даже если меню уже открыто', async (): Promise<void> => {
    const wrapper = mountEditor();
    await wrapper.setProps({ queueEnabled: true, queueSnapshot: snapshot });
    await wrapper
      .get('[data-testid="ManualStartTimeModal-Mode-Current"]')
      .trigger('click');
    await wrapper.setProps({ submitting: true });
    await wrapper
      .get('[data-testid="ManualStartTimeModal-Mode-Options-1"]')
      .trigger('click');

    expect(wrapper.find('col-cal').exists()).toBe(false);
    expect(wrapper.findAll('input[type="radio"]')).toHaveLength(3);
    expect(
      wrapper
        .get('[data-testid="ManualStartTimeModal-Mode-OptionsList"]')
        .isVisible()
    ).toBe(false);
  });
});

/** Открывает настоящий редактор с исходной датой строки. */
const mountEditor = (
  startTime: Date | null = new Date(2026, 10, 16, 8, 30),
  isManualStartTime = false,
  useWorkCalendar = false
): ReturnType<typeof mount<typeof ManualStartTimeModal>> => {
  // Телепорт изолирован, чтобы проверять действия одного окна.
  return mount(ManualStartTimeModal, {
    attachTo: document.body,
    props: { open: true, startTime, isManualStartTime, useWorkCalendar },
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

  it.each([
    [2026, 10, 17],
    [2026, 11, 16],
    [2027, 10, 16]
  ])(
    'сбрасывает время на 08:00 при смене дня на %i-%i-%i только в черновике',
    async (year, month, day): Promise<void> => {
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
          detail: { date: new Date(year, month, day) }
        })
      );
      await wrapper.vm.$nextTick();

      expect(wrapper.getComponent(TimePicker).props('modelValue')).toEqual(
        new Date(year, month, day, 8)
      );
      expect(wrapper.emitted('unmount-submit')).toBeUndefined();
      await wrapper
        .get('.manual-start-time-modal__actions button:last-child')
        .trigger('click');
      expect(wrapper.emitted('unmount-submit')).toEqual([
        [new Date(year, month, day, 8)]
      ]);
      expect(original).toEqual(new Date(2026, 10, 16, 8, 30));
    }
  );

  it('сохраняет введённое время при повторном выборе того же дня', async (): Promise<void> => {
    const wrapper = mountEditor();
    const selectedDate = new Date(2026, 10, 16, 9, 45);

    wrapper
      .getComponent(TimePicker)
      .vm.$emit('update:modelValue', selectedDate.toISOString());
    await wrapper.vm.$nextTick();
    wrapper.get('col-cal').element.dispatchEvent(
      new CustomEvent('change-date', {
        detail: { date: new Date(2026, 10, 16) }
      })
    );
    await wrapper.vm.$nextTick();

    expect(wrapper.getComponent(TimePicker).props('modelValue')).toEqual(
      selectedDate
    );
    expect(wrapper.emitted('unmount-submit')).toBeUndefined();
    await wrapper
      .get('.manual-start-time-modal__actions button:last-child')
      .trigger('click');
    expect(wrapper.emitted('unmount-submit')).toEqual([[selectedDate]]);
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

  it.each([0, 1.5, 61 / 60])(
    'сразу раскрывает переданную прибавку %s часов и сохраняет её рабочими минутами',
    async (initialAdditionalHours): Promise<void> => {
      const date = new Date(2026, 10, 16, 15);
      const wrapper = mount(ManualStartTimeModal, {
        props: {
          open: true,
          startTime: date,
          useWorkCalendar: true,
          initialAdditionalHours
        },
        global: { stubs: { teleport: true } }
      });
      const input = wrapper.get<HTMLInputElement>(
        '[data-testid="ManualStartTimeModal-Additional-time"] input'
      );

      expect(Number(input.element.value)).toBe(initialAdditionalHours);
      expect(wrapper.emitted('unmount-submit')).toBeUndefined();
      await wrapper
        .get('.manual-start-time-modal__actions button:last-child')
        .trigger('click');
      const minutes = Math.round(initialAdditionalHours * 60);

      expect(wrapper.emitted('unmount-submit')).toEqual([
        minutes ? [date, minutes] : [date]
      ]);
    }
  );

  it.each([undefined, null, -1, NaN, Infinity, 8761])(
    'не раскрывает поле для отсутствующего или недопустимого начального значения %s',
    async (initialAdditionalHours): Promise<void> => {
      const wrapper = mount(ManualStartTimeModal, {
        props: {
          open: true,
          startTime: new Date(2026, 10, 16, 15),
          initialAdditionalHours
        },
        global: { stubs: { teleport: true } }
      });

      expect(
        wrapper.find('.manual-start-time-modal__addition-input').exists()
      ).toBe(false);
      // Даём календарному web component закончить подключение перед размонтированием.
      await flushPromises();
    }
  );

  it('не перезаписывает изменённую прибавку при отправке и подставляет актуальную при новом открытии', async (): Promise<void> => {
    const wrapper = mountEditor(new Date(2026, 10, 16, 15), false, true);

    // Web component календаря должен завершить подключение до закрытия окна.
    await flushPromises();
    await wrapper.setProps({ open: false, initialAdditionalHours: 1.5 });
    await wrapper.setProps({ open: true });
    await flushPromises();
    await wrapper
      .get('[data-testid="ManualStartTimeModal-Additional-time"] input')
      .setValue('2,25');
    await wrapper.setProps({ submitting: true });
    await wrapper.setProps({ submitting: false });
    expect(
      wrapper.get<HTMLInputElement>(
        '[data-testid="ManualStartTimeModal-Additional-time"] input'
      ).element.value
    ).toBe('2.25');

    await wrapper.setProps({ open: false, initialAdditionalHours: 0.5 });
    await wrapper.setProps({ open: true });
    await flushPromises();
    expect(
      wrapper.get<HTMLInputElement>(
        '[data-testid="ManualStartTimeModal-Additional-time"] input'
      ).element.value
    ).toBe('0.5');
    await wrapper.setProps({ open: false, initialAdditionalHours: undefined });
    await wrapper.setProps({ open: true });
    await flushPromises();
    expect(
      wrapper.find('.manual-start-time-modal__addition-input').exists()
    ).toBe(false);
  });

  it('раскрывает одно поле из заголовка и сохраняет его значение при повторном нажатии', async (): Promise<void> => {
    const wrapper = mountEditor();
    const button = wrapper.get('[data-testid="ManualStartTimeModal-Add-time"]');

    expect(
      wrapper.findAll('.manual-start-time-modal__addition-input')
    ).toHaveLength(0);
    expect(button.attributes('aria-expanded')).toBe('false');
    expect(
      wrapper.get('.manual-start-time-modal__time-label').text()
    ).toContain('Установка времени');
    expect(
      wrapper.get('.manual-start-time-modal__time-label').findAll('button')
    ).toHaveLength(1);
    await button.get('svg').trigger('click');

    const input = wrapper.get<HTMLInputElement>(
      '[data-testid="ManualStartTimeModal-Additional-time"] input'
    );

    expect(
      wrapper.findAll('.manual-start-time-modal__addition-input')
    ).toHaveLength(1);
    expect(button.attributes('aria-expanded')).toBe('true');
    expect(
      wrapper.get('.manual-start-time-modal__addition-input').attributes('id')
    ).toBe(button.attributes('aria-controls'));
    expect(document.activeElement).toBe(input.element);
    await input.setValue('1,50');
    wrapper
      .get<HTMLInputElement>('.time-picker__input_hour input')
      .element.focus();
    await button.trigger('click');

    expect(
      wrapper.findAll('.manual-start-time-modal__addition-input')
    ).toHaveLength(1);
    expect(document.activeElement).toBe(input.element);
    expect(Number(input.element.value)).toBe(1.5);
    expect(wrapper.emitted('unmount-submit')).toBeUndefined();
  });

  it.each([
    ['1,50', 90],
    ['1.50', 90],
    ['3,75', 225],
    ['0,25', 15],
    ['0,01', 1],
    ['0,999', 60],
    ['8760', 525600],
    ['', 0],
    ['0', 0]
  ] as const)(
    'переводит %s дробных часов в %i целых рабочих минут только при сохранении',
    async (value, minutes): Promise<void> => {
      const date = new Date(2026, 10, 16, 15);
      const wrapper = mountEditor(date, false, true);

      await wrapper
        .get('[data-testid="ManualStartTimeModal-Add-time"]')
        .trigger('click');
      await wrapper
        .get('[data-testid="ManualStartTimeModal-Additional-time"] input')
        .setValue(value);

      expect(wrapper.getComponent(TimePicker).props('modelValue')).toEqual(
        date
      );
      expect(wrapper.emitted('unmount-submit')).toBeUndefined();
      await wrapper
        .get('.manual-start-time-modal__actions button:last-child')
        .trigger('click');

      expect(wrapper.emitted('unmount-submit')).toEqual([
        minutes ? [date, minutes] : [date]
      ]);
      expect(date).toEqual(new Date(2026, 10, 16, 15));
    }
  );

  it('сохраняет дробные часы по Enter из дополнительного поля', async (): Promise<void> => {
    const date = new Date(2026, 10, 16, 15);
    const wrapper = mountEditor(date, false, true);

    await wrapper
      .get('[data-testid="ManualStartTimeModal-Add-time"]')
      .trigger('click');
    const input = wrapper.get<HTMLInputElement>(
      '[data-testid="ManualStartTimeModal-Additional-time"] input'
    );

    await input.setValue('3,75');
    expect(wrapper.emitted('unmount-submit')).toBeUndefined();
    await input.trigger('keydown', { key: 'Enter' });

    expect(wrapper.emitted('unmount-submit')).toEqual([[date, 225]]);
  });

  it.each([
    ['hour', '12', new Date(2026, 10, 16, 12, 30)],
    ['minute', '45', new Date(2026, 10, 16, 8, 45)]
  ] as const)(
    'сохраняет новое значение основного поля %s по Enter',
    async (unit, value, expectedDate): Promise<void> => {
      const wrapper = mountEditor();
      const input = wrapper.get<HTMLInputElement>(
        `.time-picker__input_${unit} input`
      );

      input.element.focus();
      await input.setValue(value);
      expect(wrapper.emitted('unmount-submit')).toBeUndefined();
      await input.trigger('keydown', { key: 'Enter' });

      expect(wrapper.emitted('unmount-submit')).toEqual([[expectedDate]]);
    }
  );

  it('не сохраняет по Enter пустую дату и не повторяет запрос во время сохранения', async (): Promise<void> => {
    const wrapper = mountEditor(null);

    await wrapper
      .get('[data-testid="ManualStartTimeModal-Add-time"]')
      .trigger('click');
    const input = wrapper.get(
      '[data-testid="ManualStartTimeModal-Additional-time"] input'
    );

    await input.setValue('1,50');
    await input.trigger('keydown', { key: 'Enter' });
    expect(wrapper.emitted('unmount-submit')).toBeUndefined();

    await wrapper.setProps({
      startTime: new Date(2026, 10, 16, 8, 30),
      submitting: true
    });
    await wrapper
      .get('.time-picker__input_hour input')
      .trigger('keydown', { key: 'Enter' });
    await wrapper
      .get('[data-testid="ManualStartTimeModal-Add-time"]')
      .trigger('click');
    expect(
      wrapper.find('.manual-start-time-modal__addition-input').exists()
    ).toBe(false);
    expect(wrapper.emitted('unmount-submit')).toBeUndefined();
  });

  it('игнорирует Enter на кнопках, автоповтор и подтверждение IME', async (): Promise<void> => {
    const wrapper = mountEditor();
    const button = wrapper.get('[data-testid="ManualStartTimeModal-Add-time"]');

    await button.trigger('keydown', { key: 'Enter' });
    await button.trigger('click');
    const input = wrapper.get(
      '[data-testid="ManualStartTimeModal-Additional-time"] input'
    );

    await input.trigger('keydown', { key: 'Enter', repeat: true });
    await input.trigger('keydown', { key: 'Enter', isComposing: true });
    expect(wrapper.emitted('unmount-submit')).toBeUndefined();
  });

  it('очищает и скрывает поле после успешного сохранения и нового открытия', async (): Promise<void> => {
    const date = new Date(2026, 10, 16, 15);
    const wrapper = mountEditor(date, false, true);

    await wrapper
      .get('[data-testid="ManualStartTimeModal-Add-time"]')
      .trigger('click');
    await wrapper
      .get('[data-testid="ManualStartTimeModal-Additional-time"] input')
      .setValue('3,75');
    await wrapper
      .get('.manual-start-time-modal__actions button:last-child')
      .trigger('click');
    expect(wrapper.emitted('unmount-submit')).toEqual([[date, 225]]);

    // Родитель закрывает окно только после успешного ответа сервера.
    await wrapper.setProps({ open: false });
    const savedDate = new Date(2026, 10, 17, 10, 15);
    await wrapper.setProps({ open: true, startTime: savedDate });
    expect(
      wrapper.findAll('.manual-start-time-modal__addition-input')
    ).toHaveLength(0);
    await wrapper
      .get('[data-testid="ManualStartTimeModal-Add-time"]')
      .trigger('click');
    expect(
      wrapper.get<HTMLInputElement>(
        '[data-testid="ManualStartTimeModal-Additional-time"] input'
      ).element.value
    ).toBe('0');
    await wrapper
      .get('.manual-start-time-modal__actions button:last-child')
      .trigger('click');
    expect(wrapper.emitted('unmount-submit')?.[1]).toEqual([savedDate]);
  });

  it('сохраняет прибавку при смене дня вместе с прежним сбросом времени на 08:00', async (): Promise<void> => {
    const wrapper = mountEditor(new Date(2026, 10, 16, 15), false, true);

    await wrapper
      .get('[data-testid="ManualStartTimeModal-Add-time"]')
      .trigger('click');
    await wrapper
      .get('[data-testid="ManualStartTimeModal-Additional-time"] input')
      .setValue('1,50');
    wrapper.get('col-cal').element.dispatchEvent(
      new CustomEvent('change-date', {
        detail: { date: new Date(2026, 10, 17) }
      })
    );
    await wrapper.vm.$nextTick();
    await wrapper
      .get('.manual-start-time-modal__actions button:last-child')
      .trigger('click');

    expect(wrapper.emitted('unmount-submit')).toEqual([
      [new Date(2026, 10, 17, 8), 90]
    ]);
  });

  it('отбрасывает прибавку при отмене и не передаёт её при сбросе', async (): Promise<void> => {
    const wrapper = mountEditor(new Date(2026, 10, 16, 15), true, true);

    await wrapper
      .get('[data-testid="ManualStartTimeModal-Add-time"]')
      .trigger('click');
    await wrapper
      .get('[data-testid="ManualStartTimeModal-Additional-time"] input')
      .setValue('1,50');
    await wrapper.get('.manual-start-time-modal__reset').trigger('click');
    expect(wrapper.emitted('unmount-submit')).toEqual([[null]]);

    await wrapper
      .findAll('button')
      .find(button => button.text() === 'Отменить')!
      .trigger('click');
    await wrapper.setProps({ open: false });
    await wrapper.setProps({ open: true });
    expect(
      wrapper.findAll('.manual-start-time-modal__addition-input')
    ).toHaveLength(0);
    await wrapper
      .get('.manual-start-time-modal__actions button:last-child')
      .trigger('click');
    expect(wrapper.emitted('unmount-submit')?.[1]).toEqual([
      new Date(2026, 10, 16, 15)
    ]);
  });

  it('блокирует поле и сохранение на время отправки, сохраняя черновик после ошибки', async (): Promise<void> => {
    const date = new Date(2026, 10, 16, 15);
    const wrapper = mountEditor(date, false, true);

    await wrapper
      .get('[data-testid="ManualStartTimeModal-Add-time"]')
      .trigger('click');
    const input = wrapper.get<HTMLInputElement>(
      '[data-testid="ManualStartTimeModal-Additional-time"] input'
    );

    await input.setValue('1,50');
    await wrapper.setProps({ submitting: true });
    expect(
      wrapper
        .get('.manual-start-time-modal__addition-input')
        .attributes('disabled')
    ).toBeDefined();
    await input.trigger('keydown', { key: 'Enter' });
    expect(wrapper.emitted('unmount-submit')).toBeUndefined();
    await wrapper.setProps({ submitting: false });
    expect(Number(input.element.value)).toBe(1.5);
    await wrapper
      .get('.manual-start-time-modal__actions button:last-child')
      .trigger('click');
    expect(wrapper.emitted('unmount-submit')).toEqual([[date, 90]]);
  });

  it('для Board прибавляет дробные часы с переходом на следующие сутки', async (): Promise<void> => {
    const date = new Date(2026, 10, 16, 23, 45);
    const wrapper = mountEditor(date);

    await wrapper
      .get('[data-testid="ManualStartTimeModal-Add-time"]')
      .trigger('click');
    await wrapper
      .get('[data-testid="ManualStartTimeModal-Additional-time"] input')
      .setValue('1,50');
    await wrapper
      .get('.manual-start-time-modal__actions button:last-child')
      .trigger('click');

    expect(wrapper.emitted('unmount-submit')).toEqual([
      [new Date(2026, 10, 17, 1, 15)]
    ]);
    expect(date).toEqual(new Date(2026, 10, 16, 23, 45));
  });
});
