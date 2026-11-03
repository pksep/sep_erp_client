import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import type { VueWrapper } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter } from 'vue-router';
import MenuLeft from '@/components/MenuLeft.vue';
import { useMenuItems } from '@/extensions/items/use-menu-items';
import type { IMenuItem } from '@/extensions/items/interface/menu-item.interface';

const fixture = vi.hoisted(() => ({
  canRequirement: vi.fn<(policy?: IMenuItem['permission']) => boolean>(),
  connectActivity: vi.fn()
}));

vi.mock('@/stores/auth', () => ({
  useAuthStore: () => ({ getAuth: { id: 42 } })
}));
vi.mock('@/stores/permissions', () => ({
  usePermissionsStore: () => ({ canRequirement: fixture.canRequirement })
}));
vi.mock('@/stores/task-activity', () => ({
  useTaskActivityStore: () => ({ counts: { total: 3 } })
}));
vi.mock('@/views/TaskBoard/composables/useTaskActivityConnection', () => ({
  useTaskActivityConnection: fixture.connectActivity
}));

enableAutoUnmount(afterEach);

/** Готовит отдельный аккаунт и состояние панели для каждого сценария. */
beforeEach((): void => {
  window.localStorage.clear();
  setActivePinia(createPinia());
  vi.clearAllMocks();
  fixture.canRequirement.mockReturnValue(true);
});

/** Монтирует настоящее меню с маршрутизацией, изолируя внешние сервисы и YUI. */
const mountMenu = async (): Promise<VueWrapper> => {
  // Ссылки используют настоящие RouterLink, чтобы проверить переходы и active-состояния.
  const router = createRouter({
    history: createMemoryHistory(),
    routes: useMenuItems
      .filter(item => item.name)
      .map(item => ({
        name: item.name,
        path: item.name === 'main' ? '/' : `/${item.name}`,
        component: { template: '<div />' }
      }))
  });

  await router.push('/projects');
  await router.isReady();

  return mount(MenuLeft, {
    attachTo: document.body,
    props: { activeMenu: '/' },
    global: {
      plugins: [router],
      mocks: { $tt: (label: string): string => label },
      stubs: {
        SantaHat: true,
        YIcon: true,
        YBadges: true,
        YTooltip: { template: '<span><slot /></span>' }
      }
    }
  });
};

describe('collapsible main menu', () => {
  /** Защищает состав ссылок, testid, подсветку маршрута и счётчик от регрессии. */
  it('keeps current navigation and project activity inside sections', async (): Promise<void> => {
    const wrapper = await mountMenu();
    const links = wrapper.findAll('.menu__link');
    const items = useMenuItems.filter(item => item.name);

    expect(
      wrapper.findAll('.menu-section__toggle').map(node => node.text())
    ).toEqual([
      'leftMenu.basics',
      'leftMenu.crm',
      'leftMenu.bases',
      'leftMenu.other'
    ]);
    expect(links).toHaveLength(items.length);

    // Группировка не меняет индексы testid и адреса существующих пунктов.
    items.forEach((item, index) => {
      expect(links[index].attributes('href')).toBe(
        item.name === 'main' ? '/' : `/${item.name}`
      );
      expect(
        links[index].find('.menu__list-item').attributes('data-testid')
      ).toBe(`LeftMenu-List-Item${useMenuItems.indexOf(item)}`);
    });

    expect(wrapper.get('a[href="/"]').classes()).not.toContain(
      'menu__list-item_active'
    );
    expect(wrapper.get('a[href="/projects"]').classes()).toContain(
      'menu__list-item_active'
    );
    expect(wrapper.get('a[href="/projects"] [role="status"]').text()).toBe('3');
    expect(fixture.connectActivity).toHaveBeenCalledOnce();

    await wrapper.get('a[href="/time-tracking"]').trigger('click');
    await flushPromises();
    expect(wrapper.get('a[href="/time-tracking"]').classes()).toContain(
      'menu__list-item_active'
    );
  });

  /** Проверяет прежние ограничения доступа и доступность иконок в сжатой панели. */
  it('preserves permissions and restores closed sections after sidebar collapse', async (): Promise<void> => {
    fixture.canRequirement.mockImplementation(
      policy =>
        !policy || !('resource' in policy) || policy.resource !== 'general.crm'
    );

    const wrapper = await mountMenu();
    const sections = wrapper.findAll('.menu-section');
    const deniedLink = sections[1].get('a');
    const basicItems = sections[0].get('.menu-section__items');

    expect(deniedLink.attributes('aria-disabled')).toBe('true');
    expect(deniedLink.attributes('href')).toBeUndefined();
    expect(deniedLink.attributes('tabindex')).toBe('-1');

    await deniedLink.trigger('click');
    await flushPromises();
    expect(wrapper.get('a[href="/projects"]').classes()).toContain(
      'menu__list-item_active'
    );

    await sections[0].get('button').trigger('click');
    expect(basicItems.isVisible()).toBe(false);
    expect(
      window.localStorage.getItem('erp-main-menu-section:42:leftMenu.basics')
    ).toBe('closed');

    await wrapper.get('.menu__collapse-button').trigger('click');
    expect(wrapper.classes()).toContain('menu__collapsed');
    expect(basicItems.isVisible()).toBe(true);
    expect(wrapper.findAll('.menu-section__toggle')).toHaveLength(0);
    expect(wrapper.get('.menu__projects-counter--collapsed').text()).toBe('3');
    expect(deniedLink.attributes('aria-disabled')).toBe('true');

    await wrapper.get('.menu__collapse-button').trigger('click');
    expect(wrapper.classes()).not.toContain('menu__collapsed');
    expect(basicItems.isVisible()).toBe(false);
    expect(sections[0].get('button').attributes('aria-expanded')).toBe('false');
  });
});
