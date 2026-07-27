<template>
  <BasePage class="sclad-page" data-testid="Sclad-mainContainer-mainContainer">
    <template #title>{{ $tt('leftMenu.warehouse') }}</template>

    <div class="sclad-page__content" data-testid="Sclad-Content">
      <div class="sclad-page__menu-scroll">
        <div class="sclad-page__menu" data-testid="Sclad-Menu">
          <div
            v-for="(group, index) in visibleMenuGroups"
            :key="group.key"
            class="sclad-page__menu-group"
          >
            <button
              type="button"
              :class="[
                'sclad-page__menu-item',
                {
                  'sclad-page__menu-item_alert': isMenuGroupHighlighted(group),
                  'sclad-page__menu-item_active': isMenuGroupActive(group.key)
                }
              ]"
              :data-testid="group.dataTestid"
              @click="selectMenuGroup(group.key)"
            >
              <YIcon
                class="sclad-page__menu-icon"
                height="30"
                width="30"
                :color="getMenuGroupIconColor(group)"
                :name="group.iconName"
              />

              <span class="sclad-page__menu-title">{{
                $tt(group.labelKey)
              }}</span>
            </button>

            <div
              v-if="isMenuGroupActive(group.key)"
              data-testid="Sclad-Submenu"
              :class="['sclad-page__submenu', getMenuGroupSubmenuClass(index)]"
            >
              <router-link
                v-for="item in group.items"
                :key="item.key"
                :class="[
                  'sclad-page__submenu-item',
                  {
                    'sclad-page__submenu-subitem_alert': isMenuItemHighlighted(
                      group,
                      item
                    )
                  }
                ]"
                :data-testid="item.dataTestid"
                :to="item.to"
              >
                <span class="sclad-page__submenu-item-label">
                  <span class="sclad-page__submenu-title">{{
                    $tt(item.labelKey)
                  }}</span>

                  <YIcon
                    v-if="isMenuItemHighlighted(group, item)"
                    class="sclad-page__submenu-item-warning"
                    color="var(--status-error)"
                    height="20"
                    name="warning"
                    width="20"
                  />
                </span>
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </div>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useScladStore } from '@/stores/sclad';
import BasePage from '@/components/BasePage/BasePage.vue';
import type {
  IScladMenuGroup,
  IScladMenuItem
} from '@/views/Sclad/interfaces/sclad-menu';
import { SCLAD_MENU_GROUPS } from '@/views/Sclad/menu-groups';

const authStore = useAuthStore();
const scladStore = useScladStore();
const route = useRoute();
const router = useRouter();
const SCLAD_MENU_GROUP_STORAGE_KEY = 'sclad-menu-group';
const { getMenuIndicators } = storeToRefs(scladStore);

/** Проверяет доступ пользователя к подпункту меню. */
const hasMenuItemAccess = (item: IScladMenuItem): boolean => {
  if (!item.permission) {
    return true;
  }

  if (!item.permission.resource) {
    return authStore.hasRoleAccess(
      item.permission.section,
      item.permission.action
    );
  }

  return authStore.hasRoleAccess(
    item.permission.section,
    item.permission.action,
    item.permission.resource,
    item.permission.strict ?? true
  );
};

/** Возвращает только доступные пользователю группы меню. */
const getVisibleMenuGroups = (groups: IScladMenuGroup[]): IScladMenuGroup[] => {
  return groups
    .map(group => {
      const items = group.items.filter(item => hasMenuItemAccess(item));

      return {
        ...group,
        items
      };
    })
    .filter(group => group.items.length > 0);
};

const visibleMenuGroups = computed<IScladMenuGroup[]>(() =>
  getVisibleMenuGroups(SCLAD_MENU_GROUPS)
);

/** Читает последний выбранный пункт меню из localStorage. */
const getStoredMenuGroupKey = (): string | null => {
  return window.localStorage.getItem(SCLAD_MENU_GROUP_STORAGE_KEY);
};

/** Сохраняет выбранный пункт меню в localStorage. */
const setStoredMenuGroupKey = (menuGroupKey: string | null): void => {
  if (!menuGroupKey) {
    window.localStorage.removeItem(SCLAD_MENU_GROUP_STORAGE_KEY);
    return;
  }

  window.localStorage.setItem(SCLAD_MENU_GROUP_STORAGE_KEY, menuGroupKey);
};

const selectedMenuGroupKey = computed<string | null>({
  get: () => {
    const routeMenuGroupKey =
      typeof route.query.menuGroup === 'string' ? route.query.menuGroup : null;
    const menuGroupKey = routeMenuGroupKey ?? getStoredMenuGroupKey();

    return visibleMenuGroups.value.some(group => group.key === menuGroupKey)
      ? menuGroupKey
      : null;
  },
  set: menuGroupKey => {
    setStoredMenuGroupKey(menuGroupKey);
    router.replace({
      name: 'sclad',
      query: {
        ...route.query,
        menuGroup: menuGroupKey ?? undefined
      }
    });
  }
});

/** Проверяет, нужно ли подсветить подпункт меню. */
const isMenuItemHighlighted = (
  group: IScladMenuGroup,
  item: IScladMenuItem
): boolean => {
  const groupIndicators = getMenuIndicators.value[group.statusKey];

  if (!groupIndicators) {
    return false;
  }

  return Boolean(groupIndicators[item.statusKey]);
};

/** Проверяет, есть ли в группе хотя бы один подсвеченный подпункт. */
const isMenuGroupHighlighted = (group: IScladMenuGroup): boolean => {
  return group.items.some(item => isMenuItemHighlighted(group, item));
};

/** Возвращает цвет иконки верхнего меню. */
const getMenuGroupIconColor = (group: IScladMenuGroup): string => {
  if (isMenuGroupHighlighted(group)) {
    return 'var(--status-error)';
  }

  return 'var(--text-brand)';
};

/** Переключает активную группу меню склада. */
const selectMenuGroup = (groupKey: string): void => {
  if (selectedMenuGroupKey.value === groupKey) {
    selectedMenuGroupKey.value = null;
    return;
  }

  selectedMenuGroupKey.value = groupKey;
};

/** Определяет, является ли группа меню активной. */
const isMenuGroupActive = (groupKey: string): boolean => {
  return selectedMenuGroupKey.value === groupKey;
};

/** Возвращает класс позиционирования подменю относительно карточки меню. */
const getMenuGroupSubmenuClass = (index: number): string => {
  if (visibleMenuGroups.value.length === 1) {
    return 'sclad-page__submenu_center';
  }

  if (index === 0) {
    return 'sclad-page__submenu_start';
  }

  if (index === visibleMenuGroups.value.length - 1) {
    return 'sclad-page__submenu_end';
  }

  return 'sclad-page__submenu_center';
};

/** Синхронизирует восстановленный пункт меню с адресной строкой. */
const syncStoredMenuGroupWithQuery = async (): Promise<void> => {
  const routeMenuGroupKey =
    typeof route.query.menuGroup === 'string' ? route.query.menuGroup : null;

  if (routeMenuGroupKey) {
    return;
  }

  const storedMenuGroupKey = getStoredMenuGroupKey();

  if (
    !storedMenuGroupKey ||
    !visibleMenuGroups.value.some(group => group.key === storedMenuGroupKey)
  ) {
    return;
  }

  await router.replace({
    name: 'sclad',
    query: {
      ...route.query,
      menuGroup: storedMenuGroupKey
    }
  });
};

onMounted(async () => {
  await syncStoredMenuGroupWithQuery();
  await scladStore.fetchMenuIndicators();
});
</script>

<style scoped>
.sclad-page__content {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 15px;
}

.sclad-page__menu {
  width: max-content;
  min-width: 100%;
  display: flex;
  align-items: flex-start;
}

.sclad-page__menu-group {
  flex: 0 0 270px;
  width: 270px;
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.sclad-page__menu-title,
.sclad-page__submenu-title {
  font-size: 16px;
}

.sclad-page__menu-item {
  width: 100%;
  height: 102px;
  padding: 20px;
  background: var(--surface-overlay);
  position: relative;
  z-index: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 13px;
  font-size: 16px;
  font-weight: 600;
  transition: all 0.2s ease;
  text-align: center;
  cursor: pointer;
  border-radius: 0;
  border: 0.5px solid var(--border-table);
  color: var(--text-secondary);
}

.sclad-page__menu-item:hover {
  background: var(--action-secondary-hover-bg, #f2f7ff);
  color: var(--text-primary);
  border: 0.5px solid var(--border-primary-color);
  border-top: 0.5px solid var(--border-color);
  border-bottom: 0.5px solid var(--border-color);
  border-left: 0.5px solid var(--border-color);
  border-right: none;
  color: var(--text-secondary);

  &:hover {
    background: var(--primary-hoverLight, #f2f7ff);
    color: var(--text-color);
    z-index: 1;
  }
}

.sclad-page__menu-item::after {
  content: '';
  position: absolute;
  inset: -0.5px;
  border: 0.5px solid transparent;
  border-radius: inherit;
  pointer-events: none;
}

.sclad-page__menu-item:hover::after {
  border-color: var(--border-primary-color);
}

.sclad-page__menu-group:not(:first-child) .sclad-page__menu-icon,
.sclad-page__menu-group:not(:first-child) .sclad-page__menu-icon:deep(*) {
  stroke-width: 2;
}

.sclad-page__menu-group:first-child .sclad-page__menu-item {
  border-top-left-radius: 15px;
  border-bottom-left-radius: 15px;
}

.sclad-page__menu-group:last-child .sclad-page__menu-item {
  border-right: 0.5px solid var(--border-color);
  border-top-right-radius: 15px;
  border-bottom-right-radius: 15px;
}

.sclad-page__menu-item_active {
  background: var(--action-secondary-hover-bg, #f2f7ff);
  color: var(--text-primary);
  border: 0.5px solid var(--border-primary-color);
}

.sclad-page__menu-item_alert {
  background: var(--table-surface-ban);
  border-color: var(--status-error);
  color: var(--text-primary);
}

.sclad-page__menu-item_alert:hover {
  background: var(--table-surface-ban);
  border-color: var(--status-error);
}
.sclad-page__menu-item_alert {
  background: var(--ban-color);
  color: var(--color-text);

  &:hover {
    background: var(--ban-color);
  }
}

.sclad-page__menu-item_alert:hover::after {
  border-color: var(--error-color);
}

.sclad-page__menu-item_alert.sclad-page__menu-item_active {
  background: var(--ban-color);
  z-index: 3;
}

.sclad-page__menu-item_alert.sclad-page__menu-item_active::after {
  border-color: var(--error-color);
}

.sclad-page__menu-item_active {
  color: var(--text-primary);
  background: var(--primary-hoverLight, #f2f7ff);
  z-index: 2;
}

.sclad-page__menu-item_active::after {
  border-color: var(--text-brand);
}

.sclad-page__submenu {
  width: min(500px, calc(100vw - 32px));
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 20px;
  border-radius: 18px;
  background: var(--surface-overlay);
  box-shadow: inset 0 0 0 1px var(--border-table, #e7ebf3);
}

.sclad-page__submenu_start {
  align-self: flex-start;
}

.sclad-page__submenu_center {
  align-self: center;
}

.sclad-page__submenu_end {
  align-self: flex-end;
}

.sclad-page .sclad-page__submenu-item {
  height: 75px;
  padding: 18px 20px;
  border-radius: 14px;
  border: 0.5px solid transparent;
  background: var(--surface-input-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: var(--text-primary);
  font-size: 15px;
  font-weight: 600;
  line-height: 1.25;
  transition: all 0.2s ease;
}

.sclad-page .sclad-page__submenu-item:hover {
  background: var(--action-secondary-hover-bg);
  border: 0.5px solid var(--border-primary-color);
}

.sclad-page__submenu-item-label {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.sclad-page__submenu-item-warning {
  flex-shrink: 0;
}

.sclad-page .sclad-page__submenu-item.sclad-page__submenu-item_alert {
  background: var(--table-surface-ban);
  border: 0.5px solid var(--status-error);
}

.sclad-page .sclad-page__submenu-item_alert:hover {
  background: var(--table-surface-ban);
  border-color: var(--status-error);
}

:is([data-theme='dark'], .theme-dark) .sclad-page__submenu-item_alert,
:is([data-theme='dark'], .theme-dark) .sclad-page__menu-item:hover,
:is([data-theme='dark'], .theme-dark) .sclad-page__menu-item_alert,
:is([data-theme='dark'], .theme-dark) .sclad-page__menu-item_active {
  color: var(--text-on-brand);
}
</style>
