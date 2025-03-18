<template>
  <nav class="menu" data-testid="LeftMenu">
    <ul class="menu__list" data-testid="LeftMenu-List">
      <template
        v-for="(item, inx) in menuItems.filter(
          obj => !obj.accessKey || state.hasAccess(obj.accessKey, 'read')
        )"
        :key="inx"
      >
        <li
          :class="[
            'menu__list-item',
            { active: state.activePath === item.path }
          ]"
          :data-testid="`LeftMenu-List-Item${inx}`"
          @click="() => toRouter(item.path)"
        >
          <YIcon
            :class="['menu__list-icon']"
            :name="item.icon"
            data-testid="LeftMenu-List-ItemIcon"
          />
          <span class="text-item" data-testid="LeftMenu-List-ItemText">{{
            $tt(item.label)
          }}</span>
        </li>
        <span
          v-if="inx !== menuItems.length - 1"
          class="menu__list-border"
          data-testid="LeftMenu-List-Border"
        ></span>
      </template>
    </ul>
  </nav>
</template>

<script setup lang="ts">
import { useAuthStore } from '@/stores/auth';
import { computed, reactive, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useMenuItems } from '@/extensions/items/use-menu-items';

const storeAuth = useAuthStore();
const router = useRouter();
const route = useRoute();

watch(
  () => route.path,
  (newPath: string) => {
    state.activePath = newPath;
  }
);

const state = reactive({
  hasAccess: computed(() => storeAuth.hasRoleAccess),
  activePath: route.path
});

const menuItems = useMenuItems;

const toRouter = path => {
  state.activePath = path;
  router.push(path);
};
</script>

<style>
.menu {
  height: 100vh;
  overflow-y: auto;
  font-size: 14px;
  position: fixed;
  top: 69px;
  width: 230px;
  background-color: var(--white);
  padding-top: 14px;
  z-index: 11;
}

ul.menu__list {
  display: grid;
  margin: 0;
  padding-left: 8px;
  gap: 4px;
  width: 213px;
  position: relative;
}

.menu__list-icon {
  grid-area: a;
  font-size: 14px;
  color: var(--text-black);
}

.menu__list-item.active {
  background-color: var(--blue9);
  position: relative;
}

.menu__list-item {
  --active: #77a6ff;
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  border-radius: 3px;
  padding: 7px 4px;
  z-index: 20;
}

.menu__list-item {
  &.active::before,
  &:hover::before {
    content: '';
    position: absolute;
    left: -8px;
    height: 100%;
    width: 3px;
    border-radius: 0 5px 5px 0;
    background-color: var(--active);
  }
}

.menu__list-item span.text-item {
  color: var(--text-black);
  font-size: 14px;
}

.menu__list-item.active > :is(span.text-item, svg.icon-yui-kit),
.menu__list-item:hover span.text-item {
  color: var(--active);
}

.menu__list-item:hover {
  background-color: #f2f7ff;
  & .menu__list-icon {
    color: var(--active);
  }
}

.menu__list-border {
  width: 100%;
  border-bottom: 0.5px solid var(--blue15);
  margin-top: -1px;
}
</style>
