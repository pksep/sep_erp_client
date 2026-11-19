import { afterEach, describe, expect, it } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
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
      wrapper.find('[data-testid="ManualStartTimeModal-Add-hours"]').exists()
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

  it('сбрасывает всю очередь отдельным событием и сохраняет прежнее начало рядом с новым', async (): Promise<void> => {
    const wrapper = mountEditor();
    await wrapper.setProps({ queueEnabled: true, queueSnapshot: snapshot });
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
      wrapper.find('[data-testid="ManualStartTimeModal-Add-hours"]').exists()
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

  it('подставляет дату после задачи или доли без перемещения автоматической очереди', async (): Promise<void> => {
    const wrapper = mountEditor();
    await wrapper.setProps({
      referenceEnabled: true,
      queueSnapshot: snapshot,
      referenceOptions: [
        {
          key: 'task:10',
          label: 'Задача №10',
          availableStart: snapshot.items[0].availableStart
        },
        {
          key: 'operation:10:22',
          label: 'ПЗ №101 · доля 2',
          availableStart: snapshot.items[1].availableStart
        }
      ]
    });
    expect(wrapper.get('.manual-start-time-modal__mode').text()).toContain(
      'Автоматическая'
    );
    expect(wrapper.findAll('input[type="radio"]')).toHaveLength(3);
    const tiles = wrapper.findAll('.manual-start-time-modal__queue-option');
    expect(tiles[1].text()).not.toContain('Задача №10');
    expect(tiles[1].attributes('title')).toContain('Задача №10');
    expect(tiles[2].attributes('title')).toContain('ПЗ №101 · доля 2');
    await wrapper.findAll('input[type="radio"]')[2].setValue();
    await wrapper
      .get('.manual-start-time-modal__actions button:last-child')
      .trigger('click');
    expect(wrapper.emitted('unmount-submit')).toEqual([
      [snapshot.items[1].availableStart]
    ]);
    expect(wrapper.emitted('queue-submit')).toBeUndefined();
    expect(wrapper.emitted('queue-reset')).toBeUndefined();
  });

  it.each(['loading', 'pending', 'missing', 'failed'])(
    'не сохраняет неподтверждённую дату после работы: %s',
    async state => {
      const wrapper = mountEditor();
      await wrapper.setProps({
        referenceEnabled: true,
        referencePending: state === 'loading',
        referenceError: state === 'failed' ? 'Даты недоступны' : '',
        queueSnapshot: { ...snapshot, pending: state === 'pending' },
        referenceOptions: [
          {
            key: 'task:1',
            label: 'Задача',
            availableStart: snapshot.items[0].availableStart
          }
        ]
      });
      if (state === 'missing') {
        await wrapper.findAll('input[type="radio"]')[1].setValue();
        await wrapper.setProps({ referenceOptions: [] });
      }
      const save = wrapper.get(
        '.manual-start-time-modal__actions button:last-child'
      );
      expect(save.attributes('disabled')).toBeDefined();
      await save.trigger('click');
      expect(wrapper.emitted('unmount-submit')).toBeUndefined();
    }
  );

  it('сохраняет ручной календарь и индивидуальный сброс для неавтоматической строки', async (): Promise<void> => {
    const wrapper = mountEditor(null, true);
    await wrapper.setProps({ referenceEnabled: true, queueSnapshot: snapshot });
    expect(wrapper.find('col-cal').exists()).toBe(true);
    await wrapper.get('.manual-start-time-modal__reset').trigger('click');
    expect(wrapper.emitted('unmount-submit')).toEqual([[null]]);
    expect(wrapper.emitted('queue-reset')).toBeUndefined();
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

  it.each(['hours', 'minutes'] as const)(
    'раскрывает обе прибавки, фокусирует %s и сохраняет значения при повторном нажатии плюса',
    async (unit): Promise<void> => {
      const wrapper = mountEditor();
      const button = wrapper.get(
        `[data-testid="ManualStartTimeModal-Add-${unit}"]`
      );

      expect(
        wrapper.findAll('.manual-start-time-modal__addition-input')
      ).toHaveLength(0);
      expect(button.attributes('aria-expanded')).toBe('false');
      // Подпись и отдельная кнопка раскрывают поле через обработчик общего блока.
      await wrapper
        .findAll('.manual-start-time-modal__addition-label')
        .find(label =>
          label
            .find(`[data-testid="ManualStartTimeModal-Add-${unit}"]`)
            .exists()
        )!
        .get('span')
        .trigger('click');

      const input = wrapper.get<HTMLInputElement>(
        `[data-testid="ManualStartTimeModal-Additional-${unit}"] input`
      );

      expect(
        wrapper.findAll('.manual-start-time-modal__addition-input')
      ).toHaveLength(2);
      expect(document.activeElement).toBe(input.element);
      await input.setValue('7');
      const otherUnit = unit === 'hours' ? 'minutes' : 'hours';
      const otherInput = wrapper.get<HTMLInputElement>(
        `[data-testid="ManualStartTimeModal-Additional-${otherUnit}"] input`
      );

      await otherInput.setValue('11');
      const otherButton = wrapper.get(
        `[data-testid="ManualStartTimeModal-Add-${otherUnit}"]`
      );

      expect(otherButton.attributes('aria-expanded')).toBe('true');
      expect(button.attributes('aria-controls')).toBe(
        otherButton.attributes('aria-controls')
      );
      // Повторное раскрытие возвращает фокус из основного редактора времени.
      wrapper
        .get<HTMLInputElement>('.time-picker__input_hour input')
        .element.focus();
      await button.get('svg').trigger('click');

      expect(
        wrapper.findAll('.manual-start-time-modal__addition-input')
      ).toHaveLength(2);
      expect(button.attributes('aria-expanded')).toBe('true');
      expect(document.activeElement).toBe(input.element);
      expect(input.element.value).toBe('7');
      expect(otherInput.element.value).toBe('11');
      expect(wrapper.emitted('unmount-submit')).toBeUndefined();
    }
  );

  it.each(['hours', 'minutes'] as const)(
    'сохраняет обе прибавки по Enter из поля %s',
    async (unit): Promise<void> => {
      const date = new Date(2026, 10, 16, 15);
      const wrapper = mountEditor(date, false, true);

      for (const [field, value] of [
        ['hours', 3],
        ['minutes', 45]
      ] as const) {
        await wrapper
          .get(`[data-testid="ManualStartTimeModal-Add-${field}"]`)
          .trigger('click');
        await wrapper
          .get(`[data-testid="ManualStartTimeModal-Additional-${field}"] input`)
          .setValue(String(value));
      }

      const input = wrapper.get<HTMLInputElement>(
        `[data-testid="ManualStartTimeModal-Additional-${unit}"] input`
      );

      input.element.focus();
      expect(wrapper.emitted('unmount-submit')).toBeUndefined();
      await input.trigger('keydown', { key: 'Enter' });

      expect(wrapper.emitted('unmount-submit')).toEqual([[date, 225]]);
      expect(date).toEqual(new Date(2026, 10, 16, 15));
    }
  );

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
      .get('[data-testid="ManualStartTimeModal-Add-hours"]')
      .trigger('click');
    const input = wrapper.get(
      '[data-testid="ManualStartTimeModal-Additional-hours"] input'
    );

    await input.setValue('3');
    await input.trigger('keydown', { key: 'Enter' });
    expect(wrapper.emitted('unmount-submit')).toBeUndefined();

    await wrapper.setProps({
      startTime: new Date(2026, 10, 16, 8, 30),
      submitting: true
    });
    const timeInput = wrapper.get<HTMLInputElement>(
      '.time-picker__input_hour input'
    );

    timeInput.element.focus();
    await timeInput.trigger('keydown', { key: 'Enter' });
    expect(wrapper.emitted('unmount-submit')).toBeUndefined();
  });

  it('игнорирует Enter на кнопках, автоповтор и подтверждение IME', async (): Promise<void> => {
    const wrapper = mountEditor();
    const button = wrapper.get(
      '[data-testid="ManualStartTimeModal-Add-hours"]'
    );

    await button.trigger('keydown', { key: 'Enter' });
    await button.trigger('click');
    const input = wrapper.get(
      '[data-testid="ManualStartTimeModal-Additional-hours"] input'
    );

    await input.trigger('keydown', { key: 'Enter', repeat: true });
    await input.trigger('keydown', { key: 'Enter', isComposing: true });
    expect(wrapper.emitted('unmount-submit')).toBeUndefined();
  });

  it.each([
    ['hours', 3, 180],
    ['minutes', 45, 45]
  ] as const)(
    'передаёт %s отдельными рабочими минутами без изменения исходной даты ПЗ',
    async (unit, value, minutes): Promise<void> => {
      const date = new Date(2026, 10, 16, 15);
      const wrapper = mountEditor(date, false, true);

      await wrapper
        .get(`[data-testid="ManualStartTimeModal-Add-${unit}"]`)
        .trigger('click');
      await wrapper
        .get(`[data-testid="ManualStartTimeModal-Additional-${unit}"] input`)
        .setValue(String(value));
      expect(wrapper.getComponent(TimePicker).props('modelValue')).toEqual(
        date
      );
      expect(wrapper.emitted('unmount-submit')).toBeUndefined();
      await wrapper
        .get('.manual-start-time-modal__actions button:last-child')
        .trigger('click');

      expect(wrapper.emitted('unmount-submit')).toEqual([[date, minutes]]);
      expect(date).toEqual(new Date(2026, 10, 16, 15));
    }
  );

  it('суммирует часы и минуты и очищает поля после сохранения и нового открытия', async (): Promise<void> => {
    const date = new Date(2026, 10, 16, 15);
    const wrapper = mountEditor(date, false, true);

    for (const [unit, value] of [
      ['hours', 3],
      ['minutes', 45]
    ] as const) {
      await wrapper
        .get(`[data-testid="ManualStartTimeModal-Add-${unit}"]`)
        .trigger('click');
      await wrapper
        .get(`[data-testid="ManualStartTimeModal-Additional-${unit}"] input`)
        .setValue(String(value));
    }
    expect(
      wrapper.findAll('.manual-start-time-modal__addition-input')
    ).toHaveLength(2);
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
      .get('[data-testid="ManualStartTimeModal-Add-hours"]')
      .trigger('click');
    expect(
      (
        wrapper.get(
          '[data-testid="ManualStartTimeModal-Additional-hours"] input'
        ).element as HTMLInputElement
      ).value
    ).toBe('0');
    await wrapper
      .get('.manual-start-time-modal__actions button:last-child')
      .trigger('click');
    expect(wrapper.emitted('unmount-submit')?.[1]).toEqual([savedDate]);
  });

  it('отбрасывает прибавку при отмене и не передаёт её при сбросе', async (): Promise<void> => {
    const wrapper = mountEditor(new Date(2026, 10, 16, 15), true, true);

    await wrapper
      .get('[data-testid="ManualStartTimeModal-Add-hours"]')
      .trigger('click');
    await wrapper
      .get('[data-testid="ManualStartTimeModal-Additional-hours"] input')
      .setValue('3');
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

  it('для Board прибавляет обычное время с переходом на следующие сутки', async (): Promise<void> => {
    const wrapper = mountEditor(new Date(2026, 10, 16, 23, 45));

    for (const [unit, value] of [
      ['hours', 1],
      ['minutes', 30]
    ] as const) {
      await wrapper
        .get(`[data-testid="ManualStartTimeModal-Add-${unit}"]`)
        .trigger('click');
      await wrapper
        .get(`[data-testid="ManualStartTimeModal-Additional-${unit}"] input`)
        .setValue(String(value));
    }
    await wrapper
      .get('.manual-start-time-modal__actions button:last-child')
      .trigger('click');

    expect(wrapper.emitted('unmount-submit')).toEqual([
      [new Date(2026, 10, 17, 1, 15)]
    ]);
  });
});
