<template>
  <nav class="menu">
    <custom-scrollbar
      :thumbwidth="4"
      :style="{ width: '230px', height: '90vh' }"
    >
      <ul class="menu__list">
        <li
          v-for="item in menuItems.filter(
            obj => !obj.accessKey || state.hasAccess(obj.accessKey, 'read')
          )"
          :key="item.path"
          :class="[
            'menu__list-item',
            { active: state.activePath === item.path }
          ]"
          @click="() => toRouter(item.path)"
        >
          <YIcon :class="['menu__list-icon']" :name="item.icon" />
          <span class="text-item">{{ $tt(item.label) }}</span>
        </li>
      </ul>
    </custom-scrollbar>
  </nav>
</template>

<script setup lang="ts">
import { useAuthStore } from '@/stores/auth';
import { computed, reactive, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';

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

const menuItems = [
  {
    path: '/',
    icon: 'mainPage',
    label: 'leftMenu.generalPage',
    accessKey: 'baseProduct'
  },
  {
    path: '/resultwork',
    icon: 'chartLine',
    label: 'leftMenu.results',
    accessKey: 'workResult'
  },
  {
    path: '/library',
    icon: 'bookOpen',
    label: 'leftMenu.library',
    accessKey: 'library'
  },
  {
    path: '/issues',
    icon: 'document',
    label: 'leftMenu.tasks',
    accessKey: 'issue'
  },
  {
    path: '/basedetals',
    icon: 'baseDetail',
    label: 'leftMenu.partsDatabase',
    accessKey: 'baseDetal'
  },
  {
    path: '/basematerial',
    icon: 'theDatabaseOfMaterials',
    label: 'leftMenu.material',
    accessKey: 'baseMaterial'
  },
  {
    path: '/basetools',
    icon: 'theBaseOfTheTool',
    label: 'leftMenu.equipment',
    accessKey: 'baseTools'
  },
  {
    path: '/baseequipment',
    icon: 'equipmentBase',
    label: 'leftMenu.base',
    accessKey: 'baseEquipment'
  },
  {
    path: '/inventary',
    icon: 'baseOfEquipmentAndInventory',
    label: 'leftMenu.machinery',
    accessKey: 'baseTech'
  },
  {
    path: '/baseprovider',
    icon: 'supplierDatabase',
    label: 'leftMenu.supplier',
    accessKey: 'baseProvider'
  },
  {
    path: '/basebuyer',
    icon: 'usersGroup',
    label: 'leftMenu.buyer',
    accessKey: 'baseBuyer'
  },
  {
    path: '/filebase',
    icon: 'fileDatabase',
    label: 'leftMenu.file',
    accessKey: 'baseFile'
  },
  {
    path: '/issueshipment',
    icon: 'shippingTasks',
    label: 'leftMenu.issueShipments',
    accessKey: 'issueShipments'
  },
  {
    path: '/sclad',
    icon: 'warehouse',
    label: 'leftMenu.warehouse',
    accessKey: 'sclad'
  },
  { path: '/production', icon: 'production', label: 'leftMenu.production' },
  {
    path: '/layot',
    icon: 'theComplaint',
    label: 'leftMenu.reclamation',
    accessKey: 'complaint'
  },
  {
    path: '/archive',
    icon: 'archive',
    label: 'leftMenu.archive',
    accessKey: 'archive'
  }
];

const toRouter = path => {
  state.activePath = path;
  router.push(path);
};
</script>

<style>
.scrollbar__wrapper {
  width: 225px;
}
.scrollbar__thumbPlaceholder--vertical {
  width: 4px;
  background-color: #ecf3ff;
  border-radius: 5px !important;
}
.scrollbar__thumb {
  background-color: #ecf3ff !important;
  border-radius: 5px !important;
}
.menu__list-icon--fix-position {
  margin-left: 4px;
  margin-top: 4px;
}
.menu__list-text {
  margin-left: -4px;
}
ul {
  margin: 0;
  padding-left: 8px;
}

.menu,
.menu__list-icon,
.menu__list-item {
  box-sizing: border-box;
}
.menu__list-icon {
  font-family: 'Inter', sans-serif;
  font-weight: 300;
  font-size: 14px;
  color: #121212;
}
.menu {
  color: #ececec;
  height: 100vh;
  overflow-y: auto;
  font-size: 12px;
  font-weight: bold;
  position: fixed;
  z-index: 10;
  top: 69px;
  width: 230px;
  background-color: #fff;
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* Internet Explorer 10+ */
  padding-top: 14px;
  transform: translateY(-1px);
}
.menu::-webkit-scrollbar {
  display: none; /* Скрывает скроллбар в Chrome, Safari и Opera */
}
.menu__list-item.active {
  background-color: #f2f7ff;
  position: relative;
}
/* показываем псевдоэлемент когда есть класс active */
.menu__list-item.active::before {
  content: '';
  position: absolute;
  left: -8px;
  height: 100%;
  width: 3px;
  border-radius: 0 5px 5px 0;
  background-color: #77a6ff;
}
.menu__list-item.active > span {
  color: #77a6ff;
}
.menu__list-item.active > svg {
  color: #77a6ff;
}
.menu__list {
  width: 213px;
  position: relative;
}
.menu__list-item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 213px;
  height: 38px;
  margin-bottom: 7px;
  cursor: pointer;
  position: relative;
  border-radius: 3px;
  padding: 0 4px;
  z-index: 20;
}
.menu__list-item:hover .menu__list-icon {
  color: #77a6ff;
}
.menu__list-item:hover {
  background-color: #f2f7ff;
}
.menu__list-item:hover::before {
  opacity: 1 !important;
  visibility: visible !important;
  display: block !important;
  z-index: 300;
  background-color: #77a6ff;
}
.menu__list-item:hover::before {
  content: '';
  position: absolute;
  left: -8px;
  height: 100%;
  width: 3px;
  border-radius: 0 5px 5px 0;
  background-color: #77a6ff;
  transition: opacity 0.3s linear;
  z-index: 99999;
}
.menu__list-item::after {
  content: '';
  position: absolute;
  width: 100%;
  height: 2px;
  background-color: #f8f9fd;
  bottom: -4px;
  left: 0;
}
.menu__list-item span {
  color: #282828;
  flex-grow: 1;
}
.menu__list-item:hover span {
  color: #77a6ff;
}

.menu__scroll {
  position: absolute;
  border-radius: 5px;
  width: 4px;
  height: 124px;
  top: 12px;
  right: 2px;
  background-color: #ecf3ff;
  opacity: 0;
  visibility: hidden;
  z-index: 100;
  transition: opacity 0.3s linear;
}
.menu:hover .menu__scroll {
  opacity: 1;
  visibility: visible;
}
.scrollbar__thumbPlaceholder--vertical {
  width: 4px !important;
  right: -5px !important;
}

.menu-yui-kit .switch-yui-kit-item {
  width: 100% !important;
}
</style>
