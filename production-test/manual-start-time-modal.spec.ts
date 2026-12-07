import { afterEach, describe, expect, it } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { TimePicker, Tooltip } from '@pksep/yui';
import ManualStartTimeModal from '@/components/ProductionTask/ManualStartTimeModal.vue';
import { parseResourceQueueSnapshot } from '@/api/extensions/parse-resource-queue-snapshot';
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
      wrapper
        .find('[data-testid="ManualStartTimeModal-Additional-time"]')
        .exists()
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

  it.each([
    {
      after: null,
      inQueue: true,
      expected: [
        ['-02:00', '00:00'],
        ['01:00', '-'],
        ['00:00', '00:30']
      ]
    },
    {
      after: 21,
      inQueue: true,
      expected: [
        ['01:00', '-'],
        ['-02:00', '00:00'],
        ['00:00', '00:30']
      ]
    },
    {
      after: 22,
      inQueue: true,
      expected: [
        ['01:00', '-'],
        ['00:00', '00:30'],
        ['-02:00', '00:00']
      ]
    },
    {
      after: 21,
      inQueue: false,
      expected: [
        ['01:00', '-'],
        ['00:00', '00:30'],
        ['-', '-']
      ]
    }
  ])(
    'показывает просрочки текущих работ по местам при after=$after, inQueue=$inQueue',
    async ({ after, inQueue, expected }): Promise<void> => {
      const wrapper = mountEditor();
      const queueSnapshot = parseResourceQueueSnapshot({
        ...snapshot,
        sourceAfter: after
          ? { operationPositionId: 10, assignmentId: after }
          : null,
        sourcePosition: inQueue
          ? {
              taskId: 17,
              assignmentId: null,
              productionDelay: -120,
              workStartReadinessDelay: 0
            }
          : null,
        items: [
          {
            ...snapshot.items[0],
            productionDelay: 60,
            workStartReadinessDelay: null
          },
          {
            ...snapshot.items[1],
            productionDelay: 0,
            workStartReadinessDelay: 30
          }
        ]
      });

      await wrapper.setProps({ queueEnabled: true, queueSnapshot });
      const options = wrapper.findAll('.manual-start-time-modal__queue-option');
      const displayedDelays = (): string[][] =>
        options.map(option =>
          option
            .findAll('.manual-start-time-modal__delay')
            .map(value => value.text())
        );

      expect(displayedDelays()).toEqual(expected);
      for (const option of options) {
        expect(option.get('.manual-start-time-modal__separator').text()).toBe(
          '/'
        );
        for (const value of option.findAll('.manual-start-time-modal__delay')) {
          // Цвет зависит от знака длительности; прочерк и ноль не подсвечиваются.
          const isOverdue = /^-\d/.test(value.text());
          const isAhead = !isOverdue && /[1-9]/.test(value.text());

          expect(value.classes('manual-start-time-modal__delay_overdue')).toBe(
            isOverdue
          );
          expect(value.classes('manual-start-time-modal__delay_ahead')).toBe(
            isAhead
          );
        }
      }
      const hints = [
        'Просрочка изготовления, ч',
        'Просрочка готовности начала работ, ч'
      ];
      const targets = options[0].findAllComponents(Tooltip);
      expect(targets).toHaveLength(2);
      for (const [index, target] of targets.entries()) {
        await target.trigger('mouseenter');
        expect(target.get('.tooltip-yui-kit__hint_show').text()).toBe(
          hints[index]
        );
        await target.trigger('mouseleave');
      }
      await options[2].get('input').setValue();
      expect(displayedDelays()).toEqual(expected);
      await wrapper
        .get('.manual-start-time-modal__actions button:last-child')
        .trigger('click');
      expect(wrapper.emitted('queue-submit')).toEqual([
        [{ operationPositionId: 10, assignmentId: 22 }]
      ]);
    }
  );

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
      wrapper
        .find('[data-testid="ManualStartTimeModal-Additional-time"]')
        .exists()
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

  it.each([
    [0, '00:00'],
    [1.5, '01:30'],
    [-1.5, '-01:30'],
    [61 / 60, '01:01'],
    [-61 / 60, '-01:01']
  ] as const)(
    'сразу показывает переданное смещение %s часов и сохраняет её рабочими минутами',
    async (initialAdditionalHours, formatted): Promise<void> => {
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

      expect(input.element.value).toBe(formatted);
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

  it.each([undefined, null, NaN, Infinity, -8761, 8761])(
    'показывает ноль для отсутствующего или недопустимого начального значения %s',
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
        wrapper.get<HTMLInputElement>(
          '[data-testid="ManualStartTimeModal-Additional-time"] input'
        ).element.value
      ).toBe('00:00');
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
      .setValue('02:15');
    await wrapper.setProps({ submitting: true });
    await wrapper.setProps({ submitting: false });
    expect(
      wrapper.get<HTMLInputElement>(
        '[data-testid="ManualStartTimeModal-Additional-time"] input'
      ).element.value
    ).toBe('02:15');

    await wrapper.setProps({ open: false, initialAdditionalHours: 0.5 });
    await wrapper.setProps({ open: true });
    await flushPromises();
    expect(
      wrapper.get<HTMLInputElement>(
        '[data-testid="ManualStartTimeModal-Additional-time"] input'
      ).element.value
    ).toBe('00:30');
    await wrapper.setProps({ open: false, initialAdditionalHours: undefined });
    await wrapper.setProps({ open: true });
    await flushPromises();
    expect(
      wrapper.get<HTMLInputElement>(
        '[data-testid="ManualStartTimeModal-Additional-time"] input'
      ).element.value
    ).toBe('00:00');
  });

  it('сразу показывает одно поле смещения без кнопки раскрытия', async (): Promise<void> => {
    const wrapper = mountEditor();

    expect(
      wrapper.findAll('.manual-start-time-modal__addition-input')
    ).toHaveLength(1);
    expect(
      wrapper.find('[data-testid="ManualStartTimeModal-Add-time"]').exists()
    ).toBe(false);
    const input = wrapper.get<HTMLInputElement>(
      '[data-testid="ManualStartTimeModal-Additional-time"] input'
    );

    expect(input.element.value).toBe('00:00');
    expect(input.element.labels?.[0].textContent).toContain(
      'Смещение времени в формате чч:мм'
    );
    await input.setValue('-1:30');
    expect(input.element.value).toBe('-01:30');
    expect(wrapper.emitted('unmount-submit')).toBeUndefined();
  });

  it.each([
    ['1:30', 90],
    ['01:30', 90],
    ['-1:30', -90],
    ['-01:30', -90],
    ['-00:01', -1],
    ['-8760:00', -525600],
    ['03:45', 225],
    ['00:15', 15],
    ['00:01', 1],
    ['00:60', 60],
    ['8760:00', 525600],
    ['', 0],
    ['0', 0]
  ] as const)(
    'переводит смещение %s в %i рабочих минут только при сохранении',
    async (value, minutes): Promise<void> => {
      const date = new Date(2026, 10, 16, 15);
      const wrapper = mountEditor(date, false, true);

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

  it('сохраняет смещение чч:мм по Enter из дополнительного поля', async (): Promise<void> => {
    const date = new Date(2026, 10, 16, 15);
    const wrapper = mountEditor(date, false, true);

    const input = wrapper.get<HTMLInputElement>(
      '[data-testid="ManualStartTimeModal-Additional-time"] input'
    );

    await input.setValue('03:45');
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

    const input = wrapper.get(
      '[data-testid="ManualStartTimeModal-Additional-time"] input'
    );

    await input.setValue('1:30');
    await input.trigger('keydown', { key: 'Enter' });
    expect(wrapper.emitted('unmount-submit')).toBeUndefined();

    await wrapper.setProps({
      startTime: new Date(2026, 10, 16, 8, 30),
      submitting: true
    });
    await wrapper
      .get('.time-picker__input_hour input')
      .trigger('keydown', { key: 'Enter' });
    expect(
      wrapper.get<HTMLInputElement>(
        '[data-testid="ManualStartTimeModal-Additional-time"] input'
      ).element.value
    ).toBe('00:00');
    expect(wrapper.emitted('unmount-submit')).toBeUndefined();
  });

  it('игнорирует Enter на кнопках, автоповтор и подтверждение IME', async (): Promise<void> => {
    const wrapper = mountEditor();
    const button = wrapper.get('.manual-start-time-modal__clock');

    await button.trigger('keydown', { key: 'Enter' });
    const input = wrapper.get(
      '[data-testid="ManualStartTimeModal-Additional-time"] input'
    );

    await input.trigger('keydown', { key: 'Enter', repeat: true });
    await input.trigger('keydown', { key: 'Enter', isComposing: true });
    expect(wrapper.emitted('unmount-submit')).toBeUndefined();
  });

  it('очищает видимое поле после успешного сохранения и нового открытия', async (): Promise<void> => {
    const date = new Date(2026, 10, 16, 15);
    const wrapper = mountEditor(date, false, true);

    await wrapper
      .get('[data-testid="ManualStartTimeModal-Additional-time"] input')
      .setValue('03:45');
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
    ).toHaveLength(1);
    expect(
      wrapper.get<HTMLInputElement>(
        '[data-testid="ManualStartTimeModal-Additional-time"] input'
      ).element.value
    ).toBe('00:00');
    await wrapper
      .get('.manual-start-time-modal__actions button:last-child')
      .trigger('click');
    expect(wrapper.emitted('unmount-submit')?.[1]).toEqual([savedDate]);
  });

  it('сохраняет прибавку при смене дня вместе с прежним сбросом времени на 08:00', async (): Promise<void> => {
    const wrapper = mountEditor(new Date(2026, 10, 16, 15), false, true);

    await wrapper
      .get('[data-testid="ManualStartTimeModal-Additional-time"] input')
      .setValue('1:30');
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
      .get('[data-testid="ManualStartTimeModal-Additional-time"] input')
      .setValue('1:30');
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
    ).toHaveLength(1);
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

    const input = wrapper.get<HTMLInputElement>(
      '[data-testid="ManualStartTimeModal-Additional-time"] input'
    );

    await input.setValue('1:30');
    await wrapper.setProps({ submitting: true });
    expect(
      wrapper
        .get('.manual-start-time-modal__addition-input')
        .attributes('disabled')
    ).toBeDefined();
    await input.trigger('keydown', { key: 'Enter' });
    expect(wrapper.emitted('unmount-submit')).toBeUndefined();
    await wrapper.setProps({ submitting: false });
    expect(input.element.value).toBe('01:30');
    await wrapper
      .get('.manual-start-time-modal__actions button:last-child')
      .trigger('click');
    expect(wrapper.emitted('unmount-submit')).toEqual([[date, 90]]);
  });

  it.each([
    ['1:30', new Date(2026, 10, 17, 1, 15)],
    ['-25:30', new Date(2026, 10, 15, 22, 15)]
  ] as const)(
    'для Board применяет смещение %s с переходом суток',
    async (hours, expected): Promise<void> => {
      const date = new Date(2026, 10, 16, 23, 45);
      const wrapper = mountEditor(date);

      await wrapper
        .get('[data-testid="ManualStartTimeModal-Additional-time"] input')
        .setValue(hours);
      await wrapper
        .get('.manual-start-time-modal__actions button:last-child')
        .trigger('click');

      expect(wrapper.emitted('unmount-submit')).toEqual([[expected]]);
      expect(date).toEqual(new Date(2026, 10, 16, 23, 45));
    }
  );
});
