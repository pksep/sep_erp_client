<template>
  <div :class="classes">
    <ul class="menu-ul scroll">
      <li
        v-if="state.hasAcess('baseProduct', 'read')"
        class="item-lu"
        @click="e => toRouter('/product', e.target.closest('.item-lu'))"
      >
        <img src="@/assets/icons/Product.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.products') }}</span>
      </li>
      <li
        v-if="state.hasAcess('workResult', 'read')"
        class="item-lu"
        @click="e => toRouter('/resultwork', e.target.closest('.item-lu'))"
      >
        <img src="@/assets/icons/Results.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.results') }}</span>
      </li>
      <li
        v-if="state.hasAcess('library', 'read')"
        class="item-lu"
        @click="e => toRouter('/library', e.target.closest('.item-lu'))"
      >
        <img src="@/assets/icons/Library.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.library') }}</span>
      </li>
      <li
        v-if="state.hasAcess('issue', 'read')"
        class="item-lu"
        @click="e => toRouter('/issues', e.target.closest('.item-lu'))"
      >
        <img src="@/assets/icons/Personal.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.tasks') }}</span>
      </li>
      <li
        v-if="state.hasAcess('baseCbed', 'read')"
        class="item-lu"
        @click="e => toRouter('/cbed', e.target.closest('.item-lu'))"
      >
        <img
          src="@/assets/icons/AssemblyUnitsBase.png"
          alt=""
          class="icon-li"
        />
        <span class="text-item">{{ $tt('leftMenu.unitDatabase') }}</span>
      </li>
      <li
        v-if="state.hasAcess('baseDetal', 'read')"
        class="item-lu"
        @click="e => toRouter('/basedetals', e.target.closest('.item-lu'))"
      >
        <img src="@/assets/icons/PartsBase.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.partsDatabase') }}</span>
      </li>
      <li
        v-if="state.hasAcess('baseMaterial', 'read')"
        class="item-lu"
        @click="e => toRouter('/basematerial', e.target.closest('.item-lu'))"
      >
        <img src="@/assets/icons/MaterialsBase.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.material') }}</span>
      </li>
      <li
        v-if="state.hasAcess('baseTools', 'read')"
        class="item-lu"
        @click="e => toRouter('/basetools', e.target.closest('.item-lu'))"
      >
        <img src="@/assets/icons/ToolsBase.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.equipment') }}</span>
      </li>
      <li
        v-if="state.hasAcess('baseEquipment', 'read')"
        class="item-lu"
        @click="e => toRouter('/baseequipment', e.target.closest('.item-lu'))"
      >
        <img src="@/assets/icons/EquipmentBase.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.base') }}</span>
      </li>
      <li
        v-if="state.hasAcess('baseTech', 'read')"
        class="item-lu"
        @click="e => toRouter('/inventary', e.target.closest('.item-lu'))"
      >
        <img src="@/assets/icons/OperationsBase.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.machinery') }}</span>
      </li>
      <li
        v-if="state.hasAcess('baseProvider', 'read')"
        class="item-lu"
        @click="e => toRouter('/baseprovider', e.target.closest('.item-lu'))"
      >
        <img src="@/assets/icons/SuppliersBase.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.supplier') }}</span>
      </li>
      <li
        v-if="state.hasAcess('baseBuyer', 'read')"
        class="item-lu"
        @click="e => toRouter('/basebuyer', e.target.closest('.item-lu'))"
      >
        <img src="@/assets/icons/SuppliersBase.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.buyer') }}</span>
      </li>
      <li
        v-if="state.hasAcess('baseFile', 'read')"
        class="item-lu"
        @click="e => toRouter('/filebase', e.target.closest('.item-lu'))"
      >
        <img src="@/assets/icons/FilesBase.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.file') }}</span>
      </li>
      <li
        v-if="state.hasAcess('issueShipments', 'read')"
        class="item-lu"
        @click="e => toRouter('/issueshipment', e.target.closest('.item-lu'))"
      >
        <img src="@/assets/icons/Planning.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.issueShipments') }}</span>
      </li>
      <li
        v-if="state.hasAcess('sclad', 'read')"
        class="item-lu"
        @click="e => toRouter('/sclad', e.target.closest('.item-lu'))"
      >
        <img src="@/assets/icons/Warehouse.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.warehouse') }}</span>
      </li>
      <li
        class="item-lu"
        @click="e => toRouter('/production', e.target.closest('.item-lu'))"
      >
        <img src="@/assets/icons/Production.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.production') }}</span>
      </li>
      <li v-if="state.hasAcess('brak', 'read')" class="item-lu">
        <img src="@/assets/icons/Reject.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.scrap') }}</span>
      </li>
      <li v-if="state.hasAcess('trash', 'read')" class="item-lu">
        <img src="@/assets/icons/Recycle.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.waste') }}</span>
      </li>
      <li v-if="state.hasAcess('writeOff', 'read')" class="item-lu">
        <img src="@/assets/icons/Refusal.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.writeOff') }}</span>
      </li>
      <li v-if="state.hasAcess('raport', 'read')" class="item-lu">
        <img src="@/assets/icons/Reports.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.reports') }}</span>
      </li>
      <li
        v-if="state.hasAcess('complaint', 'read')"
        class="item-lu"
        @click="e => toRouter('/layot', e.target.closest('.item-lu'))"
      >
        <img src="@/assets/icons/Complaint.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.reclamation') }}</span>
      </li>
      <li
        v-if="state.hasAcess('archive', 'read')"
        class="item-lu"
        @click="e => toRouter('/archive', e.target.closest('.item-lu'))"
      >
        <img src="@/assets/icons/Archive.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.archive') }}</span>
      </li>
      <li class="item-lu end-item">
        <span class="text-item"></span>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { useGlobalStore } from '@/stores/global';
import { useAuthStore } from '@/stores/auth';
import { computed, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { eSelectSpan } from '../js/methods';

const storeAuth = useAuthStore();
const storeGlobal = useGlobalStore();

const router = useRouter();

const state = reactive({
  hasAcess: computed(() => storeAuth.hasRoleAccess),
  isShowMenuLocal: computed(() => storeGlobal.getIsShowAsideNavBar),
  isShowMenu: '',
  select_li: null
});

/**
 * @param path: string,
    @param element: HTMLElement
    }
 * @returns
 */

// Перенаправляет на путь с указанным компонентом
const toRouter = (path, element) => {
  state.select_li = eSelectSpan(state.select_li, element, 'li_hover_select');
  router.push(path);
};

// Вычисляет классы для навигационного меню
const classes = computed(() => ({
  'nav-menu': true,
  'close-menu': state.isShowMenuLocal == 'true'
}));

// Устанавливает состояние открытое\закрытое меню
const showAsideBarNavigation = () => {
  state.isShowMenu = state.isShowMenuLocal;
  storeGlobal.switchIsShowAsideNavBar(state.isShowMenuLocal);
};

// При монитровании компонента, устанавливает состояние для меню
onMounted(() => {
  showAsideBarNavigation();
});
</script>

<style lang="scss" scoped>
.nav-menu {
  background-color: $GREY-464646;
  color: $GREY-ECECEC;
  width: 200px;
  font-size: 12px;
  font-weight: bold;
  position: fixed;
  height: 100vh;
  z-index: 1;
  transition: 0.3s ease-in-out;

  &.close-menu {
    width: 100px;
  }
}

ul {
  padding-top: 10px;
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
  border-bottom: 1px solid $GREY-545454C7;
}

.item-lu:hover {
  background-color: $GREY-6A6A6A93;
}

.item-lu > span {
  width: 100%;
}

.li_hover_select {
  background-color: $GREY-6A6A6A93;
  color: $GREEN-00F08C;
}

.end-item {
  height: 70px;
  background-color: $BLACK;
}
</style>
