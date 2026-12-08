import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { config, enableAutoUnmount, mount } from '@vue/test-utils';
import MenuSection from '@/components/MenuSection.vue';
import { useMenuItems } from '@/extensions/items/use-menu-items';

enableAutoUnmount(afterEach);

describe('main menu sections', () => {
  /** Разделяет сохранённые состояния между проверками. */
  beforeEach((): void => {
    // Иконка зарегистрирована глобально в приложении; здесь изолируем YUI.
    config.global.stubs = { YIcon: true };
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  /** Проверяет сохранность текущих групп и ссылок при восстановлении сворачивания. */
  it('keeps the current order and existing links', (): void => {
    expect(useMenuItems.map(item => item.name || item.label)).toEqual([
      'leftMenu.basics',
      'main',
      'resultwork',
      'time-tracking',
      'projects',
      'calendar',
      'knowledge-base',
      'leftMenu.crm',
      'crm-dashboard',
      'crm-deals',
      'crm-leads',
      'contactbase',
      'companybase',
      'issueshipment',
      'leftMenu.bases',
      'baseproduct',
      'basematerial',
      'basetools',
      'baseequipment',
      'inventary',
      'filebase',
      'leftMenu.other',
      'sclad',
      'production',
      'production-model',
      'actions',
      'archive'
    ]);
  });

  /** Проверяет раскрытие slot и сохранение состояния при сжатии бокового меню. */
  it('opens by default and restores its state after sidebar collapse', async (): Promise<void> => {
    const wrapper = mount(MenuSection, {
      props: {
        title: 'Основное',
        collapsed: false,
        sectionKey: 'leftMenu.basics',
        userId: 42
      },
      slots: { default: '<li><a href="/projects">Проекты</a></li>' }
    });

    const links = wrapper.find('ul.menu-section__items');
    const toggle = wrapper.find('button.menu-section__toggle');

    expect(toggle.attributes('aria-expanded')).toBe('true');
    expect(toggle.attributes('aria-controls')).toBe(links.attributes('id'));
    expect(links.attributes('style') ?? '').not.toContain('display: none');

    await toggle.trigger('click');
    expect(toggle.attributes('aria-expanded')).toBe('false');
    expect(links.attributes('style')).toContain('display: none');

    await wrapper.setProps({ collapsed: true });
    expect(links.attributes('style') ?? '').not.toContain('display: none');

    await wrapper.setProps({ collapsed: false });
    expect(wrapper.find('button').attributes('aria-expanded')).toBe('false');
    expect(links.attributes('style')).toContain('display: none');
  });

  /** Проверяет восстановление состояния и его изоляцию между аккаунтами и секциями. */
  it('restores each section for its user after remount', async (): Promise<void> => {
    const props = {
      title: 'CRM',
      collapsed: false,
      sectionKey: 'leftMenu.crm',
      userId: 42
    };
    const first = mount(MenuSection, { props });

    await first.find('button').trigger('click');
    expect(
      window.localStorage.getItem('erp-main-menu-section:42:leftMenu.crm')
    ).toBe('closed');
    first.unmount();

    const restored = mount(MenuSection, { props });
    expect(restored.find('button').attributes('aria-expanded')).toBe('false');

    const otherSection = mount(MenuSection, {
      props: { ...props, sectionKey: 'leftMenu.bases' }
    });
    expect(otherSection.find('button').attributes('aria-expanded')).toBe(
      'true'
    );

    await restored.setProps({ userId: 43 });
    expect(restored.find('button').attributes('aria-expanded')).toBe('true');

    await restored.setProps({ userId: 42 });
    expect(restored.find('button').attributes('aria-expanded')).toBe('false');
  });

  /** Проверяет открытое состояние без пользователя и доступность меню без хранилища. */
  it('keeps the menu usable when storage is unavailable', async (): Promise<void> => {
    const getItem = vi
      .spyOn(Storage.prototype, 'getItem')
      .mockImplementation((): never => {
        throw new Error('Storage unavailable');
      });
    const setItem = vi
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation((): never => {
        throw new Error('Storage unavailable');
      });
    const wrapper = mount(MenuSection, {
      props: {
        title: 'Основное',
        collapsed: false,
        sectionKey: 'leftMenu.basics',
        userId: null
      }
    });

    expect(getItem).not.toHaveBeenCalled();
    expect(wrapper.find('button').attributes('aria-expanded')).toBe('true');

    await wrapper.find('button').trigger('click');
    expect(setItem).not.toHaveBeenCalled();
    expect(wrapper.find('button').attributes('aria-expanded')).toBe('false');

    await wrapper.setProps({ userId: 42 });
    expect(getItem).toHaveBeenCalledOnce();
    expect(wrapper.find('button').attributes('aria-expanded')).toBe('true');

    await wrapper.find('button').trigger('click');
    expect(setItem).toHaveBeenCalledOnce();
    expect(wrapper.find('button').attributes('aria-expanded')).toBe('false');
  });
});
