import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DOMWrapper,
  enableAutoUnmount,
  flushPromises,
  mount
} from '@vue/test-utils';
import { markRaw } from 'vue';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import { createCrmRoutes, type CrmWorkspaceHost } from '@pksep/crm-client';
import { crmListQuerySchema } from '@pksep/crm-contracts';
import BasePage from '@/components/BasePage/BasePage.vue';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import TableThSort from '@/UI/Table/TableThSort.vue';
import TaskBoardViewSwitch from '@/views/TaskBoard/TaskBoardViewSwitch.vue';
import TaskCard from '@/views/TaskBoard/TaskCard.vue';
import TaskBoardFilters from '@/views/TaskBoard/TaskBoardFilters.vue';
import TaskTagsSelect from '@/views/TaskBoard/TaskTagsSelect.vue';
import CrmExcelExport from '@/views/CRM/CrmExcelExport.vue';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import WidgetAddDropdown from '../packages/erp-widgets/src/WidgetAddDropdown.vue';
import { BaseFilter, Dropdown, Search } from '@pksep/yui';

const downloads = vi.hoisted(() => ({ start: vi.fn() }));
vi.mock('@/stores/excel-downloads', () => ({
  useExcelDownloadsStore: (): typeof downloads => downloads
}));
enableAutoUnmount(afterEach);

const host: CrmWorkspaceHost = {
  currentUserId: (): number => 17,
  selectContact: async (): Promise<null> => null,
  selectCompany: async (): Promise<null> => null,
  selectProduct: async (): Promise<null> => null,
  pageComponent: markRaw(BasePage),
  titleComponent: markRaw(BaseTitle),
  tableSortComponent: markRaw(TableThSort),
  viewSwitchComponent: markRaw(TaskBoardViewSwitch),
  taskCardComponent: markRaw(TaskCard),
  boardFiltersComponent: markRaw(TaskBoardFilters),
  exportComponent: markRaw(CrmExcelExport)
};

beforeEach((): void => {
  vi.spyOn(globalThis, 'fetch').mockImplementation(async input =>
    String(input).endsWith('/options')
      ? Response.json({
          access: {
            view: true,
            create: true,
            update: true,
            attach: true,
            detach: true,
            scope: 'all'
          },
          users: []
        })
      : String(input).includes('/dashboard?')
        ? Response.json({ stages: [], days: [], revenue: '100000.50' })
        : Response.json({ rows: [], count: 0, totals: [] })
  );
});

afterEach((): void => {
  vi.restoreAllMocks();
});

describe('Native ERP presentation reused inside CRM', () => {
  it('mounts the actual project card and filters with deal data and unchanged CRM operations', async (): Promise<void> => {
    const record = {
      id: 1,
      kind: 'deal',
      version: 1,
      data: {
        potentialname: 'Сделка Север',
        invoiceNumber: 'СЧЕТ-1',
        amount: '100.25',
        sales_stage: 'Prospecting'
      },
      contact: { id: 100, label: 'Иван Петров' },
      owner: { id: 17, label: 'Анна' },
      createdAt: '2026-10-09T00:00:00Z',
      updatedAt: '2026-10-09T00:00:00Z'
    };
    vi.mocked(globalThis.fetch).mockImplementation(
      async (input, init): Promise<Response> => {
        if (String(input).endsWith('/options'))
          return Response.json({
            access: {
              view: true,
              create: true,
              update: true,
              attach: true,
              detach: true,
              scope: 'all'
            },
            users: [{ id: 17, label: 'Анна' }]
          });
        if (init?.method === 'PATCH')
          return Response.json({ ...record, version: 2 });

        return Response.json({ rows: [record], count: 1, totals: [] });
      }
    );
    const router = createRouter({
      history: createMemoryHistory(),
      routes: createCrmRoutes({ host })
    });
    await router.push('/crm/deals');
    await router.isReady();
    const wrapper = mount(RouterView, { global: { plugins: [router] } });
    await flushPromises();

    expect(wrapper.getComponent(TaskBoardFilters).props('actionsRight')).toBe(
      false
    );
    expect(wrapper.findAllComponents(Search)).toHaveLength(1);
    const controls = wrapper.getComponent(TaskBoardFilters);
    const orderedControls = Array.from(controls.element.children);
    expect(orderedControls[0].className).toContain('--search');
    expect(orderedControls[1].getAttribute('data-testid')).toBe(
      'TaskBoardViewSwitch'
    );
    expect(orderedControls[2].className).toBe(
      'task-board-filters__filter-scroll'
    );
    await wrapper
      .get('[data-testid="TaskBoardViewSwitch-Cards"]')
      .trigger('click');
    const card = wrapper.getComponent(TaskCard);
    expect(card.props('task')).toBeUndefined();
    expect(card.props('number')).toBe('СЧЕТ-1');
    expect(card.get('.task-card__title').text()).toBe('Сделка Север');
    expect(card.get('.board-user-avatar').attributes('aria-label')).toBe(
      'Пользователь: Анна'
    );
    expect(card.get('.task-card__bottom').text()).toContain('Анна');
    expect(card.find('.task-card__number > button').exists()).toBe(false);
    expect(card.element.children).toHaveLength(3);
    expect(
      wrapper
        .get('[data-testid="CrmTotal-Prospecting"]')
        .getComponent(BaseTitle)
        .exists()
    ).toBe(true);
    expect(wrapper.findAll('.task-card__top')).toHaveLength(1);
    expect(wrapper.findAll('.task-card__title')).toHaveLength(1);
    const stageTag = card.getComponent(TaskTagsSelect);
    expect(stageTag.props('single')).toBe(true);
    expect(stageTag.props('disallowNull')).toBe(true);
    await stageTag.get('[data-testid="TagsSelect-Trigger"]').trigger('click');
    expect(stageTag.find('[data-testid="TagsSelect-Clear"]').exists()).toBe(
      false
    );
    const stageOption = document.querySelector<HTMLElement>(
      '[data-testid="TagsSelect-Option-Closed Won"]'
    );
    expect(stageOption).not.toBeNull();
    if (!stageOption) throw new Error('Native stage popup was not teleported');
    await new DOMWrapper(stageOption).trigger('click');
    await flushPromises();
    const mutations = vi
      .mocked(globalThis.fetch)
      .mock.calls.filter(([, init]) => init?.method === 'PATCH');
    expect(mutations).toHaveLength(1);
    expect(String(mutations[0][0])).toContain('/deals/1/stage');
    expect(JSON.parse(String(mutations[0][1]?.body))).toMatchObject({
      version: 1,
      stage: 'Closed Won'
    });
    const stageFilter = wrapper
      .findAllComponents(BaseFilter)
      .find(filter => filter.props('title') === 'Стадия:');
    expect(stageFilter).toBeDefined();
    stageFilter?.vm.$emit('update:modelValue', 'Prospecting');
    await new Promise(resolve => setTimeout(resolve, 275));
    await flushPromises();
    expect(
      new URL(
        String(vi.mocked(globalThis.fetch).mock.calls.at(-1)?.[0]),
        'http://127.0.0.1'
      ).searchParams.get('stage')
    ).toBe('Prospecting');
    await wrapper
      .get('button[aria-label="Убрать фильтр «Стадия»"]')
      .trigger('click');
    expect(
      wrapper
        .getComponent(TaskBoardFilters)
        .find('button[aria-label="Убрать фильтр «Стадия»"]')
        .exists()
    ).toBe(false);
    await new Promise(resolve => setTimeout(resolve, 275));
    await flushPromises();
    expect(
      new URL(
        String(vi.mocked(globalThis.fetch).mock.calls.at(-1)?.[0]),
        'http://127.0.0.1'
      ).searchParams.get('stage')
    ).toBeNull();
  });

  it('uses native titles for the Panel and widgets while preserving remove and restore', async (): Promise<void> => {
    const ids = ['funnel', 'stages', 'process', 'revenue'];

    localStorage.setItem(
      'crm:dashboard:layout:v1:17',
      JSON.stringify(
        ids.map((i, index) => ({
          i,
          x: (index % 2) * 6,
          y: Math.floor(index / 2) * 5,
          w: 6,
          h: 5
        }))
      )
    );
    const router = createRouter({
      history: createMemoryHistory(),
      routes: createCrmRoutes({ host, beforeEnter: (): boolean => true })
    });

    await router.push('/crm/dashboard');
    await router.isReady();

    const wrapper = mount(RouterView, {
      global: { plugins: [router], stubs: { DashboardChart: true } }
    });
    await flushPromises();

    expect(
      wrapper.findAllComponents(BaseTitle).map(title => title.text())
    ).toEqual([
      'Панель',
      'Воронка продаж',
      'Стадии сделок',
      'Процесс продаж',
      'Доход от продаж',
      '100 000,5'
    ]);
    expect(wrapper.find('h1, h2, strong').exists()).toBe(false);
    expect(wrapper.findComponent(Dropdown).exists()).toBe(false);

    await wrapper
      .get('button[aria-label="Убрать Доход от продаж"]')
      .trigger('click');
    await flushPromises();

    expect(wrapper.getComponent(Dropdown).props('options')).toEqual([
      'Добавить график',
      'Доход от продаж'
    ]);
    expect(
      JSON.parse(localStorage.getItem('crm:dashboard:layout:v1:17') || '[]')
    ).toHaveLength(3);
    wrapper.getComponent(Dropdown).vm.$emit('change', 'Доход от продаж');
    await flushPromises();

    expect(wrapper.findComponent(Dropdown).exists()).toBe(false);
    expect(wrapper.get('[data-testid="CrmDashboard-Revenue"]').text()).toBe(
      '100 000,5'
    );
  });

  it('shows one standard heading, project view switch and native server sorting', async (): Promise<void> => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: createCrmRoutes({ host, beforeEnter: (): boolean => true })
    });
    await router.push('/crm/deals');
    await router.isReady();
    const wrapper = mount(RouterView, { global: { plugins: [router] } });
    await flushPromises();
    expect(wrapper.getComponent(BasePage).get('h3').text()).toBe('Сделки');
    expect(wrapper.findAll('h1, h2, h3')).toHaveLength(1);
    expect(wrapper.find('nav[aria-label="Разделы CRM"]').exists()).toBe(false);
    const amount = wrapper.getComponent(TableThSort);
    expect(amount.text()).toBe('Сумма');
    expect(amount.find('button').exists()).toBe(false);
    await wrapper
      .get('[data-testid="TaskBoardViewSwitch-Cards"]')
      .trigger('click');
    expect(wrapper.find('[data-testid="CrmKanban"]').exists()).toBe(true);
    await wrapper
      .get('[data-testid="TaskBoardViewSwitch-List"]')
      .trigger('click');
    for (const order of ['desc', 'asc', undefined]) {
      await wrapper.getComponent(TableThSort).get('svg').trigger('click');
      await new Promise(resolve => setTimeout(resolve, 275));
      await flushPromises();
      const last = vi.mocked(globalThis.fetch).mock.calls.at(-1)?.[0];
      expect(
        new URL(String(last), 'http://127.0.0.1').searchParams.get(
          'amountOrder'
        )
      ).toBe(order ?? null);
    }
    expect(wrapper.findComponent(TableExcelExportControl).exists()).toBe(true);
    await router.push('/crm/leads');
    await flushPromises();
    expect(wrapper.getComponent(BasePage).get('h3').text()).toBe('Обращения');
    expect(wrapper.findComponent(TaskBoardViewSwitch).exists()).toBe(false);
  });

  it.each(['deal', 'lead'] as const)(
    'passes the full filtered %s selection to native Excel, independently of loaded pages',
    kind => {
      const filters = crmListQuerySchema.parse({
        search: 'Петров',
        ownerId: 17,
        page: 5,
        limit: 30,
        ...(kind === 'deal'
          ? { stage: 'Closed Won', amountMin: '25.50', amountOrder: 'asc' }
          : {})
      });
      const wrapper = mount(CrmExcelExport, {
        props: { kind, filters, disabled: false }
      });
      const control = wrapper.getComponent(TableExcelExportControl);
      const request = control.props('createRequest')(['title', 'owner']);
      expect(request.reportType).toBe(
        kind === 'deal' ? 'crm.deals' : 'crm.leads'
      );
      expect(request.columns).toEqual(['title', 'owner']);
      expect(request.filters).toMatchObject({ search: 'Петров', ownerId: 17 });
      expect(request.filters).not.toHaveProperty('page');
      expect(request.filters).not.toHaveProperty('limit');
      if (kind === 'deal')
        expect(request.filters).toMatchObject({
          stage: 'Closed Won',
          amountMin: '25.50',
          amountOrder: 'asc'
        });
    }
  );

  it('hides adding a graph when all are active and restores it when one is removed', async (): Promise<void> => {
    const widgets = [{ id: 'stages', label: 'Стадии сделок', w: 4, h: 3 }];
    const wrapper = mount(WidgetAddDropdown, {
      props: { widgets, layout: [{ i: 'stages', x: 0, y: 0, w: 4, h: 3 }] }
    });
    expect(wrapper.findComponent(Dropdown).exists()).toBe(false);
    await wrapper.setProps({ layout: [] });
    expect(wrapper.getComponent(Dropdown).props('options')).toEqual([
      'Добавить график',
      'Стадии сделок'
    ]);
    wrapper.getComponent(Dropdown).vm.$emit('change', 'Стадии сделок');
    expect(wrapper.emitted('add')).toEqual([['stages']]);
  });
});
