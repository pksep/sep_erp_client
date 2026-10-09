import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { markRaw } from 'vue';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import { createCrmRoutes, type CrmWorkspaceHost } from '@pksep/crm-client';
import { crmListQuerySchema } from '@pksep/crm-contracts';
import BasePage from '@/components/BasePage/BasePage.vue';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import TableThSort from '@/UI/Table/TableThSort.vue';
import TaskBoardViewSwitch from '@/views/TaskBoard/TaskBoardViewSwitch.vue';
import CrmExcelExport from '@/views/CRM/CrmExcelExport.vue';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import WidgetAddDropdown from '../packages/erp-widgets/src/WidgetAddDropdown.vue';
import { Dropdown } from '@pksep/yui';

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
