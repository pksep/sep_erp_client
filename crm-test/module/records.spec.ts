import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { defineComponent, h, type VNode, type PropType } from 'vue';
import { createRouter, createMemoryHistory } from 'vue-router';
import { BaseFilter, FilterTag, Input, Search, SelectList } from '@pksep/yui';
import {
  KanbanCard,
  KanbanColumn,
  KanbanColumnSettings
} from '@pksep/erp-widgets';
import {
  CRM_STAGES,
  type CrmAccess,
  type CrmPage,
  type CrmRecord,
  type CrmReference
} from '@pksep/crm-contracts';
import { crmApi, CrmApiError } from '@/views/CRM/api/crm-api';
import CrmRecords from '@/views/CRM/components/CrmRecords.vue';
import CrmDashboard from '@/views/CRM/components/CrmDashboard.vue';
import CrmRecordEditor from '@/views/CRM/components/CrmRecordEditor.vue';
import CrmRecordForm from '@/views/CRM/components/CrmRecordForm.vue';
import CrmAmountFilter from '@/views/CRM/components/CrmAmountFilter.vue';
import TaskBoardViewSwitch from '@/views/TaskBoard/TaskBoardViewSwitch.vue';
import { CRM_WORKSPACE_HOST } from '@/views/CRM/interface/crm-workspace';
import { showMessage } from '@/utils/helpers/show-message';

vi.mock('@/utils/helpers/show-message', () => ({ showMessage: vi.fn() }));

const HostContactLink = defineComponent({
  props: {
    contact: { type: Object as PropType<CrmReference>, required: true }
  },
  emits: ['updated'],
  setup(props): () => VNode {
    return () =>
      h(
        'button',
        {
          onClick: (event: MouseEvent): void => event.stopPropagation()
        },
        props.contact.label
      );
  }
});

// ERP mounts TaskCard itself; this fixture only checks its data and slot boundary.
const HostTaskCard = defineComponent({
  props: [
    'title',
    'number',
    'users',
    'assigneeIds',
    'assigneesReadOnly',
    'tagsReadOnly',
    'hideBottom'
  ],
  emits: ['update:tags'],
  setup(props, { slots }): () => VNode {
    return () =>
      h(
        KanbanCard,
        {},
        {
          default: (): (VNode | VNode[] | undefined)[] => [
            h('div', props.title),
            h(
              'button',
              {
                'data-testid': 'HostTaskCard-Stage',
                disabled: props.tagsReadOnly
              },
              'Стадия'
            ),
            slots.details?.(),
            slots['bottom-left']?.(),
            slots['bottom-right']?.()
          ]
        }
      );
  }
});

/** Проверяет настоящие фильтры и сетевые операции с изолированными контактами и комментариями. */
function records(
  kind: 'deal' | 'lead' = 'deal',
  attached = false
): ReturnType<typeof mount> {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/crm/deals', component: CrmRecords }]
  });
  void router.push('/crm/deals');

  return mount(CrmRecords, {
    attachTo: attached ? document.body : undefined,
    props: { kind },
    global: {
      plugins: [router],
      stubs: {
        CrmContactLink: HostContactLink,
        TaskCard: HostTaskCard,
        CrmComments: true
      },
      provide: {
        [CRM_WORKSPACE_HOST as symbol]: {
          currentUserId: (): number => 17,
          selectContact: async (): Promise<null> => null,
          selectCompany: async (): Promise<null> => null,
          selectProduct: async (): Promise<null> => null
        }
      }
    }
  });
}

vi.mock('@/views/CRM/api/crm-api', async importOriginal => {
  const actual =
    await importOriginal<typeof import('@/views/CRM/api/crm-api')>();

  return {
    ...actual,
    crmApi: {
      ...actual.crmApi,
      options: vi.fn(),
      dashboard: vi.fn(),
      list: vi.fn(),
      get: vi.fn(),
      create: vi.fn(),
      setColumnColor: vi.fn(),
      stage: vi.fn()
    }
  };
});

const access: CrmAccess = {
  view: true,
  create: true,
  update: true,
  attach: true,
  detach: true,
  scope: 'all'
};

/** Supplies a server response with a visible contact and an exact financial amount. */
function record(id = 1, title = 'Сделка Север'): CrmRecord {
  return {
    id,
    kind: 'deal',
    version: 1,
    data: {
      potentialname: title,
      sales_stage: 'Prospecting',
      amount: '100.25'
    },
    contact: { id: 100, label: 'Иван Петров' },
    createdAt: '2026-10-06T00:00:00.000Z',
    updatedAt: '2026-10-06T00:00:00.000Z'
  };
}

/** Stage totals include all matched records, beyond the loaded page. */
function page(rows = [record()], count = rows.length): CrmPage {
  return {
    rows,
    count,
    totals: CRM_STAGES.map(stage => ({
      stage: stage.value,
      count: stage.value === 'Prospecting' ? count : 0,
      amount: stage.value === 'Prospecting' ? '9007199254740993.25' : '0'
    }))
  };
}

/** Finds buttons by user-visible text with real YUI components mounted. */
function button(
  wrapper: ReturnType<typeof mount>,
  label: string
): ReturnType<typeof wrapper.get> {
  const match = wrapper.findAll('button').find(item => item.text() === label);
  if (!match) throw new Error(`Missing button ${label}`);

  return match;
}

beforeEach((): void => {
  vi.resetAllMocks();
  vi.useFakeTimers();
  vi.stubGlobal('requestAnimationFrame', (): number => 1);
  vi.stubGlobal('cancelAnimationFrame', (): void => {});
  vi.mocked(crmApi.options).mockResolvedValue({
    access,
    users: [{ id: 17, label: 'Анна' }],
    columns: []
  });
  vi.mocked(crmApi.list).mockResolvedValue(page());
});

/** Sends a primary mouse pointer in jsdom without replacing the shared interaction. */
function pointer(target: EventTarget, type: string, x: number): void {
  const event = new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    button: 0,
    buttons: type === 'pointerup' ? 0 : 1,
    clientX: x,
    clientY: 10
  });
  Object.defineProperties(event, {
    pointerId: { value: 1 },
    pointerType: { value: 'mouse' },
    isPrimary: { value: true }
  });

  target.dispatchEvent(event);
}

afterEach((): void => {
  vi.useRealTimers();
});

describe('CRM table and fixed kanban behavior', () => {
  it('does not show a load error, retry button or a false empty result on the dashboard', async (): Promise<void> => {
    vi.mocked(crmApi.dashboard).mockRejectedValue(
      new CrmApiError('CRM вернула некорректные данные', 502)
    );
    const wrapper = mount(CrmDashboard);
    await flushPromises();

    expect(crmApi.dashboard).toHaveBeenCalledTimes(1);
    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
    expect(wrapper.text()).not.toContain('Повторить');
    expect(wrapper.text()).not.toContain('CRM вернула некорректные данные');
    expect(wrapper.text()).not.toContain('Нет данных за выбранный период');
    wrapper.unmount();
  });

  it('uses the project color menu and keeps the full total below the stage header', async (): Promise<void> => {
    const color = 'var(--calendar-pink-stroke)';
    vi.mocked(crmApi.setColumnColor).mockResolvedValue({
      stage: 'Prospecting',
      color
    });
    const wrapper = records();
    await flushPromises();
    await wrapper
      .get('[data-testid="TaskBoardViewSwitch-Cards"]')
      .trigger('click');
    const column = wrapper.get('[data-crm-stage="Prospecting"]');
    expect(column.element.children[0].getAttribute('data-testid')).toBe(
      'CrmHeader-Prospecting'
    );
    expect(column.element.children[1].getAttribute('data-testid')).toBe(
      'CrmTotal-Prospecting'
    );
    const total = column.get('[data-testid="CrmTotal-Prospecting"]').text();

    await column
      .get('button[aria-label="Цвет колонки Переговоры"]')
      .trigger('click');
    expect(wrapper.findComponent(KanbanColumnSettings).exists()).toBe(true);
    expect(
      wrapper.getComponent(KanbanColumnSettings).findAll('button')
    ).toHaveLength(16);
    expect(wrapper.getComponent(KanbanColumnSettings).text()).not.toContain(
      'Статус колонки'
    );
    expect(wrapper.getComponent(KanbanColumnSettings).text()).not.toContain(
      'Удалить'
    );
    await wrapper.get('button[aria-label="Розовый"]').trigger('click');
    await flushPromises();
    expect(crmApi.setColumnColor).toHaveBeenCalledTimes(1);
    expect(crmApi.setColumnColor).toHaveBeenCalledWith('Prospecting', color);
    expect(
      column.get('[data-testid="CrmHeader-Prospecting"]').attributes('style')
    ).toContain('--calendar-pink-stroke');
    expect(column.get('[data-testid="CrmTotal-Prospecting"]').text()).toBe(
      total
    );
    expect(crmApi.stage).not.toHaveBeenCalled();
    expect(crmApi.list).toHaveBeenCalledTimes(1);

    vi.mocked(crmApi.setColumnColor).mockResolvedValue({
      stage: 'Prospecting',
      color: ''
    });
    await wrapper.get('button[aria-label="Розовый"]').trigger('click');
    await flushPromises();
    expect(crmApi.setColumnColor).toHaveBeenLastCalledWith('Prospecting', '');
    expect(
      column.get('[data-testid="CrmHeader-Prospecting"]').attributes('style') ||
        ''
    ).not.toContain('border-bottom');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await flushPromises();
    expect(wrapper.findComponent(KanbanColumnSettings).exists()).toBe(false);
    wrapper.unmount();
  });

  it('reads a saved shared color and keeps it when ERP refuses a new color', async (): Promise<void> => {
    const color = 'var(--text-brand, #548CF6)';
    vi.mocked(crmApi.options).mockResolvedValue({
      access,
      users: [],
      columns: [{ stage: 'Prospecting', color }]
    });
    vi.mocked(crmApi.setColumnColor).mockRejectedValue(
      new CrmApiError('Нет разрешения на действие в CRM', 403)
    );
    const wrapper = records();
    await flushPromises();
    await wrapper
      .get('[data-testid="TaskBoardViewSwitch-Cards"]')
      .trigger('click');
    await wrapper
      .get('button[aria-label="Цвет колонки Переговоры"]')
      .trigger('click');
    await wrapper.get('button[aria-label="Розовый"]').trigger('click');
    await flushPromises();
    expect(
      wrapper.get('[data-testid="CrmHeader-Prospecting"]').attributes('style')
    ).toContain('548CF6');
    expect(wrapper.get('[role="alert"]').text()).toBe(
      'Нет разрешения на действие в CRM'
    );
    expect(wrapper.findAllComponents(HostTaskCard)).toHaveLength(1);
    expect(crmApi.stage).not.toHaveBeenCalled();
    wrapper.unmount();
  });

  it('opens one amount range from the actual BaseFilter and preserves its input events', async (): Promise<void> => {
    const wrapper = mount(CrmAmountFilter, { props: { min: '', max: '' } });
    const trigger = wrapper.getComponent(BaseFilter);
    expect(trigger.props('title')).toBe('Сумма:');
    await trigger.get('.filter__header').trigger('click');
    expect(
      wrapper
        .findAllComponents(SelectList)
        .filter(list => list.props('isOpened'))
    ).toHaveLength(1);
    expect(wrapper.findAllComponents(Input)).toHaveLength(2);
    wrapper.findAllComponents(Input)[0].vm.$emit('update:modelValue', '10');
    expect(wrapper.emitted('update:min')).toEqual([['10']]);
    await wrapper.setProps({ min: '10' });
    expect(trigger.props('modelValue')).toBe('range');
    await trigger.get('.filter__header').trigger('click');
    expect(
      wrapper
        .findAllComponents(SelectList)
        .filter(list => list.props('isOpened'))
    ).toHaveLength(0);
    expect(wrapper.props('min')).toBe('10');
    wrapper.unmount();
  });

  it('keeps the ERP contact link in the table and three rows in the card', async (): Promise<void> => {
    const wrapper = records();
    await flushPromises();
    expect(wrapper.getComponent(HostContactLink).props('contact')).toEqual({
      id: 100,
      label: 'Иван Петров'
    });
    await wrapper.getComponent(HostContactLink).get('button').trigger('click');
    expect(crmApi.get).not.toHaveBeenCalled();

    const calls = vi.mocked(crmApi.list).mock.calls.length;
    wrapper.getComponent(HostContactLink).vm.$emit('updated');
    await flushPromises();
    expect(crmApi.list).toHaveBeenCalledTimes(calls + 1);

    await wrapper
      .get('[data-testid="TaskBoardViewSwitch-Cards"]')
      .trigger('click');
    expect(wrapper.findComponent(HostContactLink).exists()).toBe(false);
    expect(
      wrapper.getComponent(HostTaskCard).vm.$slots.details
    ).toBeUndefined();
    expect(crmApi.get).not.toHaveBeenCalled();
    wrapper.unmount();
  });

  it('persists a badge stage change once and keeps the filtered selection', async (): Promise<void> => {
    vi.mocked(crmApi.stage).mockResolvedValue(record());
    const wrapper = records();
    await flushPromises();
    wrapper.getComponent(Search).vm.$emit('update:modelValue', 'Петров');
    await vi.advanceTimersByTimeAsync(250);
    await flushPromises();
    const selector = wrapper.getComponent(FilterTag);
    selector.vm.$emit('change', ['Closed Won']);
    selector.vm.$emit('change', ['Closed Lost']);
    await flushPromises();

    expect(crmApi.stage).toHaveBeenCalledTimes(1);
    expect(crmApi.stage).toHaveBeenCalledWith(
      expect.objectContaining({ id: 1, version: 1 }),
      'Closed Won',
      expect.any(String)
    );
    expect(crmApi.list).toHaveBeenLastCalledWith(
      'deal',
      expect.objectContaining({ search: 'Петров', page: 0 })
    );
    wrapper.unmount();
  });
  it('uses skeletons while initial and append requests are pending', async (): Promise<void> => {
    let complete: ((value: CrmPage) => void) | undefined;
    vi.mocked(crmApi.list).mockImplementationOnce(
      () =>
        new Promise(resolve => {
          complete = resolve;
        })
    );
    const wrapper = records();
    await flushPromises();
    expect(
      wrapper.findAll('[data-testid="CrmRecords-SkeletonRow"]')
    ).toHaveLength(8);
    expect(wrapper.text()).not.toContain('Загрузка');
    complete?.(page([record()], 2));
    await flushPromises();
    expect(
      wrapper.findAll('[data-testid="CrmRecords-SkeletonRow"]')
    ).toHaveLength(0);
    vi.mocked(crmApi.list).mockImplementationOnce(
      () =>
        new Promise(resolve => {
          complete = resolve;
        })
    );
    await button(wrapper, 'Показать ещё').trigger('click');
    expect(wrapper.get('[data-testid="CrmRecord-1"]').text()).toContain(
      'Сделка Север'
    );
    expect(
      wrapper.find('[data-testid="CrmRecords-PaginationSkeleton"]').exists()
    ).toBe(true);
    complete?.(page([record(2)], 2));
    await flushPromises();
    expect(wrapper.findAll('[data-testid^="CrmRecord-"]')).toHaveLength(2);
    wrapper.unmount();
  });

  it('combines one search and owner, stage and inclusive amount filters in one request', async (): Promise<void> => {
    const wrapper = records();
    await flushPromises();
    wrapper.findComponent(Search).vm.$emit('update:modelValue', 'Петров');
    wrapper
      .findAllComponents(BaseFilter)[0]
      .vm.$emit('update:modelValue', '17');
    wrapper
      .findAllComponents(BaseFilter)[1]
      .vm.$emit('update:modelValue', 'Prospecting');
    wrapper.findComponent(CrmAmountFilter).vm.$emit('update:min', '25,50');
    wrapper.findComponent(CrmAmountFilter).vm.$emit('update:max', '100');
    await vi.advanceTimersByTimeAsync(250);
    await flushPromises();
    expect(crmApi.list).toHaveBeenLastCalledWith(
      'deal',
      expect.objectContaining({
        search: 'Петров',
        ownerId: 17,
        stage: 'Prospecting',
        amountMin: '25.50',
        amountMax: '100',
        page: 0
      })
    );
    expect(wrapper.findAllComponents(Search)).toHaveLength(1);
    wrapper.unmount();
  });

  it('keeps nine immutable columns and displays full filtered totals before loading later pages', async (): Promise<void> => {
    vi.mocked(crmApi.list).mockResolvedValue(page([record()], 150));
    const wrapper = records();
    await flushPromises();
    await wrapper
      .get('[data-testid="TaskBoardViewSwitch-Cards"]')
      .trigger('click');
    expect(wrapper.findAllComponents(KanbanColumn)).toHaveLength(9);
    expect(wrapper.get('[data-testid="CrmTotal-Prospecting"]').text()).toBe(
      '9 007 199 254 740 993,25'
    );
    expect(wrapper.findAll('.board-column__tasks-count')[0].text()).toBe('150');
    expect(wrapper.findAll('[data-testid^="CrmCard-"]')).toHaveLength(1);
    expect(wrapper.findComponent(CrmAmountFilter).exists()).toBe(true);
    expect(wrapper.text()).not.toContain('Показано');
    expect(button(wrapper, 'Показать ещё').text()).toBe('Показать ещё');
    wrapper.unmount();
  });

  it('ignores an older search response arriving after the current one', async (): Promise<void> => {
    const wrapper = records();
    await flushPromises();
    let complete: ((value: CrmPage) => void) | undefined;
    vi.mocked(crmApi.list).mockImplementationOnce(
      () =>
        new Promise(resolve => {
          complete = resolve;
        })
    );
    wrapper.findComponent(Search).vm.$emit('update:modelValue', 'старый');
    await vi.advanceTimersByTimeAsync(250);
    vi.mocked(crmApi.list).mockResolvedValue(
      page([record(2, 'Новый результат')])
    );
    wrapper.findComponent(Search).vm.$emit('update:modelValue', 'новый');
    await vi.advanceTimersByTimeAsync(250);
    await flushPromises();
    complete?.(page([record(3, 'Старый результат')]));
    await flushPromises();
    expect(wrapper.text()).toContain('Новый результат');
    expect(wrapper.text()).not.toContain('Старый результат');
    wrapper.unmount();
  });

  it('restores the saved stage dropdown and keeps a readable error after a failed move', async (): Promise<void> => {
    vi.mocked(crmApi.stage).mockRejectedValue(
      new CrmApiError('Стадия не сохранена', 503)
    );
    const wrapper = records();
    await flushPromises();
    const before = wrapper.findComponent(FilterTag).element;
    wrapper.findComponent(FilterTag).vm.$emit('change', ['Closed Won']);
    await flushPromises();
    expect(crmApi.stage).toHaveBeenCalledWith(
      expect.objectContaining({ id: 1, version: 1 }),
      'Closed Won',
      expect.any(String)
    );
    expect(wrapper.findComponent(FilterTag).element).not.toBe(before);
    expect(wrapper.findComponent(FilterTag).props('selectedValues')).toEqual([
      'Prospecting'
    ]);
    expect(wrapper.findComponent(FilterTag).props('multiply')).toBe(false);
    expect(wrapper.findComponent(FilterTag).props('disallowNull')).toBe(true);
    expect(showMessage).toHaveBeenCalledWith('', 'Стадия не сохранена', 'e');
    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
    wrapper.unmount();
  });

  it.each(['deal', 'lead'] as const)(
    'keeps a failed %s load out of the page and recovers on reopening',
    async (kind): Promise<void> => {
      vi.mocked(crmApi.options).mockRejectedValueOnce(
        new CrmApiError('ERP недоступна', 503)
      );
      const wrapper = records(kind);
      await flushPromises();
      expect(wrapper.find('[role="alert"]').exists()).toBe(false);
      expect(wrapper.text()).not.toContain('Повторить');
      expect(wrapper.text()).not.toContain('Не удалось загрузить записи');
      expect(wrapper.text()).not.toContain('Записи не найдены');
      wrapper.unmount();
      const reopened = records(kind);
      await flushPromises();
      expect(crmApi.options).toHaveBeenCalledTimes(2);
      expect(reopened.text()).toContain('Сделка Север');
      reopened.unmount();
    }
  );

  it('opens a column-specific draft and keeps footer creation only in the list', async (): Promise<void> => {
    const wrapper = records();
    await flushPromises();
    expect(wrapper.find('[data-tour-id="CrmRecords-Add"]').exists()).toBe(true);

    await wrapper
      .get('[data-testid="TaskBoardViewSwitch-Cards"]')
      .trigger('click');
    expect(wrapper.find('[data-tour-id="CrmRecords-Add"]').exists()).toBe(
      false
    );
    expect(
      wrapper.findAll('[data-tour-id="CrmRecords-ColumnAdd"]')
    ).toHaveLength(9);
    await wrapper
      .get('[data-testid="CrmColumnAdd-Closed Won"]')
      .trigger('click');
    expect(wrapper.getComponent(CrmRecordForm).props('values')).toMatchObject({
      sales_stage: 'Closed Won'
    });
    expect(crmApi.create).not.toHaveBeenCalled();

    wrapper.getComponent(CrmRecordEditor).vm.$emit('close');
    await flushPromises();
    wrapper
      .getComponent(TaskBoardViewSwitch)
      .vm.$emit('update:modelValue', 'list');
    await flushPromises();
    await button(wrapper, 'Добавить сделку').trigger('click');
    expect(
      wrapper.getComponent(CrmRecordForm).props('values')?.sales_stage
    ).toBeUndefined();
    expect(crmApi.create).not.toHaveBeenCalled();
    wrapper.unmount();
  });

  it('does not allow a viewer to move cards or use create actions', async (): Promise<void> => {
    vi.mocked(crmApi.options).mockResolvedValue({
      access: { ...access, create: false, update: false },
      users: [],
      columns: []
    });
    const wrapper = records();
    await flushPromises();
    await wrapper
      .get('[data-testid="TaskBoardViewSwitch-Cards"]')
      .trigger('click');
    expect(
      wrapper.get('[data-testid="CrmCard-1"]').attributes('draggable')
    ).toBe('false');
    expect(wrapper.findComponent(FilterTag).exists()).toBe(false);
    expect(
      wrapper.getComponent(HostTaskCard).props('hideBottom')
    ).toBeDefined();
    expect(
      wrapper.find('button[aria-label="Цвет колонки Переговоры"]').exists()
    ).toBe(false);
    wrapper.getComponent(HostTaskCard).vm.$emit('update:tags', ['Closed Won']);
    await flushPromises();
    expect(crmApi.stage).not.toHaveBeenCalled();
    expect(wrapper.text()).not.toContain('Добавить сделку');
    expect(
      wrapper.findAll('[data-tour-id="CrmRecords-ColumnAdd"]')
    ).toHaveLength(0);
    wrapper.unmount();
  });

  it('moves a card with the project pointer interaction and suppresses its drop click', async (): Promise<void> => {
    vi.mocked(crmApi.stage).mockResolvedValue(record());
    const wrapper = records('deal', true);
    await flushPromises();
    await wrapper
      .get('[data-testid="TaskBoardViewSwitch-Cards"]')
      .trigger('click');
    const target = wrapper.get('[data-crm-stage="Closed Won"]').element;
    Object.defineProperty(document, 'elementFromPoint', {
      configurable: true,
      value: (): Element => target
    });
    const card = wrapper.get('[data-testid="CrmCard-1"]').element;

    pointer(card, 'pointerdown', 10);
    pointer(document, 'pointermove', 14);
    expect(
      document.querySelector('body > [aria-hidden="true"][inert]')
    ).toBeNull();
    expect(crmApi.stage).not.toHaveBeenCalled();
    pointer(document, 'pointermove', 25);
    expect(wrapper.find('[data-testid="CrmCard-1"]').exists()).toBe(true);
    pointer(document, 'pointerup', 25);
    card.dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 })
    );
    await flushPromises();

    expect(crmApi.stage).toHaveBeenCalledTimes(1);
    expect(crmApi.stage).toHaveBeenCalledWith(
      expect.objectContaining({ id: 1, version: 1 }),
      'Closed Won',
      expect.any(String)
    );
    expect(crmApi.get).not.toHaveBeenCalled();
    expect(
      document.querySelector('body > [aria-hidden="true"][inert]')
    ).toBeNull();
    wrapper.unmount();
  });

  it('cancels pointer moves with Escape and ignores stage controls inside the card', async (): Promise<void> => {
    const wrapper = records('deal', true);
    await flushPromises();
    await wrapper
      .get('[data-testid="TaskBoardViewSwitch-Cards"]')
      .trigger('click');
    const target = wrapper.get('[data-crm-stage="Closed Won"]').element;
    Object.defineProperty(document, 'elementFromPoint', {
      configurable: true,
      value: (): Element => target
    });
    const card = wrapper.get('[data-testid="CrmCard-1"]').element;

    pointer(card, 'pointerdown', 10);
    pointer(document, 'pointermove', 25);
    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
    );
    pointer(document, 'pointerup', 25);
    expect(crmApi.stage).not.toHaveBeenCalled();

    pointer(
      wrapper.get('[data-testid="HostTaskCard-Stage"]').element,
      'pointerdown',
      10
    );
    pointer(document, 'pointermove', 25);
    pointer(document, 'pointerup', 25);
    expect(crmApi.stage).not.toHaveBeenCalled();
    wrapper.unmount();
  });

  it('deduplicates records when an offset page overlaps a concurrently changed list', async (): Promise<void> => {
    vi.mocked(crmApi.list)
      .mockResolvedValueOnce(page([record()], 2))
      .mockResolvedValueOnce(page([record(), record(2)], 2));
    const wrapper = records();
    await flushPromises();
    await button(wrapper, 'Показать ещё').trigger('click');
    await flushPromises();
    expect(wrapper.findAll('[data-testid^="CrmRecord-"]')).toHaveLength(2);
    expect(wrapper.text()).not.toContain('Показано');
    expect(
      wrapper.findAll('button').some(item => item.text() === 'Показать ещё')
    ).toBe(false);
    wrapper.unmount();
  });
});
