<template>
  <div
    class="menu-left"
    :style="{
      minWidth: state.widthMenuLeft + 'px'
    }"
  >
    <div :class="classes" ref="menuLeftRef">
      <ul class="menu-ul scroll">
        <li
          :class="classesLinksListItems"
          @click="e => toRouter('/', e.target.closest('.item-li'))"
        >
          <YIcon name="mainPage" />
          <span :class="classesLinksList">{{ $tt('leftMenu.mainPage') }}</span>
        </li>
        <li
          v-if="state.hasAcess('workResult', 'read')"
          :class="classesLinksListItems"
          @click="e => toRouter('/resultwork', e.target.closest('.item-li'))"
        >
          <YIcon name="chartLine" />
          <span :class="classesLinksList">{{ $tt('leftMenu.results') }}</span>
        </li>
        <li
          v-if="state.hasAcess('library', 'read')"
          :class="classesLinksListItems"
          @click="e => toRouter('/library', e.target.closest('.item-li'))"
        >
          <YIcon name="bookOpen" />
          <span :class="classesLinksList">{{ $tt('leftMenu.library') }}</span>
        </li>
        <li
          v-if="state.hasAcess('issue', 'read')"
          :class="classesLinksListItems"
          @click="e => toRouter('/issues', e.target.closest('.item-li'))"
        >
          <YIcon name="document" viewBox="0 0 17 17" />
          <span :class="classesLinksList">{{ $tt('leftMenu.tasks') }}</span>
        </li>
        <li
          v-if="state.hasAcess('baseDetal', 'read')"
          :class="classesLinksListItems"
          @click="e => toRouter('/basedetals', e.target.closest('.item-li'))"
        >
          <YIcon name="baseDetail" />
          <span :class="classesLinksList">{{
            $tt('leftMenu.partsDatabase')
          }}</span>
        </li>
        <li
          v-if="state.hasAcess('baseMaterial', 'read')"
          :class="classesLinksListItems"
          @click="e => toRouter('/basematerial', e.target.closest('.item-li'))"
        >
          <YIcon name="theDatabaseOfMaterials" />
          <span :class="classesLinksList">{{ $tt('leftMenu.material') }}</span>
        </li>
        <li
          v-if="state.hasAcess('baseTools', 'read')"
          :class="classesLinksListItems"
          @click="e => toRouter('/basetools', e.target.closest('.item-li'))"
        >
          <YIcon name="theBaseOfTheTool" />
          <span :class="classesLinksList">{{ $tt('leftMenu.equipment') }}</span>
        </li>
        <li
          v-if="state.hasAcess('baseEquipment', 'read')"
          :class="classesLinksListItems"
          @click="e => toRouter('/baseequipment', e.target.closest('.item-li'))"
        >
          <YIcon name="equipmentBase" />
          <span :class="classesLinksList">{{ $tt('leftMenu.base') }}</span>
        </li>
        <li
          v-if="state.hasAcess('baseTech', 'read')"
          :class="classesLinksListItems"
          @click="e => toRouter('/inventary', e.target.closest('.item-li'))"
        >
          <YIcon name="baseOfEquipmentAndInventory" />
          <span :class="classesLinksList">{{ $tt('leftMenu.machinery') }}</span>
        </li>
        <li
          v-if="state.hasAcess('baseProvider', 'read')"
          :class="classesLinksListItems"
          @click="e => toRouter('/baseprovider', e.target.closest('.item-li'))"
        >
          <YIcon name="supplierDatabase" />
          <span :class="classesLinksList">{{ $tt('leftMenu.supplier') }}</span>
        </li>
        <li
          v-if="state.hasAcess('baseBuyer', 'read')"
          :class="classesLinksListItems"
          @click="e => toRouter('/basebuyer', e.target.closest('.item-li'))"
        >
          <YIcon name="usersGroup" />
          <span :class="classesLinksList">{{ $tt('leftMenu.buyer') }}</span>
        </li>
        <li
          v-if="state.hasAcess('baseFile', 'read')"
          :class="classesLinksListItems"
          @click="e => toRouter('/filebase', e.target.closest('.item-li'))"
        >
          <YIcon name="fileDatabase" />
          <span :class="classesLinksList">{{ $tt('leftMenu.file') }}</span>
        </li>
        <li
          v-if="state.hasAcess('issueShipments', 'read')"
          :class="classesLinksListItems"
          @click="e => toRouter('/issueshipment', e.target.closest('.item-li'))"
        >
          <YIcon name="shippingTasks" />
          <span :class="classesLinksList">{{
            $tt('leftMenu.issueShipments')
          }}</span>
        </li>
        <li
          v-if="state.hasAcess('sclad', 'read')"
          :class="classesLinksListItems"
          @click="e => toRouter('/sclad', e.target.closest('.item-li'))"
        >
          <YIcon name="warehouse" />
          <span :class="classesLinksList">{{ $tt('leftMenu.warehouse') }}</span>
        </li>
        <li
          :class="classesLinksListItems"
          @click="e => toRouter('/production', e.target.closest('.item-li'))"
        >
          <YIcon name="production" />
          <span :class="classesLinksList">{{
            $tt('leftMenu.production')
          }}</span>
        </li>
        <li
          v-if="state.hasAcess('brak', 'read')"
          :class="classesLinksListItems"
        >
          <YIcon name="marriage" />
          <span :class="classesLinksList">{{ $tt('leftMenu.scrap') }}</span>
        </li>
        <li
          v-if="state.hasAcess('trash', 'read')"
          :class="classesLinksListItems"
        >
          <YIcon name="wastes" />
          <span :class="classesLinksList">{{ $tt('leftMenu.waste') }}</span>
        </li>
        <li
          v-if="state.hasAcess('writeOff', 'read')"
          :class="classesLinksListItems"
        >
          <YIcon name="writeDowns" />
          <span :class="classesLinksList">{{ $tt('leftMenu.writeOff') }}</span>
        </li>
        <li
          v-if="state.hasAcess('raport', 'read')"
          :class="classesLinksListItems"
        >
          <YIcon name="reports" />
          <span :class="classesLinksList">{{ $tt('leftMenu.reports') }}</span>
        </li>
        <li
          v-if="state.hasAcess('complaint', 'read')"
          :class="classesLinksListItems"
          @click="e => toRouter('/layot', e.target.closest('.item-li'))"
        >
          <YIcon name="theComplaint" />
          <span :class="classesLinksList">{{
            $tt('leftMenu.reclamation')
          }}</span>
        </li>
        <li
          v-if="state.hasAcess('archive', 'read')"
          :class="classesLinksListItems"
          @click="e => toRouter('/archive', e.target.closest('.item-li'))"
        >
          <YIcon name="archive" viewBox="0 0 20 18" style="padding-left: 2px" />
          <span :class="classesLinksList">{{ $tt('leftMenu.archive') }}</span>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useGlobalStore } from '@/stores/global';
import { useAuthStore } from '@/stores/auth';
import { computed, ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
// import { eSelectSpan } from '../js/methods';
import { useResizeObserver } from '@vueuse/core';

const storeAuth = useAuthStore();
const storeGlobal = useGlobalStore();

const router = useRouter();

const menuLeftRef = ref(null);

useResizeObserver(menuLeftRef, entries => {
  const entry = entries[0];
  const { width } = entry.contentRect;
  state.widthMenuLeft = width;
});

const state = reactive({
  hasAcess: computed(() => storeAuth.hasRoleAccess),
  isShowMenuLocal: computed(() => storeGlobal.getIsShowAsideNavBar),
  select_li: null,
  widthMenuLeft: 0
});

// Вычисляет классы для навигационного меню
const classes = computed(() => ({
  'nav-menu': true
}));

const classesLinksList = computed(() => ({
  'item-text': true,
  'close-menu': state.isShowMenuLocal == 'true'
}));

const classesLinksListItems = computed(() => ({
  'item-li': true
}));

/**
 * @param path: string,
    @param element: HTMLElement
    }
 * @returns
 */

const eSelectSpan = (e_last, e_now, class1, class2 = null) => {
  if (e_last && e_last?.classList) {
    e_last.classList.remove(class1);
    if (class2) e_last.classList.remove(class2);
  }
  e_last = e_now;
  if (e_last && e_last?.classList) {
    e_last.classList.add(class1);
    if (class2) e_last.classList.toggle(class2);
  }
  return e_last;
};

// Перенаправляет на путь с указанным компонентом
const toRouter = (path: string, element: HTMLLIElement): void => {
  if (state.widthMenuLeft < 100) {
    state.select_li = eSelectSpan(state.select_li, element, 'li_hover_select');
    if (state.select_li.classList.contains('item-li--line'))
      state.select_li.classList.remove('item-li--line');
  } else
    state.select_li = eSelectSpan(
      state.select_li,
      element,
      'li_hover_select',
      'item-li--line'
    );

  router.push(path);
};

// Устанавливает состояние открытое\закрытое меню
const showAsideBarNavigation = (): void => {
  storeGlobal.switchIsShowAsideNavBar(state.isShowMenuLocal);
};

// При монитровании компонента, устанавливает состояние для меню
onMounted(() => {
  showAsideBarNavigation();
  if (menuLeftRef.value) {
    state.widthMenuLeft = menuLeftRef.value.offsetWidth;
  }
});
</script>

<style lang="scss" scoped>
.menu-left {
  min-width: 40px;
  position: relative;
  display: block;
}

.nav-menu {
  background-color: $WHITE;
  color: $GREY-282828;
  max-width: 230px;
  width: fit-content;
  font-size: 12px;
  font-weight: bold;
  position: fixed;
  min-height: 100vh;
  z-index: 1;
  transition: 0.3s ease-in-out;
  box-shadow: 0 4px 10px 0 rgba(0, 0, 0, 0.05);
  padding-right: 2px;
}

ul {
  padding-top: 0px;
  padding-bottom: 50px;
  margin-top: 69px;
  overflow: auto;
  padding-left: 7px;
  padding-right: 10px;
  height: calc(100vh - 100px);

  &::-webkit-scrollbar {
    height: 4px;
    width: 4px;
  }

  &::-webkit-scrollbar-track {
    border-radius: 5px;
    background-color: $WHITE-F8F9FD;
  }

  &::-webkit-scrollbar-track:hover {
    background-color: $WHITE-F8F9FD;
  }

  &::-webkit-scrollbar-track:active {
    background-color: $WHITE-F8F9FD;
  }

  &::-webkit-scrollbar-thumb {
    border-radius: 5px;
    background-color: $BLUE-ECF3FF;
  }

  &::-webkit-scrollbar-thumb:hover {
    background-color: $BLUE-ECF3FF;
  }

  &::-webkit-scrollbar-thumb:active {
    background-color: $BLUE-ECF3FF;
  }
}

.icon-li {
  width: 18px !important;
  height: 18px !important;
  padding-top: 8px;
  padding-bottom: 8px;
  margin-right: 5px;
}

.item-li {
  padding: 7px 4px 7px 4px;
  min-width: 56px;
  margin-bottom: 4px;

  list-style-type: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  gap: 5px;

  font-size: 14px;
  line-height: 17px;
  font-weight: 300;
  position: relative;
  border-radius: 5px;

  &:after {
    content: '';
    position: absolute;
    bottom: -3px;
    width: 100%;
    height: 1px;
    background-color: $GREY-F8F9FD;
    display: block;
  }

  svg {
    flex-shrink: 0;
  }
}

.item-li:hover {
  background-color: $BLUE-F2F7FF;
  color: $BLUE-77A6FF;
}

.item-li--line {
  &:before {
    display: block;
    position: absolute;
    content: '';
    left: -7px;
    top: 0;
    height: 100%;
    width: 3px;
    background-color: $BLUE-77A6FF;
    border-radius: 0 5px 5px 0;
  }
}

.item-li > span {
  width: 100%;
}

.li_hover_select {
  background-color: $BLUE-F2F7FF;
  color: $BLUE-77A6FF;
}

.item-text.close-menu {
  display: none;
}
</style>
