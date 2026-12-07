import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { StockOrderType } from '@pksep/zod-shared';
import type { IWorkloadByEntityResponse } from '@pksep/zod-shared';
import WorkloadWorkdayEditor from '@/components/ProductionTask/Workload/WorkloadWorkdayEditor.vue';
import WorkloadWorkdayEditorHarness from './WorkloadWorkdayEditorHarness.vue';
import { mergeWorkloadWorkdays } from '@/components/ProductionTask/Workload/extension/merge-workload-workdays';
import { getWorkloadExecuters } from '@/components/ProductionTask/Workload/extension/use-workload-executer-table';
import useWorkloadTable from '@/components/ProductionTask/Workload/extension/use-workload-table';
import WorkloadTable from '@/components/ProductionTask/Workload/WorkloadTable.vue';
import WorkloadExecuterTable from '@/components/ProductionTask/Workload/WorkloadExecuterTable.vue';
import WorkloadHoursBadge from '@/components/ProductionTask/Workload/WorkloadHoursBadge.vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import permissionDisabled from '@/utils/directives/v-permission-disabled';
import buttonSource from '@/components/ProductionTask/Workload/WorkloadWorkdayButton.vue?raw';
import { compileStyle, parse } from '@vue/compiler-sfc';
import { createPopper } from '@popperjs/core';
import type useBoardApi from '@/api/board';

const { saveWorkday, canEdit, fetchWorkload, fetchExecutorWorkload } =
  vi.hoisted(() => ({
    saveWorkday: vi.fn(),
    canEdit: vi.fn(() => true),
    fetchWorkload: vi.fn(),
    fetchExecutorWorkload:
      vi.fn<ReturnType<typeof useBoardApi>['fetchExecutorWorkload']>()
  }));

vi.mock('@popperjs/core', async importOriginal => {
  const original = await importOriginal<typeof import('@popperjs/core')>();

  // Сохраняем реальное позиционирование и проверяем, к какой кнопке привязана форма.
  return { ...original, createPopper: vi.fn(original.createPopper) };
});

vi.mock(
  '@/api/board',
  async (importOriginal): Promise<typeof import('@/api/board')> => {
    const original = await importOriginal<typeof import('@/api/board')>();

    return {
      ...original,
      default: (): ReturnType<typeof original.default> => ({
        ...original.default(),
        fetchExecutorWorkload
      })
    };
  }
);

vi.mock('@/api/production-task', () => ({
  default: () => ({
    fetchSetResourceWorkday: saveWorkday,
    fetchWorkloadByEntity: fetchWorkload
  })
}));
vi.mock('@/stores/permissions', () => ({
  usePermissionsStore: () => ({
    canRequirement: canEdit,
    $subscribe: vi.fn(() => vi.fn())
  })
}));

/** Возвращает единственную открытую форму из портала редактора. */
const form = (): HTMLFormElement => {
  const element = document.querySelector<HTMLFormElement>(
    '.workload-workday-editor__form'
  );
  if (!element) throw new Error('Редактор рабочего дня не открылся');

  return element;
};

/** Меняет часы и минуты и отправляет форму тем же событием, что Enter пользователя. */
const submitDuration = async (hours: string, minutes = '0'): Promise<void> => {
  for (const [name, value] of [
    ['hours', hours],
    ['minutes', minutes]
  ]) {
    const input = form().querySelector<HTMLInputElement>(
      `input[data-testid="Workday-${name === 'hours' ? 'Hours' : 'Minutes'}-Input"]`
    );
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }
  form().dispatchEvent(
    new Event('submit', { bubbles: true, cancelable: true })
  );
  await flushPromises();
};

describe('Дневная норма загрузки', () => {
  const wrappers: ReturnType<typeof mount>[] = [];

  it('после компиляции scoped CSS кнопка часов видна без наведения', (): void => {
    const { descriptor } = parse(buttonSource);
    const compiled = compileStyle({
      source: descriptor.styles[0].content,
      filename: 'WorkloadWorkdayButton.vue',
      id: 'data-v-workday-visible-test',
      scoped: true
    });
    const style = document.createElement('style');
    style.textContent = compiled.code;
    document.head.append(style);
    const table = document.createElement('table');
    table.innerHTML =
      '<tbody><tr><td><span class="workload-workday-editor" data-v-workday-visible-test><button class="workload-workday-editor__trigger" data-v-workday-visible-test></button></span></td></tr></tbody>';
    document.body.append(table);

    try {
      // Проверяем вычисленный стиль кнопки в обычной ячейке без hover-состояния.
      expect(getComputedStyle(table.querySelector('button')).opacity).toBe('1');
    } finally {
      style.remove();
      table.remove();
    }
  });

  beforeEach(() => {
    vi.clearAllMocks();
    canEdit.mockReturnValue(true);
    saveWorkday.mockResolvedValue({});
    fetchExecutorWorkload.mockResolvedValue({ ok: true, data: [] });
  });

  afterEach(() => {
    // Снимаем обработчики и порталы общего редактора между сценариями.
    wrappers.splice(0).forEach(wrapper => wrapper.unmount());
    document.body.innerHTML = '';
    vi.useRealTimers();
  });

  /** Открывает редактор с нормой из ответа API. */
  const openEditor = async (
    minutes = 480,
    entityType = StockOrderType.ass
  ): Promise<ReturnType<typeof mount>> => {
    const wrapper = mount(WorkloadWorkdayEditorHarness, {
      attachTo: document.body,
      props: {
        resourceId: 7,
        entityType,
        workDate: '2026-11-07',
        workdayMinutes: minutes
      }
    });
    wrappers.push(wrapper);
    await wrapper.get('button').trigger('click');
    await flushPromises();

    return wrapper;
  };

  /** Монтирует несколько ресурсов и дат с одной формой на всю таблицу. */
  const mountEditorTable = (
    size: 'large' | 'mini',
    type = StockOrderType.ass
  ): ReturnType<typeof mount> => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/', component: { render: (): null => null } }]
    });
    const items = [7, 8].map(id => ({
      executer: { id, label: `Ресурс ${id}` },
      operations: [],
      isDebt: false,
      days: ['2026-11-07', '2026-11-08'].map(workDate => ({
        workDate,
        normHours: 0,
        deltaTime: 0,
        datesToCheck: [],
        workdayMinutes: id === 7 ? 0 : 125
      }))
    }));
    const global = { plugins: [router], directives: { permissionDisabled } };
    // Проверяем оба настоящих потребителя общего редактора.
    const wrapper =
      size === 'large'
        ? mount(WorkloadTable, {
            attachTo: document.body,
            props: { items, type, isLoading: false },
            global
          })
        : mount(WorkloadExecuterTable, {
            attachTo: document.body,
            props: { executers: items, type, showStartWorkload: true },
            global
          });
    wrappers.push(wrapper);

    return wrapper;
  };

  it.each([
    ['large', StockOrderType.ass],
    ['large', StockOrderType.metall],
    ['mini', StockOrderType.ass],
    ['mini', StockOrderType.metall]
  ] as const)(
    'создаёт одну форму для %s таблицы, переключает кнопку и сохраняет выбранный %s',
    async (size, type): Promise<void> => {
      const wrapper = mountEditorTable(size, type);
      const buttons = wrapper.findAll('.workload-workday-editor__trigger');
      expect(buttons).toHaveLength(4);
      expect(wrapper.findAllComponents(WorkloadWorkdayEditor)).toHaveLength(1);
      expect(
        document.querySelector('.workload-workday-editor__form')
      ).toBeNull();
      expect(createPopper).not.toHaveBeenCalled();

      await buttons[0].trigger('click');
      await flushPromises();
      const sharedForm = form();
      expect(sharedForm.querySelector('input').value).toBe('0');
      expect(sharedForm.textContent).toContain('07.11.2026');
      expect(buttons[0].attributes('aria-expanded')).toBe('true');
      expect(createPopper).toHaveBeenLastCalledWith(
        buttons[0].element,
        sharedForm,
        expect.objectContaining({ strategy: 'fixed' })
      );

      // Несохранённый ввод не переносится в другой ресурс или дату.
      const hoursInput = sharedForm.querySelector('input');
      hoursInput.value = '9';
      hoursInput.dispatchEvent(new Event('input', { bubbles: true }));
      await buttons[3].trigger('click');
      await flushPromises();
      expect(form()).toBe(sharedForm);
      expect(
        document.querySelectorAll('.workload-workday-editor__form')
      ).toHaveLength(1);
      expect(form().textContent).toContain('08.11.2026');
      expect(
        form().querySelector<HTMLInputElement>(
          '[data-testid="Workday-Hours-Input"]'
        ).value
      ).toBe('2');
      expect(
        form().querySelector<HTMLInputElement>(
          '[data-testid="Workday-Minutes-Input"]'
        ).value
      ).toBe('5');
      expect(buttons[0].attributes('aria-expanded')).toBe('false');
      expect(buttons[0].attributes('title')).toBe('Установка рабочих часов');
      expect(buttons[3].attributes('aria-expanded')).toBe('true');
      expect(buttons[3].attributes('title')).toBe('');
      expect(createPopper).toHaveBeenLastCalledWith(
        buttons[3].element,
        sharedForm,
        expect.objectContaining({ strategy: 'fixed' })
      );

      await submitDuration('3', '15');
      expect(saveWorkday).toHaveBeenCalledTimes(1);
      expect(saveWorkday).toHaveBeenCalledWith({
        entityType: type,
        resourceId: 8,
        workDate: '2026-11-08',
        minutes: 195
      });
      expect(wrapper.emitted('workday-updated')).toHaveLength(1);
      expect(
        document.querySelector('.workload-workday-editor__form')
      ).toBeNull();
      expect(buttons[3].attributes('aria-expanded')).toBe('false');
    }
  );

  it.each(['large', 'mini'] as const)(
    'не подменяет ресурс незавершённого сохранения в %s таблице',
    async (size): Promise<void> => {
      let resolveSave: () => void;
      saveWorkday.mockImplementationOnce(
        () =>
          new Promise<void>(resolve => {
            resolveSave = resolve;
          })
      );
      const wrapper = mountEditorTable(size);
      const buttons = wrapper.findAll('.workload-workday-editor__trigger');

      await buttons[0].trigger('click');
      await flushPromises();
      await submitDuration('7', '40');
      await buttons[3].trigger('click');
      await flushPromises();
      expect(saveWorkday).toHaveBeenCalledTimes(1);
      expect(saveWorkday).toHaveBeenCalledWith({
        entityType: StockOrderType.ass,
        resourceId: 7,
        workDate: '2026-11-07',
        minutes: 460
      });
      expect(
        document.querySelector('.workload-workday-editor__form')
      ).toBeNull();
      expect(wrapper.emitted('workday-updated')).toBeUndefined();

      // Закрытие не отменяет запрос, а после его завершения доступна другая дата.
      resolveSave();
      await flushPromises();
      expect(wrapper.emitted('workday-updated')).toHaveLength(1);
      await buttons[3].trigger('click');
      await flushPromises();
      expect(form().textContent).toContain('08.11.2026');
      expect(form().querySelector('input').value).toBe('2');
      expect(buttons[3].attributes('aria-expanded')).toBe('true');
    }
  );

  it.each([0, 480, 460, 449, 960])(
    'читает норму %i минут, включая выходной',
    async minutes => {
      await openEditor(minutes);
      expect(
        form().querySelector<HTMLInputElement>(
          'input[data-testid="Workday-Hours-Input"]'
        ).value
      ).toBe(String(Math.floor(minutes / 60)));
      expect(
        form().querySelector<HTMLInputElement>(
          'input[data-testid="Workday-Minutes-Input"]'
        ).value
      ).toBe(String(minutes % 60));
      expect(form().textContent).toContain('07.11.2026');
      expect(saveWorkday).not.toHaveBeenCalled();
    }
  );

  it.each([
    [StockOrderType.ass, '0', '0', 0],
    [StockOrderType.ass, '7', '40', 460],
    [StockOrderType.ass, '0', '1', 1],
    [StockOrderType.metall, '6', '30', 390],
    [StockOrderType.metall, '15', '59', 959],
    [StockOrderType.metall, '16', '0', 960]
  ])(
    'сохраняет %s на выбранную дату, %s ч %s мин',
    async (entityType, hours, minutes, expectedMinutes) => {
      const wrapper = await openEditor(480, entityType);
      await submitDuration(hours, minutes);

      expect(saveWorkday).toHaveBeenCalledTimes(1);
      expect(saveWorkday).toHaveBeenCalledWith({
        entityType,
        resourceId: 7,
        workDate: '2026-11-07',
        minutes: expectedMinutes
      });
      expect(wrapper.emitted('saved')).toHaveLength(1);
    }
  );

  it.each([
    ['', '0'],
    ['7', ''],
    ['7', '1.5'],
    ['6.5', '0']
  ])(
    'не отправляет недопустимое значение %s ч %s мин',
    async (hours, minutes) => {
      const wrapper = await openEditor();
      await submitDuration(hours, minutes);
      expect(saveWorkday).not.toHaveBeenCalled();
      expect(wrapper.emitted('saved')).toBeUndefined();
    }
  );

  it.each([
    ['17', '0', 960],
    ['16', '1', 960],
    ['16', '3', 960],
    ['16', '59', 960],
    ['7', '60', 479]
  ])(
    'использует границы штатного YInputNumber: %s ч %s мин',
    async (hours, minutes, expectedMinutes) => {
      await openEditor();
      await submitDuration(hours, minutes);
      expect(saveWorkday).toHaveBeenCalledWith(
        expect.objectContaining({ minutes: expectedMinutes })
      );
    }
  );

  it.each([StockOrderType.ass, StockOrderType.metall])(
    'сразу сбрасывает минуты до нуля при 16 часах для %s',
    async (entityType): Promise<void> => {
      await openEditor(960, entityType);
      const input = form().querySelector<HTMLInputElement>(
        '[data-testid="Workday-Minutes-Input"]'
      );

      // Повторный ввод не должен оставлять лишние минуты даже при прежней норме 16:00.
      for (const value of ['3', '59', '111111']) {
        input.value = value;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        await flushPromises();
        expect(input.value).toBe('0');
        expect(saveWorkday).not.toHaveBeenCalled();
      }

      expect(
        form().querySelector<HTMLButtonElement>(
          '[data-testid="Workday-Minutes-UpButton"]'
        ).disabled
      ).toBe(true);
      await submitDuration('16', '3');
      expect(saveWorkday).toHaveBeenCalledWith(
        expect.objectContaining({ entityType, minutes: 960 })
      );
    }
  );

  it.each(['input', 'step'])(
    'сбрасывает минуты при переходе с 15:59 на 16:00 через %s и возвращает диапазон после уменьшения часов',
    async (method): Promise<void> => {
      await openEditor(959);
      const hoursInput = form().querySelector<HTMLInputElement>(
        '[data-testid="Workday-Hours-Input"]'
      );
      const minutesInput = form().querySelector<HTMLInputElement>(
        '[data-testid="Workday-Minutes-Input"]'
      );

      if (method === 'input') {
        hoursInput.value = '16';
        hoursInput.dispatchEvent(new Event('input', { bubbles: true }));
      } else {
        form()
          .querySelector<HTMLButtonElement>(
            '[data-testid="Workday-Hours-UpButton"]'
          )
          .dispatchEvent(
            new MouseEvent('mousedown', { bubbles: true, cancelable: true })
          );
      }
      await flushPromises();
      expect(hoursInput.value).toBe('16');
      expect(minutesInput.value).toBe('0');

      // Уменьшение часов вновь разрешает минутную точность без восстановления старого значения.
      hoursInput.value = '15';
      hoursInput.dispatchEvent(new Event('input', { bubbles: true }));
      await flushPromises();
      minutesInput.value = '59';
      minutesInput.dispatchEvent(new Event('input', { bubbles: true }));
      await flushPromises();
      expect(minutesInput.value).toBe('59');
      expect(saveWorkday).not.toHaveBeenCalled();
      await submitDuration('15', '59');
      expect(saveWorkday).toHaveBeenCalledWith(
        expect.objectContaining({ minutes: 959 })
      );
    }
  );

  it.each([
    ['Hours', 960, '16'],
    ['Minutes', 479, '59']
  ])(
    'сразу исправляет лишние цифры в %s, даже когда поле уже на максимуме',
    async (field, initialMinutes, maximum) => {
      await openEditor(initialMinutes);
      const input = form().querySelector<HTMLInputElement>(
        `[data-testid="Workday-${field}-Input"]`
      );

      // Проверяем повторный ввод и вставку без потери фокуса и без сохранения.
      input.focus();
      for (const [value, inputType] of [
        [`${maximum}1`, 'insertText'],
        ['111111', 'insertFromPaste'],
        ['9999999999999', 'insertFromPaste']
      ]) {
        input.value = value;
        input.dispatchEvent(
          new InputEvent('input', {
            bubbles: true,
            inputType,
            data: value
          })
        );
        await flushPromises();
        expect(input.value).toBe(maximum);
        expect(document.activeElement).toBe(input);
        expect(saveWorkday).not.toHaveBeenCalled();
      }

      form().dispatchEvent(
        new Event('submit', { bubbles: true, cancelable: true })
      );
      await flushPromises();
      expect(saveWorkday).toHaveBeenCalledWith(
        expect.objectContaining({ minutes: initialMinutes })
      );
    }
  );

  it('стрелки меняют минуты, не отправляя форму, и останавливаются на границах', async () => {
    await openEditor(0);
    const down = form().querySelector<HTMLButtonElement>(
      '[data-testid="Workday-Minutes-DownButton"]'
    );
    const up = form().querySelector<HTMLButtonElement>(
      '[data-testid="Workday-Minutes-UpButton"]'
    );
    expect(down.disabled).toBe(true);
    up.dispatchEvent(
      new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    );
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });
    up.dispatchEvent(click);
    await flushPromises();
    expect(click.defaultPrevented).toBe(true);
    expect(
      form().querySelector<HTMLInputElement>(
        '[data-testid="Workday-Minutes-Input"]'
      ).value
    ).toBe('1');
    expect(saveWorkday).not.toHaveBeenCalled();
    await submitDuration('16', '0');
    expect(saveWorkday).toHaveBeenCalledWith(
      expect.objectContaining({ minutes: 960 })
    );
  });

  it('сохраняет форму при ошибке и позволяет повторить запрос', async () => {
    saveWorkday.mockRejectedValueOnce(new Error('Network error'));
    const wrapper = await openEditor();
    await submitDuration('7', '40');
    expect(form().querySelector('[role="alert"]').textContent).toContain(
      'Не удалось сохранить'
    );
    expect(wrapper.emitted('saved')).toBeUndefined();
    expect(
      form().querySelector<HTMLInputElement>(
        'input[data-testid="Workday-Hours-Input"]'
      ).value
    ).toBe('7');
    expect(
      form().querySelector<HTMLInputElement>(
        'input[data-testid="Workday-Minutes-Input"]'
      ).value
    ).toBe('40');

    await submitDuration('7', '40');
    expect(wrapper.emitted('saved')).toHaveLength(1);
  });

  it('не запускает повторный запрос во время сохранения', async () => {
    let resolveSave: () => void;
    saveWorkday.mockImplementationOnce(
      () =>
        new Promise<void>(resolve => {
          resolveSave = resolve;
        })
    );
    const wrapper = await openEditor();
    await submitDuration('12');
    await submitDuration('12');
    expect(saveWorkday).toHaveBeenCalledTimes(1);
    expect(form().getAttribute('aria-busy')).toBe('true');
    resolveSave();
    await flushPromises();
    expect(wrapper.emitted('saved')).toHaveLength(1);
  });

  it('скрывает изменение нормы без права production.tasks:update', async () => {
    canEdit.mockReturnValue(false);
    const wrapper = mount(WorkloadWorkdayEditorHarness, {
      attachTo: document.body,
      props: {
        resourceId: 7,
        entityType: StockOrderType.ass,
        workDate: '2026-11-07',
        workdayMinutes: 480
      }
    });
    wrappers.push(wrapper);
    expect(
      document.querySelector('.workload-workday-editor__trigger')
    ).toBeNull();
    expect(saveWorkday).not.toHaveBeenCalled();
  });

  it('закрывается по Escape без сохранения', async () => {
    const wrapper = await openEditor();
    form().dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
    );
    await flushPromises();
    expect(wrapper.get('button').attributes('aria-expanded')).toBe('false');
    expect(saveWorkday).not.toHaveBeenCalled();
  });

  it.each([false, true])(
    'закрывается по внешнему клику без сохранения, stopPropagation=%s',
    async stopPropagation => {
      const wrapper = await openEditor();
      const input = form().querySelector<HTMLInputElement>(
        '[data-testid="Workday-Hours-Input"]'
      );
      input.click();
      await flushPromises();
      expect(wrapper.get('button').attributes('aria-expanded')).toBe('true');

      const outside = document.createElement('button');
      if (stopPropagation) {
        outside.addEventListener('click', event => event.stopPropagation());
      }
      document.body.append(outside);
      outside.click();
      await flushPromises();

      expect(wrapper.get('button').attributes('aria-expanded')).toBe('false');
      expect(saveWorkday).not.toHaveBeenCalled();
    }
  );

  it('закрывается снаружи во время сохранения, не отменяя запрос и обновление таблицы', async () => {
    let resolveSave: () => void;
    saveWorkday.mockImplementationOnce(
      () =>
        new Promise<void>(resolve => {
          resolveSave = resolve;
        })
    );
    const wrapper = await openEditor();
    await submitDuration('7', '40');
    const outside = document.createElement('button');
    document.body.append(outside);
    outside.click();
    await flushPromises();
    expect(wrapper.get('button').attributes('aria-expanded')).toBe('false');
    expect(wrapper.emitted('saved')).toBeUndefined();
    resolveSave();
    await flushPromises();
    expect(saveWorkday).toHaveBeenCalledTimes(1);
    expect(wrapper.emitted('saved')).toHaveLength(1);
  });

  it.each(['large', 'mini'])(
    'обновляет %s таблицу после сохранения и не открывает задания по иконке',
    async size => {
      const router = createRouter({
        history: createMemoryHistory(),
        routes: [{ path: '/', component: { render: (): null => null } }]
      });
      const items = [
        {
          executer: { id: 7, label: 'Исполнитель' },
          operations: [],
          isDebt: false,
          days: [
            {
              workDate: '2026-11-07',
              normHours: 0,
              deltaTime: 0,
              datesToCheck: [],
              workdayMinutes: 0
            }
          ]
        }
      ];
      const wrapper =
        size === 'large'
          ? mount(WorkloadTable, {
              attachTo: document.body,
              props: { items, type: StockOrderType.ass, isLoading: false },
              global: { plugins: [router], directives: { permissionDisabled } }
            })
          : mount(WorkloadExecuterTable, {
              attachTo: document.body,
              props: {
                executers: items,
                type: StockOrderType.ass,
                showStartWorkload: true
              },
              global: { plugins: [router], directives: { permissionDisabled } }
            });
      wrappers.push(wrapper);
      const opened = vi.spyOn(window, 'open').mockImplementation(() => null);

      try {
        await wrapper.get('.workload-workday-editor__trigger').trigger('click');
        await flushPromises();
        expect(form().querySelector('input').value).toBe('0');
        await submitDuration('7', '40');
        expect(wrapper.emitted('workday-updated')).toHaveLength(1);
        expect(opened).not.toHaveBeenCalled();
      } finally {
        opened.mockRestore();
      }
    }
  );

  it.each(['large', 'mini', 'mini-without-start-workload'])(
    'показывает кнопку в %s таблице рядом с часами, включая нулевые',
    (size): void => {
      const router = createRouter({
        history: createMemoryHistory(),
        routes: [{ path: '/', component: { render: (): null => null } }]
      });
      const emptyDay = {
        normHours: 0,
        deltaTime: 0,
        startWorkloadMinutes: 0,
        workdayMinutes: 480,
        datesToCheck: []
      };
      const items = [
        {
          executer: { id: 7, label: 'Исполнитель' },
          operations: [],
          isDebt: false,
          days: [
            { ...emptyDay, workDate: '2026-11-06' },
            { ...emptyDay, workDate: '2026-11-07', workdayMinutes: 0 },
            { ...emptyDay, workDate: '2026-11-08', normHours: 60 },
            { ...emptyDay, workDate: '2026-11-09', deltaTime: -60 },
            { ...emptyDay, workDate: '2026-11-10', startWorkloadMinutes: 120 }
          ]
        },
        {
          executer: { id: 8, label: 'Другой исполнитель' },
          operations: [],
          isDebt: false,
          days: [{ ...emptyDay, workDate: '2026-11-05' }]
        }
      ];
      const global = { plugins: [router], directives: { permissionDisabled } };
      const wrapper =
        size === 'large'
          ? mount(WorkloadTable, {
              props: { items, type: StockOrderType.ass, isLoading: false },
              global
            })
          : mount(WorkloadExecuterTable, {
              props: {
                executers: items,
                type: StockOrderType.ass,
                showStartWorkload: size === 'mini'
              },
              global
            });
      wrappers.push(wrapper);

      // Даже при нулевой загрузке кнопка доступна рядом с бейджем.
      const cells = wrapper.findAll(
        'td[data-testid*="-TableRowExecuter-7-Date"]'
      );
      const showHoursBadge = size !== 'mini-without-start-workload';
      expect(
        cells.map(cell => cell.find('[class$="table__timing"]').exists())
      ).toEqual([false, false, false, true, true, false]);

      expect(
        cells.map(cell =>
          cell.find('.workload-workday-editor__trigger').exists()
        )
      ).toEqual([
        showHoursBadge,
        showHoursBadge,
        showHoursBadge,
        true,
        true,
        showHoursBadge
      ]);

      if (size === 'mini-without-start-workload') {
        expect(cells[1].text()).toBe('');
        expect(
          cells[1]
            .get('.workload-day-cell__missing-chain')
            .attributes('aria-label')
        ).toBe('Ёлочка отсутствует');
        expect(
          cells[1].find('.workload-executer-table__day-details').exists()
        ).toBe(false);
      } else {
        expect(cells[1].findComponent(WorkloadHoursBadge).text()).toBe(
          '00:00/08:00'
        );
        expect(cells[2].findComponent(WorkloadHoursBadge).text()).toBe(
          '00:00/00:00'
        );
      }
    }
  );

  it('сохраняет рабочие дни без операций и не суммирует норму с загрузкой', async () => {
    // Фиксируем дату только для расчёта периода, не затрагивая клики редактора.
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 10, 1, 12));
    const workdays = [
      { workDate: '2026-11-07', minutes: 240 },
      { workDate: '2026-11-08', minutes: 0 }
    ];
    const data = [
      {
        responsibleInfo: { id: 7, login: 'Исполнитель' },
        workdays,
        operationWorkload: [],
        deltaByDate: []
      }
    ];
    const days = mergeWorkloadWorkdays([], workdays);
    expect(days.map(day => [day.workDate, day.workdayMinutes])).toEqual([
      ['2026-11-07', 240],
      ['2026-11-08', 0]
    ]);
    expect(getWorkloadExecuters(data)[0].days).toEqual(days);
    fetchWorkload.mockResolvedValue(data);
    const table = useWorkloadTable();
    await table.fetchWorkload(StockOrderType.ass, undefined, undefined, {
      start: new Date(2026, 10, 7),
      end: new Date(2026, 10, 8)
    });
    expect(table.state.isFetchError).toBe(false);
    expect(table.state.dates).toEqual(['2026-11-07', '2026-11-08']);
    expect(table.state.items[0].days).toEqual(days);
    expect(
      mergeWorkloadWorkdays(
        [{ ...days[0], normHours: 100, startWorkloadMinutes: 150 }],
        workdays
      )[0]
    ).toMatchObject({
      workdayMinutes: 240,
      normHours: 100,
      startWorkloadMinutes: 150
    });
  });

  it.each([StockOrderType.ass, StockOrderType.metall])(
    'передаёт просрочку только своей даты в большую и мини-таблицу, ресурс %s',
    async (type): Promise<void> => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date(2026, 10, 1, 12));
      const data = [
        {
          responsibleInfo: { id: 7, login: 'Исполнитель' },
          workdays: [
            {
              workDate: '2026-11-03',
              minutes: 480,
              hasReadinessDelay: false,
              chains: [
                { start: '08:00', end: '10:00' },
                { start: '11:00', end: '12:00' }
              ]
            },
            { workDate: '2026-11-04', minutes: 480, hasReadinessDelay: true }
          ],
          operationWorkload: [
            {
              operationName: 'Сборка',
              typeOperationId: 1,
              positionsByDate: [
                {
                  workDate: '2026-11-03',
                  positions: { normHours: 60, deltaTime: 0, datesToCheck: [] }
                }
              ]
            }
          ],
          deltaByDate: []
        }
      ];
      fetchWorkload.mockResolvedValue(data);
      const table = useWorkloadTable();
      await table.fetchWorkload(type, undefined, undefined, {
        start: new Date(2026, 10, 3),
        end: new Date(2026, 10, 4)
      });
      expect(table.state.isFetchError).toBe(false);
      expect(table.state.dates).toEqual(['2026-11-03', '2026-11-04']);
      const mini = getWorkloadExecuters(data);

      for (const item of [table.state.items[0], mini[0]]) {
        expect(
          item.days.map(day => [day.workDate, day.hasReadinessDelay])
        ).toEqual([
          ['2026-11-03', false],
          ['2026-11-04', true]
        ]);
      }
      const router = createRouter({
        history: createMemoryHistory(),
        routes: [{ path: '/', component: { render: (): null => null } }]
      });
      const global = { plugins: [router], directives: { permissionDisabled } };
      const largeWrapper = mount(WorkloadTable, {
        props: { items: table.state.items, type, isLoading: false },
        global
      });
      const miniWrapper = mount(WorkloadExecuterTable, {
        props: { executers: mini, type, showStartWorkload: true },
        global
      });
      for (const wrapper of [largeWrapper, miniWrapper]) {
        const cells = wrapper.findAll('.workload-day-cell');
        expect(
          cells[0].find('.workload-day-cell__missing-chain').exists()
        ).toBe(false);
        const marker = cells[1].get('.workload-day-cell__missing-chain');
        expect(marker.attributes('aria-label')).toBe('Ёлочка отсутствует');
        expect(marker.findAll('svg')).toHaveLength(1);
        expect(marker.text()).toBe('');
        expect(wrapper.text()).not.toContain('08:00-10:00');
        expect(wrapper.text()).not.toContain('11:00-12:00');
      }

      // Перечитанный рабочий день заменяет всю цепочку, в том числе на пустую.
      const changed = data.map(item => ({
        ...item,
        workdays: item.workdays.map(day => ({ ...day, chains: [] }))
      }));
      fetchWorkload.mockResolvedValue(changed);
      await table.fetchWorkload(type, undefined, undefined, {
        start: new Date(2026, 10, 3),
        end: new Date(2026, 10, 4)
      });
      await largeWrapper.setProps({ items: table.state.items });
      await miniWrapper.setProps({ executers: getWorkloadExecuters(changed) });
      for (const wrapper of [largeWrapper, miniWrapper]) {
        expect(
          wrapper.findAll('.workload-day-cell__missing-chain svg')
        ).toHaveLength(2);
      }
      wrappers.push(largeWrapper, miniWrapper);

      const largeTiming = largeWrapper.get('.workload-table__timing');
      expect(largeTiming.classes()).not.toContain('tooltip-yui-kit');
      expect(largeTiming.attributes('title')).toBe(
        `Время / дельта, чч:мм. Открыть задания на 03.11.2026`
      );
      const miniTiming = miniWrapper.get('.workload-executer-table__timing');
      expect(miniTiming.classes()).toContain('tooltip-yui-kit');
      expect(miniTiming.attributes('title')).toBe('');

      for (const wrapper of [largeWrapper, miniWrapper]) {
        const timing = wrapper.find('[class$="table__timing"]');
        expect(timing.element.closest('td').getAttribute('title')).toBeNull();
        expect(wrapper.findAll('.workload-hours-badge_overdue')).toHaveLength(
          1
        );
        expect(
          wrapper
            .findAllComponents(WorkloadHoursBadge)
            .map(badge => badge.props('hasReadinessDelay'))
        ).toEqual([false, true]);
      }
    }
  );

  it.each([0, 480, 600])(
    'красная готовность имеет приоритет над цветом загрузки %s минут',
    (minutes): void => {
      const wrapper = mount(WorkloadHoursBadge, {
        props: { minutes, hasReadinessDelay: true }
      });
      wrappers.push(wrapper);
      expect(wrapper.classes()).toContain('workload-hours-badge_overdue');
    }
  );

  it.each([
    [120, undefined, '02:00/08:00'],
    [342, 460, '05:42/07:40'],
    [0, 0, '00:00/00:00'],
    [5306, 960, '88:26/16:00']
  ])(
    'показывает загрузку %i и норму %s без потери минут',
    (minutes, workdayMinutes, label): void => {
      const wrapper = mount(WorkloadHoursBadge, {
        props: { minutes, workdayMinutes }
      });
      wrappers.push(wrapper);
      expect(wrapper.text()).toBe(label);
    }
  );

  it('обе таблицы показывают дни недели, выходные и фактическую норму после обновления', async (): Promise<void> => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/', component: { render: (): null => null } }]
    });
    const global = { plugins: [router], directives: { permissionDisabled } };
    const days = ['2026-11-06', '2026-11-07', '2026-11-08', '2026-11-09'].map(
      (workDate, index) => ({
        workDate,
        startWorkloadMinutes: 120,
        workdayMinutes: index === 1 ? 0 : 480,
        normHours: 0,
        deltaTime: 0,
        datesToCheck: []
      })
    );
    const resource = {
      executer: { id: 7, label: 'Станок' },
      operations: [],
      isDebt: false,
      days
    };
    const large = mount(WorkloadTable, {
      props: {
        items: [resource],
        type: StockOrderType.metall,
        isLoading: false
      },
      global
    });
    const mini = mount(WorkloadExecuterTable, {
      props: {
        executers: [resource],
        type: StockOrderType.metall,
        showStartWorkload: true
      },
      global
    });
    wrappers.push(large, mini);

    for (const wrapper of [large, mini]) {
      const headings = wrapper.findAll('th[class*="__th_date"]');
      expect(headings.map(heading => heading.text().slice(0, 2))).toEqual([
        'ПТ',
        'СБ',
        'ВС',
        'ПН'
      ]);
      expect(
        headings.filter(heading =>
          heading.classes().some(name => name.endsWith('__th_weekend'))
        )
      ).toHaveLength(2);
      expect(
        wrapper.findAllComponents(WorkloadHoursBadge).map(badge => badge.text())
      ).toEqual(['02:00/08:00', '02:00/00:00', '02:00/08:00', '02:00/08:00']);
    }

    // После сохранения обе таблицы получают новую норму через прежние props.
    const updated = {
      ...resource,
      days: days.map(day => ({ ...day, workdayMinutes: 460 }))
    };
    await large.setProps({ items: [updated] });
    await mini.setProps({ executers: [updated] });

    for (const wrapper of [large, mini]) {
      expect(wrapper.findComponent(WorkloadHoursBadge).text()).toBe(
        '02:00/07:40'
      );
    }
  });

  it('объединяет повторные ресурсы и новые даты без потери загрузки и дневной нормы', (): void => {
    /** Создаёт ответ отдельной операции, а не копию алгоритма агрегации. */
    const response = (
      id: number,
      workDate: string,
      minutes: number
    ): IWorkloadByEntityResponse => ({
      responsibleInfo: { id, login: `Исполнитель ${id}` },
      workdays: [{ workDate, minutes: 240 }],
      deltaByDate: [{ workDate, delta: -5 }],
      operationWorkload: [
        {
          typeOperationId: 1,
          operationName: 'Сборка',
          debt: true,
          positionsByDate: [
            {
              workDate,
              positions: {
                startWorkloadMinutes: minutes,
                normHours: minutes / 60,
                deltaTime: 99,
                datesToCheck: []
              }
            }
          ]
        }
      ]
    });

    const result = getWorkloadExecuters([
      response(7, '2026-11-02', 60),
      response(8, '2026-11-02', 120),
      response(7, '2026-11-02', 30),
      response(7, '2026-11-03', 15)
    ]);

    expect(result.map(item => item.executer.id)).toEqual([7, 8]);
    expect(result[0].isDebt).toBe(true);
    expect(result[0].days).toMatchObject([
      {
        workDate: '2026-11-02',
        startWorkloadMinutes: 90,
        normHours: 1.5,
        workdayMinutes: 240,
        deltaTime: -5
      },
      {
        workDate: '2026-11-03',
        startWorkloadMinutes: 15,
        normHours: 0.25,
        workdayMinutes: 240,
        deltaTime: -5
      }
    ]);
    expect(result[1].days[0].startWorkloadMinutes).toBe(120);
  });
});
