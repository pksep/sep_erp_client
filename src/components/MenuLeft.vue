<!-- @TODO разобраться с глоабльной переменной $tt. компилятор ts её не воспринимает -->
<template>
  <nav class="menu">
    <custom-scrollbar :style="{ width: '213px', height: '90vh' }">
      <ul class="menu__list">
        <li
          v-if="state.hasAcess('baseProduct', 'read')"
          class="menu__list-item"
          @click="
            e =>
              toRouter(
                '/product',
                (e.target as Element).closest('.menu__list-item')
              )
          "
        >
          <YIcon class="menu__list-icon" v-bind="{ name: 'mainPage' }" />
          <span class="text-item">{{ $tt('leftMenu.products') }}</span>
        </li>
        <li
          v-if="state.hasAcess('workResult', 'read')"
          class="menu__list-item"
          @click="
            e =>
              toRouter(
                '/resultwork',
                (e.target as Element).closest('.menu__list-item')
              )
          "
        >
          <YIcon class="menu__list-icon" v-bind="{ name: 'chartLine' }" />
          <span class="text-item">{{ $tt('leftMenu.results') }}</span>
        </li>
        <li
          v-if="state.hasAcess('library', 'read')"
          class="menu__list-item"
          @click="
            e =>
              toRouter(
                '/library',
                (e.target as Element).closest('.menu__list-item')
              )
          "
        >
          <YIcon class="menu__list-icon" v-bind="{ name: 'bookOpen' }" />
          <span class="text-item">{{ $tt('leftMenu.library') }}</span>
        </li>
        <li
          v-if="state.hasAcess('issue', 'read')"
          class="menu__list-item"
          @click="
            e =>
              toRouter(
                '/issues',
                (e.target as Element).closest('.menu__list-item')
              )
          "
        >
          <YIcon class="menu__list-icon" v-bind="{ name: 'document' }" />
          <span class="text-item">{{ $tt('leftMenu.tasks') }}</span>
        </li>
        <li
          v-if="state.hasAcess('baseDetal', 'read')"
          class="menu__list-item"
          @click="
            e =>
              toRouter(
                '/basedetals',
                (e.target as Element).closest('.menu__list-item')
              )
          "
        >
          <YIcon class="menu__list-icon" v-bind="{ name: 'baseDetail' }" />
          <span class="text-item">{{ $tt('leftMenu.partsDatabase') }}</span>
        </li>
        <li
          v-if="state.hasAcess('baseMaterial', 'read')"
          class="menu__list-item"
          @click="
            e =>
              toRouter(
                '/basematerial',
                (e.target as Element).closest('.menu__list-item')
              )
          "
        >
          <YIcon
            class="menu__list-icon"
            v-bind="{ name: 'theDatabaseOfMaterials' }"
          />
          <span class="text-item">{{ $tt('leftMenu.material') }}</span>
        </li>
        <li
          v-if="state.hasAcess('baseTools', 'read')"
          class="menu__list-item"
          @click="
            e =>
              toRouter(
                '/basetools',
                (e.target as Element).closest('.menu__list-item')
              )
          "
        >
          <YIcon
            class="menu__list-icon"
            v-bind="{ name: 'theBaseOfTheTool' }"
          />
          <span class="text-item">{{ $tt('leftMenu.equipment') }}</span>
        </li>
        <li
          v-if="state.hasAcess('baseEquipment', 'read')"
          class="menu__list-item"
          @click="
            e =>
              toRouter(
                '/baseequipment',
                (e.target as Element).closest('.menu__list-item')
              )
          "
        >
          <YIcon class="menu__list-icon" v-bind="{ name: 'equipmentBase' }" />
          <span class="text-item">{{ $tt('leftMenu.base') }}</span>
        </li>
        <li
          v-if="state.hasAcess('baseTech', 'read')"
          class="menu__list-item"
          @click="
            e =>
              toRouter(
                '/inventary',
                (e.target as Element).closest('.menu__list-item')
              )
          "
        >
          <YIcon
            class="menu__list-icon"
            v-bind="{ name: 'baseOfEquipmentAndInventory' }"
          />
          <span class="text-item">{{ $tt('leftMenu.machinery') }}</span>
        </li>
        <li
          v-if="state.hasAcess('baseProvider', 'read')"
          class="menu__list-item"
          @click="
            e =>
              toRouter(
                '/baseprovider',
                (e.target as Element).closest('.menu__list-item')
              )
          "
        >
          <YIcon
            class="menu__list-icon"
            v-bind="{ name: 'supplierDatabase' }"
          />
          <span class="text-item">{{ $tt('leftMenu.supplier') }}</span>
        </li>
        <li
          v-if="state.hasAcess('baseBuyer', 'read')"
          class="menu__list-item"
          @click="
            e =>
              toRouter(
                '/basebuyer',
                (e.target as Element).closest('.menu__list-item')
              )
          "
        >
          <YIcon class="menu__list-icon" v-bind="{ name: 'usersGroup' }" />
          <span class="text-item">{{ $tt('leftMenu.buyer') }}</span>
        </li>
        <li
          v-if="state.hasAcess('baseFile', 'read')"
          class="menu__list-item"
          @click="
            e =>
              toRouter(
                '/filebase',
                (e.target as Element).closest('.menu__list-item')
              )
          "
        >
          <YIcon class="menu__list-icon" v-bind="{ name: 'fileDatabase' }" />
          <span class="text-item">{{ $tt('leftMenu.file') }}</span>
        </li>
        <li
          v-if="state.hasAcess('issueShipments', 'read')"
          class="menu__list-item"
          @click="
            e =>
              toRouter(
                '/issueshipment',
                (e.target as Element).closest('.menu__list-item')
              )
          "
        >
          <YIcon class="menu__list-icon" v-bind="{ name: 'shippingTasks' }" />
          <span class="text-item">{{ $tt('leftMenu.issueShipments') }}</span>
        </li>
        <li
          v-if="state.hasAcess('sclad', 'read')"
          class="menu__list-item"
          @click="
            e =>
              toRouter(
                '/sclad',
                (e.target as Element).closest('.menu__list-item')
              )
          "
        >
          <YIcon class="menu__list-icon" v-bind="{ name: 'warehouse' }" />
          <span class="text-item">{{ $tt('leftMenu.warehouse') }}</span>
        </li>
        <li
          class="menu__list-item"
          @click="
            e =>
              toRouter(
                '/production',
                (e.target as Element).closest('.menu__list-item')
              )
          "
        >
          <YIcon class="menu__list-icon" v-bind="{ name: 'production' }" />
          <span class="text-item">{{ $tt('leftMenu.production') }}</span>
        </li>
        <li v-if="state.hasAcess('brak', 'read')" class="menu__list-item">
          <YIcon class="menu__list-icon" v-bind="{ name: 'marriage' }" />
          <span class="text-item">{{ $tt('leftMenu.scrap') }}</span>
        </li>
        <li v-if="state.hasAcess('trash', 'read')" class="menu__list-item">
          <YIcon class="menu__list-icon" v-bind="{ name: 'wastes' }" />
          <span class="text-item">{{ $tt('leftMenu.waste') }}</span>
        </li>
        <li v-if="state.hasAcess('writeOff', 'read')" class="menu__list-item">
          <YIcon class="menu__list-icon" v-bind="{ name: 'writeDowns' }" />
          <span class="text-item">{{ $tt('leftMenu.writeOff') }}</span>
        </li>
        <li v-if="state.hasAcess('raport', 'read')" class="menu__list-item">
          <YIcon class="menu__list-icon" v-bind="{ name: 'reports' }" />
          <span class="text-item">{{ $tt('leftMenu.reports') }}</span>
        </li>
        <li
          v-if="state.hasAcess('complaint', 'read')"
          class="menu__list-item"
          @click="
            e =>
              toRouter(
                '/layot',
                (e.target as Element).closest('.menu__list-item')
              )
          "
        >
          <YIcon class="menu__list-icon" v-bind="{ name: 'theComplaint' }" />
          <span>{{ $tt('leftMenu.reclamation') }}</span>
        </li>
        <li
          v-if="state.hasAcess('archive', 'read')"
          class="menu__list-item"
          @click="
            e =>
              toRouter(
                '/archive',
                (e.target as Element).closest('.menu__list-item')
              )
          "
        >
          <YIcon
            class="menu__list-icon menu__list-icon--fix-position"
            v-bind="{ name: 'archive' }"
          />
          <span class="menu__list-text">{{ $tt('leftMenu.archive') }}</span>
        </li>
        <!-- <li class="item-lu end-item">
        <span class="text-item"></span>
      </li> -->
      </ul>
    </custom-scrollbar>
    <!-- <div class="menu__scroll"></div> -->
  </nav>
</template>

<script setup lang="ts">
import { useAuthStore } from '@/stores/auth';
import { computed, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { eSelectSpan } from '@/utils/methods';

// const scroll = ref<{ scrollEl: HTMLDivElement }>();
// const handleClickScrollToTop = () => {
//   if (!scroll.value.scrollEl) return;
//   scroll.value.scrollEl.scrollTo({ top: 0, behavior: 'smooth' });
// };

const storeAuth = useAuthStore();
const router = useRouter();
const state = reactive({
  hasAcess: computed(() => storeAuth.hasRoleAccess),
  select_li: null
});
const handleClick = (element: Element) => {
  const activeElement = document.querySelector('.menu__list-item.active');
  if (activeElement) {
    activeElement.classList.remove('active');
  }
  // Добавить класс 'active' к текущему элементу
  element.classList.add('active');
};

const toRouter = (path, element) => {
  state.select_li = eSelectSpan(state.select_li, element, 'li_hover_select');
  router.push(path);

  handleClick(element);
};
</script>

<style>
.scrollbar__wrapper {
  width: 224px; 
}
.scrollbar__thumbPlaceholder--vertical {
  width: 4px;
  height: 124px;
}
.scrollbar__thumb {
  background-color: #ecf3ff !important;
  width: 4px !important;
}
.scrollbar__thumb--vertical {
  width: 39.667% !important;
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
  padding-left: 0px;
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
  z-index: 3;
  top: 80px;
  width: 230px;
  padding: 1px 10px 14px 5px;
  background-color: #fff;
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* Internet Explorer 10+ */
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
  left: -5px;
  height: 100%;
  width: 3px;
  border-radius: 0 5px 5px 0;
  background-color: #77a6ff;
  /* opacity: 1;
  visibility: visible; */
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
.menu__list-item::before {
  content: '';
  position: absolute;
  left: -5px;
  height: 100%;
  width: 3px;
  border-radius: 0 5px 5px 0;
  background-color: #77a6ff;
  opacity: 0;
  visibility: hidden;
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

/* старые стили */
/* .icon-li {
  width: 18px !important;
  height: 18px !important;
  padding-top: 8px;
  padding-bottom: 8px;
  margin-right: 5px;
} */

/* .item-lu {
  padding-left: 10px;
  padding-right: 10px;
  padding-top: 4px;
  padding-bottom: 4px;

  list-style-type: none;
  display: flex;
  align-items: center;
  cursor: pointer;
  border-bottom: 1px solid #545454c7;
} */

/* .item-lu:hover {
  background: #6a6a6a93;
}

.item-lu > span {
  width: 100%;
} */

/* .li_hover_select {
  background: #6a6a6a93;
  color: #00f08c;
} */

/* .nav-menu {
  background: #464646;
  color: #ececec;
  width: 200px;
  font-size: 12px;
  font-weight: bold;
  position: fixed;
  height: 100vh;
  z-index: 1;
  top:89px;
} */

/* .end-item {
  height: 70px;
  background: #00000066;
} */
</style>
