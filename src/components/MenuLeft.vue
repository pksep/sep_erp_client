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
          v-if="state.hasAcess('workResult', 'read')"
          class="item-lu"
          @click="e => toRouter('/resultwork', e.target.closest('.item-lu'))"
        >
          <YIcon name="chartLine" />
          <span :class="classesLinksList">{{ $tt('leftMenu.results') }}</span>
        </li>
        <li
          v-if="state.hasAcess('library', 'read')"
          class="item-lu"
          @click="e => toRouter('/library', e.target.closest('.item-lu'))"
        >
          <YIcon name="bookOpen" />
          <span :class="classesLinksList">{{ $tt('leftMenu.library') }}</span>
        </li>
        <li
          v-if="state.hasAcess('issue', 'read')"
          class="item-lu"
          @click="e => toRouter('/issues', e.target.closest('.item-lu'))"
        >
          <YIcon name="document" viewBox="0 0 17 17" />
          <span :class="classesLinksList">{{ $tt('leftMenu.tasks') }}</span>
        </li>
        <li
          v-if="state.hasAcess('baseDetal', 'read')"
          class="item-lu"
          @click="e => toRouter('/basedetals', e.target.closest('.item-lu'))"
        >
          <YIcon name="baseDetail" />
          <span :class="classesLinksList">{{
            $tt('leftMenu.partsDatabase')
          }}</span>
        </li>
        <li
          v-if="state.hasAcess('baseMaterial', 'read')"
          class="item-lu"
          @click="e => toRouter('/basematerial', e.target.closest('.item-lu'))"
        >
          <YIcon name="theDatabaseOfMaterials" />
          <span :class="classesLinksList">{{ $tt('leftMenu.material') }}</span>
        </li>
        <li
          v-if="state.hasAcess('baseTools', 'read')"
          class="item-lu"
          @click="e => toRouter('/basetools', e.target.closest('.item-lu'))"
        >
          <YIcon name="theBaseOfTheTool" />
          <span :class="classesLinksList">{{ $tt('leftMenu.equipment') }}</span>
        </li>
        <li
          v-if="state.hasAcess('baseEquipment', 'read')"
          class="item-lu"
          @click="e => toRouter('/baseequipment', e.target.closest('.item-lu'))"
        >
          <YIcon name="equipmentBase" />
          <span :class="classesLinksList">{{ $tt('leftMenu.base') }}</span>
        </li>
        <li
          v-if="state.hasAcess('baseTech', 'read')"
          class="item-lu"
          @click="e => toRouter('/inventary', e.target.closest('.item-lu'))"
        >
          <YIcon name="baseOfEquipmentAndInventory" />
          <span :class="classesLinksList">{{ $tt('leftMenu.machinery') }}</span>
        </li>
        <li
          v-if="state.hasAcess('baseProvider', 'read')"
          class="item-lu"
          @click="e => toRouter('/baseprovider', e.target.closest('.item-lu'))"
        >
          <YIcon name="supplierDatabase" />
          <span :class="classesLinksList">{{ $tt('leftMenu.supplier') }}</span>
        </li>
        <li
          v-if="state.hasAcess('baseBuyer', 'read')"
          class="item-lu"
          @click="e => toRouter('/basebuyer', e.target.closest('.item-lu'))"
        >
          <YIcon name="usersGroup" />
          <span :class="classesLinksList">{{ $tt('leftMenu.buyer') }}</span>
        </li>
        <li
          v-if="state.hasAcess('baseFile', 'read')"
          class="item-lu"
          @click="e => toRouter('/filebase', e.target.closest('.item-lu'))"
        >
          <YIcon name="fileDatabase" />
          <span :class="classesLinksList">{{ $tt('leftMenu.file') }}</span>
        </li>
        <li
          v-if="state.hasAcess('issueShipments', 'read')"
          class="item-lu"
          @click="e => toRouter('/issueshipment', e.target.closest('.item-lu'))"
        >
          <YIcon name="shippingTasks" />
          <span :class="classesLinksList">{{
            $tt('leftMenu.issueShipments')
          }}</span>
        </li>
        <li
          v-if="state.hasAcess('sclad', 'read')"
          class="item-lu"
          @click="e => toRouter('/sclad', e.target.closest('.item-lu'))"
        >
          <YIcon name="warehouse" />
          <span :class="classesLinksList">{{ $tt('leftMenu.warehouse') }}</span>
        </li>
        <li
          class="item-lu"
          @click="e => toRouter('/production', e.target.closest('.item-lu'))"
        >
          <YIcon name="production" />
          <span :class="classesLinksList">{{
            $tt('leftMenu.production')
          }}</span>
        </li>
        <li v-if="state.hasAcess('brak', 'read')" class="item-lu">
          <YIcon name="marriage" />
          <span :class="classesLinksList">{{ $tt('leftMenu.scrap') }}</span>
        </li>
        <li v-if="state.hasAcess('trash', 'read')" class="item-lu">
          <YIcon name="wastes" />
          <span :class="classesLinksList">{{ $tt('leftMenu.waste') }}</span>
        </li>
        <li v-if="state.hasAcess('writeOff', 'read')" class="item-lu">
          <YIcon name="writeDowns" />
          <span :class="classesLinksList">{{ $tt('leftMenu.writeOff') }}</span>
        </li>
        <li v-if="state.hasAcess('raport', 'read')" class="item-lu">
          <YIcon name="reports" />
          <span :class="classesLinksList">{{ $tt('leftMenu.reports') }}</span>
        </li>
        <li
          v-if="state.hasAcess('complaint', 'read')"
          class="item-lu"
          @click="e => toRouter('/layot', e.target.closest('.item-lu'))"
        >
          <YIcon name="theComplaint" />
          <span :class="classesLinksList">{{
            $tt('leftMenu.reclamation')
          }}</span>
        </li>
        <li
          v-if="state.hasAcess('archive', 'read')"
          class="item-lu"
          @click="e => toRouter('/archive', e.target.closest('.item-lu'))"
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
import { eSelectSpan } from '../js/methods';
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

/**
 * @param path: string,
    @param element: HTMLElement
    }
 * @returns
 */

// Перенаправляет на путь с указанным компонентом
const toRouter = (path: string, element: HTMLLIElement): void => {
  state.select_li = eSelectSpan(state.select_li, element, 'li_hover_select');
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
  transition: 0.3s ease-in-out;
}

.nav-menu {
  background-color: $WHITE;
  color: $GREY-282828;
  max-width: 230px;
  width: fit-content;
  font-size: 12px;
  font-weight: bold;
  position: fixed;
  height: 100vh;
  z-index: 1;
  transition: 0.3s ease-in-out;
  box-shadow: 0 4px 10px 0 rgba(0, 0, 0, 0.05);
}

ul {
  padding-top: 30px;
  padding-bottom: 50px;
  margin-top: 0px;
  height: 100%;
  overflow: auto;
  padding-left: 0px;
}

.icon-li {
  width: 18px !important;
  height: 18px !important;
  padding-top: 8px;
  padding-bottom: 8px;
  margin-right: 5px;
}

.item-lu {
  padding-left: 10px;
  padding-right: 10px;
  padding-top: 4px;
  padding-bottom: 4px;

  list-style-type: none;
  display: flex;
  align-items: center;
  cursor: pointer;
  gap: 5px;

  font-size: 12px;
  line-height: 14px;
  font-weight: 300;
  position: relative;

  border-bottom: 1px solid $BLUE-D5E5FF;

  svg {
    flex-shrink: 0;
  }
}

.item-lu:hover {
  background-color: $BLUE-F2F7FF;
  color: $BLUE-77A6FF;

  &:before {
    display: block;
    position: absolute;
    content: '';
    left: 0;
    top: 0;
    height: 100%;
    width: 3px;
    background-color: $BLUE-77A6FF;
    border-radius: 0 5px 5px 0;
  }
}

.item-lu > span {
  width: 100%;
}

.li_hover_select {
  background-color: $BLUE-F2F7FF;
  color: $BLUE-77A6FF;

  &:before {
    display: block;
    position: absolute;
    content: '';
    left: 0;
    top: 0;
    height: 100%;
    width: 3px;
    background-color: $BLUE-77A6FF;
    border-radius: 0 5px 5px 0;
  }
}

.item-text.close-menu {
  display: none;
}
</style>
