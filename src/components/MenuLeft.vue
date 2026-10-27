<template>
  <nav
    data-testid="LeftMenu"
    data-tour-id="MenuLeft-Navigation"
    :class="{ menu: true, menu__collapsed: state.isCollapsed }"
  >
    <div class="menu__top" data-testid="Header-Logotype">
      <div class="logo__cont" data-testid="Header-Logotype-Click">
        <router-link class="relative" to="/">
          <SantaHat is-small />
          <img
            v-if="state.isCollapsed"
            alt="logo"
            data-testid="Header-Logotype-Image"
            src="@/assets/img/logo-mini.svg"
          />
          <img
            v-else
            alt="logo"
            data-testid="Header-Logotype-Image"
            src="@/assets/img/logo.svg"
          />
        </router-link>
      </div>

      <div
        class="menu__collapse-button center_block"
        @click="globalStore.toggleMenu"
      >
        <YIcon
          :name="state.isCollapsed ? 'chevron-right' : 'chevron-left'"
          :width="16"
        />
      </div>
    </div>

    <ul class="menu__list" data-testid="LeftMenu-List">
      <MenuSection
        v-for="section in menuSections"
        :key="section.label"
        :collapsed="state.isCollapsed"
        :section-key="section.label"
        :title="$tt(section.label)"
        :user-id="authStore.getAuth?.id ?? null"
      >
        <li v-for="{ item, index } in section.items" :key="item.name">
          <router-link
            custom
            :to="{ name: item.name }"
            v-slot="{ href, navigate, isActive, isExactActive }"
          >
            <a
              class="menu__link"
              :aria-disabled="!canOpen(item)"
              :class="{
                'menu__list-item_active':
                  item.name === 'main' ? isExactActive : isActive,
                menu__link_disabled: !canOpen(item)
              }"
              :href="canOpen(item) ? href : undefined"
              :tabindex="canOpen(item) ? 0 : -1"
              @click="event => handleMenuClick(event, navigate, item)"
            >
              <div
                class="menu__list-item"
                :data-testid="`LeftMenu-List-Item${index}`"
              >
                <YTooltip
                  class="center_block"
                  hint-class="menu__list-item__tooltip"
                  position="left-center"
                  type="white"
                  :hint="canOpen(item) ? $tt(item.label) : 'Недостаточно прав'"
                  :is-can-show="state.isCollapsed || !canOpen(item)"
                >
                  <svg
                    v-if="item.name === 'calendar'"
                    class="menu__list-icon menu__list-calendar-icon icon-yui-kit"
                    data-testid="LeftMenu-List-ItemIcon"
                    fill="none"
                    height="24"
                    viewBox="0 0 24 24"
                    width="24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M19 5H5C3.89543 5 3 5.79594 3 6.77778V19.2222C3 20.2041 3.89543 21 5 21H19C20.1046 21 21 20.2041 21 19.2222V6.77778C21 5.79594 20.1046 5 19 5Z"
                      stroke="currentColor"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                    <path
                      d="M16 3V7"
                      stroke="currentColor"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                    <path
                      d="M8 3V7"
                      stroke="currentColor"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                    <path
                      d="M3 11H21"
                      stroke="currentColor"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                  <svg
                    v-else-if="item.name === 'time-tracking'"
                    aria-hidden="true"
                    class="menu__list-icon icon-yui-kit"
                    data-testid="LeftMenu-List-ItemIcon"
                    fill="none"
                    height="24"
                    viewBox="0 0 24 24"
                    width="24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="7.5"
                      stroke="currentColor"
                      stroke-width="0.9"
                    />
                    <path
                      d="M12 7.5V12L15 13.5"
                      stroke="currentColor"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="0.9"
                    />
                  </svg>
                  <svg
                    v-else-if="item.name === 'production-model'"
                    aria-hidden="true"
                    class="menu__list-icon icon-yui-kit"
                    data-testid="LeftMenu-List-ItemIcon"
                    fill="none"
                    height="24"
                    viewBox="0 0 24 24"
                    width="24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M4.25445 20.2456C4.50889 20.5 4.91792 20.5 5.73684 20.5H14.4211C15.24 20.5 15.649 20.5 15.9034 20.2456M4.25445 20.2456C4 19.9911 4 19.5821 4 18.7632V10.0789C4 9.26003 4 8.851 4.25445 8.59655M4.25445 20.2456L9.46497 15.035M15.9034 20.2456C16.1579 19.9911 16.1579 19.5821 16.1579 18.7632V10.0789C16.1579 9.26003 16.1579 8.851 15.9034 8.59655M15.9034 20.2456L20.2456 15.9034C20.5 15.649 20.5 15.24 20.5 14.4211V5.73684C20.5 4.91792 20.5 4.50889 20.2456 4.25445M4.25445 8.59655C4.50889 8.34211 4.91792 8.34211 5.73684 8.34211H14.4211C15.24 8.34211 15.649 8.34211 15.9034 8.59655M4.25445 8.59655L8.59655 4.25445C8.851 4 9.26003 4 10.0789 4H18.7632C19.5821 4 19.9911 4 20.2456 4.25445M9.46497 15.035C9.71942 15.2895 10.1284 15.2895 10.9474 15.2895H13.9868M9.46497 15.035C9.21053 14.7806 9.21053 14.3716 9.21053 13.5526V10.9474M15.9034 8.59655L20.2456 4.25445"
                      stroke="currentColor"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="0.868421"
                    />
                  </svg>
                  <YIcon
                    v-else
                    data-testid="LeftMenu-List-ItemIcon"
                    :class="[
                      'menu__list-icon',
                      {
                        'menu__list-icon--knowledge-base':
                          item.name === 'knowledge-base'
                      }
                    ]"
                    :height="item.name === 'knowledge-base' ? 20 : 24"
                    :name="item.icon"
                    :width="item.name === 'knowledge-base' ? 20 : 24"
                  />
                </YTooltip>

                <ActivityCounter
                  v-if="
                    item.name === 'projects' &&
                    state.isCollapsed &&
                    canOpen(item)
                  "
                  class="menu__projects-counter--collapsed"
                  :count="activityStore.counts.total"
                />

                <span class="text-item" data-testid="LeftMenu-List-ItemText">
                  <span class="menu__list-label">
                    <span>{{ $tt(item.label) }}</span>
                    <ActivityCounter
                      v-if="
                        item.name === 'projects' &&
                        !state.isCollapsed &&
                        canOpen(item)
                      "
                      :count="activityStore.counts.total"
                    />
                    <YBadges
                      v-if="
                        ['calendar', 'production-model'].includes(item.name) &&
                        !state.isCollapsed
                      "
                      class="menu__beta-badge"
                      text="BETA"
                      type="blue"
                      disabled
                    />
                  </span>
                </span>
              </div>
            </a>
          </router-link>
        </li>
      </MenuSection>
    </ul>
  </nav>
</template>

<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useMenuItems } from '@/extensions/items/use-menu-items';
import type { IMenuItem } from '@/extensions/items/interface/menu-item.interface';
import type { IMenuLeftProps } from '@/components/interface/menu-left.interface';
import type { IMenuSection } from '@/components/interface/menu-section.interface';
import MenuSection from '@/components/MenuSection.vue';
import { useAuthStore } from '@/stores/auth';
import { useGlobalStore } from '@/stores/global';
import SantaHat from '@/UI/Holidays/SantaHat.vue';
import { usePermissionsStore } from '@/stores/permissions';
import ActivityCounter from '@/views/TaskBoard/ActivityCounter.vue';
import { useTaskActivityStore } from '@/stores/task-activity';
import { useTaskActivityConnection } from '@/views/TaskBoard/composables/useTaskActivityConnection';

const activityStore = useTaskActivityStore();
useTaskActivityConnection();

const permissionsStore = usePermissionsStore();
const authStore = useAuthStore();

/** Собирает секции из текущего порядка ссылок с индексами массива меню. */
const buildMenuSections = (): IMenuSection[] => {
  const sections: IMenuSection[] = [];

  // Пустое имя в массиве обозначает начало следующей секции.
  useMenuItems.forEach((item, index) => {
    if (!item.name) {
      sections.push({ label: item.label, items: [] });
      return;
    }

    // Индекс массива используется в существующем формате testid ссылок.
    sections[sections.length - 1]?.items.push({ item, index });
  });

  return sections;
};

const menuSections = buildMenuSections();
const globalStore = useGlobalStore();

withDefaults(defineProps<IMenuLeftProps>(), {
  activeMenu: '/'
});

const state = reactive({
  isCollapsed: computed(() => globalStore.getCollapsedMenu)
});

/** Проверяет разрешение пункта меню по нормализованной матрице. */
const canOpen = (item: IMenuItem): boolean => {
  // Непокрытый пункт остаётся доступным по правилу совместимости.
  return permissionsStore.canRequirement(item.permission);
};

/** Не позволяет отключённому пункту выполнить переход. */
const handleMenuClick = (
  event: MouseEvent,
  navigate: (event?: MouseEvent) => void,
  item: IMenuItem
): void => {
  if (!canOpen(item)) {
    event.preventDefault();
    event.stopPropagation();
    return;
  }

  navigate(event);
};
</script>

<style scoped>
.logo__cont {
  min-width: 230px;
  display: flex;
  align-items: center;
  padding-left: 20px;
  height: 68px;
}

.menu {
  --active: var(--text-menu);
  height: 100vh;
  font-size: 14px;
  position: fixed;
  top: 0;
  width: 230px;
  background-color: var(--surface-input-primary);
  z-index: 11;
  box-shadow: 0 4px 9.8px 0 #0000000d;
  transition: all 0.3s;
}

ul.menu__list {
  display: grid;
  margin: 0;
  padding-inline: 7px;
  gap: 6px;
  width: 230px;
  position: relative;
  max-height: calc(100vh - 80px);
  overflow-y: auto;
  list-style: none;
}

.menu__list-icon {
  grid-area: a;
  font-size: 14px;
  color: var(--text-primary);
  transition: all 0.3s ease;
  flex-shrink: 0;
}

.menu__link {
  display: block;
}

.menu__link_disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.menu__link_disabled .menu__list-item {
  cursor: not-allowed;
}

.menu__list-icon--knowledge-base {
  margin-inline: 2px;
}

/* При размере 20px и viewBox 24 линия 1.2 совпадает с линией 1px соседних иконок. */
.menu__list-icon--knowledge-base :deep(path) {
  stroke-width: 1.2;
}

.menu__list-item_active {
  background-color: var(--action-secondary-hover-bg);
  position: relative;
  border-radius: 5px;
  transition: all 0.3s ease;
}

.menu__list-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  border-radius: 5px;
  padding: 2px 8px;
  padding-inline-start: 12px;
  z-index: 20;
  transition: all 0.3s ease;
}

.menu__list-item_active .menu__list-icon {
  color: var(--text-brand);
}

.menu__list-item_active .menu__list-item,
.menu__list-item:hover {
  &::before {
    content: '';
    position: absolute;
    left: 0;
    height: 16px;
    width: 4px;
    border-radius: 5px;
    background-color: var(--text-brand);
  }
}

.menu__list-item span.text-item {
  overflow: hidden;
  color: var(--text-primary);
  transition: all 0.3s ease;
  font-size: 14px;
}

.menu__list-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.menu__beta-badge {
  flex-shrink: 0;
}

.menu__projects-counter--collapsed {
  position: absolute;
  top: 0;
  right: 0;
  z-index: 1;
}

.menu__list-item_active :is(span.text-item),
.menu__list-item:hover span.text-item {
  color: var(--active);
}

.menu__list-item:hover {
  background-color: var(--action-secondary-hover-bg);
}

.menu__collapse-button {
  position: absolute;
  right: -12px;
  top: 22px;
  width: 24px;
  height: 24px;
  box-shadow: 0 0 22px 0 #00000012;
  border-radius: 50%;
  background-color: var(--surface-overlay);
  color: var(--text-primary);
  cursor: pointer;
  transition: all 0.3s ease;
}

.menu__collapsed {
  width: 60px;

  & .logo__cont {
    padding-left: 16px;
  }

  & ul.menu__list {
    padding-inline: 4px;
    justify-items: center;
    width: 60px;
  }

  & .menu__list-item_active .menu__list-item,
  & .menu__list-item:hover {
    &::before {
      background-color: transparent;
    }
  }

  .menu__list-item {
    gap: 0;
    width: 44px;
    overflow: hidden;
    padding-inline: 10px;
  }

  .text-item {
    min-width: 142px;
    opacity: 0;
  }
}

.center_block {
  display: inline-flex !important;
}

:global(.menu__list-item__tooltip) {
  margin-left: 18px;
}
</style>
