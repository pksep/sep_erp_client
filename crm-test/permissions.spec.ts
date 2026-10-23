import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { defineComponent } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { Toggle } from '@pksep/yui';
import PermissionGroup from '@/components/RoliUser/PermissionGroup.vue';
import { buildRolePermissionCatalogGroups } from '@/views/Settings/helpers/role-permission-catalog';
import { usePermissionsStore } from '@/stores/permissions';
import type {
  IPermissionCatalogItem,
  TPermissionAction
} from '@/stores/interfaces/permissions/interface';
import { useMenuItems } from '@/extensions/items/use-menu-items';
import crmRoutes from '@/router/routes/crm/crm';

// Содержимое страниц проверяется остальным набором; здесь остаются настоящие маршруты и права.
vi.mock('@/views/CRM/CrmHost.vue', () => ({
  default: { template: '<router-view />' }
}));
vi.mock('@/views/CRM/components/CrmRecords.vue', () => ({
  default: { template: '<div />' }
}));
vi.mock('@/views/CRM/components/CrmDashboard.vue', () => ({
  default: { template: '<div />' }
}));

enableAutoUnmount(afterEach);

// Штатный переключатель YUI использует blob-стили, которых нет в jsdom.
Object.defineProperty(URL, 'createObjectURL', {
  configurable: true,
  value: vi.fn((): string => 'blob:crm-role-test')
});
Object.defineProperty(URL, 'revokeObjectURL', {
  configurable: true,
  value: vi.fn()
});

const actions: TPermissionAction[] = [
  'view',
  'create',
  'update',
  'attach',
  'detach'
];
const catalog: IPermissionCatalogItem[] = [
  {
    id: 1,
    code: 'general',
    parent_id: null,
    title: 'Основное',
    description: '',
    sort_order: 1,
    is_active: true,
    permissions: []
  },
  {
    id: 2,
    code: 'general.crm',
    parent_id: 1,
    title: 'CRM',
    description: '',
    sort_order: 35,
    is_active: true,
    permissions: actions.map((action, index) => ({
      id: 101 + index,
      resource_id: 2,
      action,
      description: action
    }))
  }
];

describe('CRM in the existing ERP role settings', () => {
  it('shows five independent permissions from the server catalog and preserves the selected role values', async (): Promise<void> => {
    const group = buildRolePermissionCatalogGroups(catalog)[0];
    const wrapper = mount(PermissionGroup, {
      props: { ...group, firstOpen: true, selectedPermissionIds: [101, 104] }
    });
    const controls = wrapper
      .findAllComponents(Toggle)
      .filter(toggle =>
        String(toggle.attributes('aria-label')).startsWith('CRM:')
      );
    expect(controls).toHaveLength(5);
    expect(controls.map(toggle => toggle.props('modelValue'))).toEqual([
      true,
      false,
      false,
      true,
      false
    ]);
    controls[2].vm.$emit('update:modelValue', true);
    expect(wrapper.emitted('toggle-permission')).toEqual([[103, true]]);
    await wrapper.setProps({ selectedPermissionIds: [101, 103, 104] });
    expect(controls[2].props('modelValue')).toBe(true);
    await wrapper.setProps({ disabled: true });
    expect(controls.every(toggle => toggle.props('disabled'))).toBe(true);
    controls[0].vm.$emit('update:modelValue', false);
    expect(wrapper.emitted('toggle-permission')).toHaveLength(1);
  });

  it('blocks direct navigation and all CRM menu entries without view, including after revocation', async (): Promise<void> => {
    const permissions = usePermissionsStore();
    const menu = useMenuItems.filter(item => item.name.startsWith('crm-'));
    expect(menu).toHaveLength(3);
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', component: defineComponent({ template: '<div />' }) },
        ...crmRoutes
      ]
    });
    await router.push('/');
    await router.push('/crm/deals');
    expect(router.currentRoute.value.path).toBe('/');
    expect(
      menu.every(item => !permissions.canRequirement(item.permission))
    ).toBe(true);
    permissions.$patch({
      _available: true,
      _loaded: true,
      _permissionKeys: ['general.crm:update']
    });
    await router.push('/crm/leads');
    expect(router.currentRoute.value.path).toBe('/');
    permissions.$patch({ _permissionKeys: ['general.crm:view'] });
    await router.push('/crm/deals');
    expect(router.currentRoute.value.path).toBe('/crm/deals');
    expect(
      menu.every(item => permissions.canRequirement(item.permission))
    ).toBe(true);
    expect(permissions.can('general.crm', 'update')).toBe(false);
    await router.push('/');
    permissions.clearPermissions();
    await router.push('/crm/dashboard');
    await flushPromises();
    expect(router.currentRoute.value.path).toBe('/');
    expect(
      menu.every(item => !permissions.canRequirement(item.permission))
    ).toBe(true);
  });
});
