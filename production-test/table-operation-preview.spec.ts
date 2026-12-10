import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import TableTdOperationExtension from '@/UI/Table/TableTdOperationExtension.vue';

enableAutoUnmount(afterEach);

const mountOptions = {
  attachTo: document.body,
  props: {
    id: 42,
    count: 26,
    finishedCount: 0,
    mainTime: 10,
    dateExecute: '2025-01-01T09:00:00Z'
  },
  slots: { default: 'Слесарно-сверлильная и нарезание резьбы' },
  global: {
    stubs: {
      YTooltip: { template: '<div><slot /></div>' },
      YIcon: true
    }
  }
};

describe('Карточка операции: просрочки и раскрытие', (): void => {
  it('показывает длительность в чч:мм и сохраняет знак и нулевые значения', (): void => {
    const wrapper = mount(TableTdOperationExtension, {
      ...mountOptions,
      props: {
        ...mountOptions.props,
        operationDelays: {
          workStartReadinessDelay: 48925.8,
          calculatedStartTimeDelay: -13350,
          productionDelay: 0
        }
      }
    });

    // Проверяем минуты из API, а не заранее форматированные значения.
    const values = wrapper.findAll('.table-td-operation__delay-value');

    expect(values.map(value => value.text())).toEqual([
      '815:26',
      '-222:30',
      '00:00'
    ]);
    expect(values[0].classes()).toContain(
      'table-td-operation__delay-value_ready'
    );
    expect(values[1].classes()).toContain(
      'table-td-operation__delay-value_overdue'
    );
    expect(values[2].classes()).toContain(
      'table-td-operation__delay-value_ready'
    );
  });

  it('не превращает отсутствующие или нечисловые просрочки в нули', (): void => {
    const wrapper = mount(TableTdOperationExtension, {
      ...mountOptions,
      props: {
        ...mountOptions.props,
        operationDelays: {
          workStartReadinessDelay: null,
          calculatedStartTimeDelay: Number.NaN
        }
      }
    });

    expect(
      wrapper
        .findAll('.table-td-operation__delay-value')
        .map(value => value.text())
    ).toEqual(['—', '—', '—']);
  });

  it.each([
    [0, 'queue'],
    [15, 'started'],
    [26, 'finished']
  ] as const)(
    'сохраняет статус операции при выполнении %s из 26',
    (finishedCount, status): void => {
      const wrapper = mount(TableTdOperationExtension, {
        ...mountOptions,
        props: { ...mountOptions.props, finishedCount }
      });

      expect(wrapper.classes()).toContain(`table-td-operation_${status}`);
      expect(wrapper.get('.table-td-operation__wrapper').classes()).toContain(
        `table-td-operation_${status}`
      );
    }
  );

  it('переносит ту же карточку поверх таблицы и сохраняет оба контракта клика', async (): Promise<void> => {
    const onClick = vi.fn();
    const wrapper = mount(TableTdOperationExtension, {
      ...mountOptions,
      attrs: { onClick }
    });
    const card = wrapper.get('.table-td-operation__wrapper').element;

    await wrapper.trigger('mouseenter');
    await nextTick();

    // Карточка продолжает использовать исходный slot и находится вне td.
    expect(card.parentElement).toBe(document.body);
    expect(
      card.classList.contains('table-td-operation__wrapper_expanded')
    ).toBe(true);
    expect(
      document.querySelector('[data-testid="TableTdOperation-Backdrop"]')
    ).not.toBeNull();

    card.querySelector<HTMLElement>('.table-td-operation__name')?.click();

    expect(wrapper.emitted('unmount-click')).toEqual([[42]]);
    expect(onClick).toHaveBeenCalledOnce();

    await nextTick();

    expect(card.closest('td')).toBe(wrapper.element);
    expect(
      document.querySelector('[data-testid="TableTdOperation-Backdrop"]')
    ).toBeNull();
  });

  it('возвращает карточку в таблицу при уходе мыши', async (): Promise<void> => {
    const wrapper = mount(TableTdOperationExtension, mountOptions);
    const card = wrapper.get('.table-td-operation__wrapper').element;

    await wrapper.trigger('mouseenter');
    card.dispatchEvent(new MouseEvent('mouseleave'));
    await nextTick();

    expect(card.closest('td')).toBe(wrapper.element);
    expect(document.querySelector('.table-td-operation__backdrop')).toBeNull();
  });

  it('переключает просмотр между таблицей и диалогом', async (): Promise<void> => {
    const table = mount(TableTdOperationExtension, mountOptions);
    const dialog = document.createElement('dialog');

    document.body.append(dialog);

    const modalTable = mount(TableTdOperationExtension, {
      ...mountOptions,
      attachTo: dialog
    });
    const modalCard = modalTable.get('.table-td-operation__wrapper').element;

    try {
      // Один id в разных таблицах также не должен создавать два просмотра.
      await table.trigger('mouseenter');
      await modalTable.trigger('mouseenter');
      await nextTick();

      expect(modalCard.parentElement).toBe(dialog);
      expect(table.find('.table-td-operation__wrapper').exists()).toBe(true);
      expect(
        document.querySelectorAll('.table-td-operation__backdrop')
      ).toHaveLength(1);

      await table.trigger('mouseenter');

      expect(modalCard.closest('td')).toBe(modalTable.element);
      expect(
        document.querySelectorAll('.table-td-operation__backdrop')
      ).toHaveLength(1);
    } finally {
      modalTable.unmount();
      dialog.remove();
    }
  });

  it.each(['scroll', 'resize', 'Escape'])(
    'закрывает просмотр при %s',
    async (action): Promise<void> => {
      const wrapper = mount(TableTdOperationExtension, mountOptions);

      await wrapper.trigger('mouseenter');
      await nextTick();

      window.dispatchEvent(
        action === 'Escape'
          ? new KeyboardEvent('keydown', { key: 'Escape' })
          : new Event(action)
      );
      await nextTick();

      expect(wrapper.find('.table-td-operation__wrapper').exists()).toBe(true);
      expect(
        document.querySelector('[data-testid="TableTdOperation-Backdrop"]')
      ).toBeNull();
    }
  );

  it('оставляет только последнюю карточку при быстрых открытиях без mouseleave', async (): Promise<void> => {
    const wrappers = [42, 43, 44].map(id =>
      mount(TableTdOperationExtension, {
        ...mountOptions,
        props: { ...mountOptions.props, id }
      })
    );

    // Уход мыши может потеряться при переносе карточки: открываем все до nextTick.
    for (let index = 0; index < 60; index += 1) {
      wrappers[index % wrappers.length].element.dispatchEvent(
        new MouseEvent('mouseenter')
      );
    }

    await nextTick();
    await nextTick();

    expect(
      document.querySelectorAll('.table-td-operation__backdrop')
    ).toHaveLength(1);
    expect(
      document.querySelectorAll('.table-td-operation__wrapper_expanded')
    ).toHaveLength(1);
    expect(wrappers[0].find('.table-td-operation__wrapper').exists()).toBe(
      true
    );
    expect(wrappers[1].find('.table-td-operation__wrapper').exists()).toBe(
      true
    );
    expect(wrappers[2].find('.table-td-operation__wrapper').exists()).toBe(
      false
    );

    // Удаление прежней карточки не должно сбросить владельца текущего просмотра.
    wrappers[0].unmount();
    await wrappers[1].trigger('mouseenter');

    expect(
      document.querySelectorAll('.table-td-operation__backdrop')
    ).toHaveLength(1);
    expect(wrappers[2].find('.table-td-operation__wrapper').exists()).toBe(
      true
    );
  });

  it.each(['pointermove', 'pointerdown', 'blur'])(
    'закрывает карточку при %s вне просмотра без mouseleave',
    async (action): Promise<void> => {
      const wrapper = mount(TableTdOperationExtension, mountOptions);

      await wrapper.trigger('mouseenter');
      await nextTick();

      if (action === 'blur') {
        window.dispatchEvent(new Event(action));
      } else {
        // События внутри карточки и её исходной ячейки не закрывают просмотр.
        document
          .querySelector('.table-td-operation__name')
          ?.dispatchEvent(new MouseEvent(action, { bubbles: true }));
        wrapper.element.dispatchEvent(
          new MouseEvent(action, { bubbles: true })
        );
        await nextTick();

        expect(
          document.querySelectorAll('.table-td-operation__backdrop')
        ).toHaveLength(1);
        document.body.dispatchEvent(new MouseEvent(action, { bubbles: true }));
      }

      await nextTick();

      expect(
        document.querySelector('.table-td-operation__backdrop')
      ).toBeNull();
      expect(wrapper.find('.table-td-operation__wrapper').exists()).toBe(true);
    }
  );

  it('не оставляет просмотр и подписки после закрытия до nextTick', async (): Promise<void> => {
    const wrapper = mount(TableTdOperationExtension, mountOptions);
    const addListener = vi.spyOn(window, 'addEventListener');
    const removeListener = vi.spyOn(window, 'removeEventListener');

    try {
      // Escape может прийти до окончания отложенного позиционирования.
      wrapper.element.dispatchEvent(new MouseEvent('mouseenter'));
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      await nextTick();
      await nextTick();

      expect(
        document.querySelector('.table-td-operation__backdrop')
      ).toBeNull();

      for (const [type, listener, options] of addListener.mock.calls) {
        const capture =
          typeof options === 'boolean' ? options : !!options?.capture;

        expect(removeListener).toHaveBeenCalledWith(type, listener, capture);
      }
    } finally {
      addListener.mockRestore();
      removeListener.mockRestore();
    }
  });

  it('закрывает просмотр при переиспользовании строки и удалении компонента', async (): Promise<void> => {
    const wrapper = mount(TableTdOperationExtension, mountOptions);

    await wrapper.trigger('mouseenter');
    await nextTick();
    await wrapper.setProps({ id: 43 });

    expect(wrapper.find('.table-td-operation__wrapper').exists()).toBe(true);

    await wrapper.trigger('mouseenter');
    await nextTick();
    wrapper.unmount();

    expect(
      document.querySelector('[data-testid="TableTdOperation-Backdrop"]')
    ).toBeNull();
  });

  it('сохраняет прочерк пустой позиции без просрочек и раскрытия', async (): Promise<void> => {
    const wrapper = mount(TableTdOperationExtension, {
      ...mountOptions,
      props: {
        ...mountOptions.props,
        id: undefined,
        count: undefined,
        finishedCount: undefined
      }
    });

    await wrapper.trigger('mouseenter');

    expect(wrapper.get('.table-td-operation__name').text()).toBe('-');
    expect(wrapper.find('.table-td-operation__delays').exists()).toBe(false);
    expect(
      document.querySelector('[data-testid="TableTdOperation-Backdrop"]')
    ).toBeNull();
  });
});
