<template>
  <div class="nav-menu">
    <ul class="menu-ul scroll">
      <li
        v-if="hasRoleAcess('baseProduct', 'read')"
        class="item-lu"
        @click="(e) => toRouter('/product', e.target.closest('.item-lu'))"
      >
        <img src="@/assets/icons/Product.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.products') }}</span>
      </li>
      <li
        v-if="hasRoleAcess('workResult', 'read')"
        class="item-lu"
        @click="(e) => toRouter('/resultwork', e.target.closest('.item-lu'))"
      >
        <img src="@/assets/icons/Results.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.results') }}</span>
      </li>
      <li
        v-if="hasRoleAcess('library', 'read')"
        class="item-lu"
        @click="(e) => toRouter('/library', e.target.closest('.item-lu'))"
      >
        <img src="@/assets/icons/Library.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.library') }}</span>
      </li>
      <li
        v-if="hasRoleAcess('issue', 'read')"
        class="item-lu"
        @click="(e) => toRouter('/issues', e.target.closest('.item-lu'))"
      >
        <img src="@/assets/icons/Personal.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.tasks') }}</span>
      </li>
      <li
        v-if="hasRoleAcess('baseCbed', 'read')"
        class="item-lu"
        @click="(e) => toRouter('/cbed', e.target.closest('.item-lu'))"
      >
        <img
          src="@/assets/icons/AssemblyUnitsBase.png"
          alt=""
          class="icon-li"
        />
        <span class="text-item">{{ $tt('leftMenu.unitDatabase') }}</span>
      </li>
      <li
        v-if="hasRoleAcess('baseDetal', 'read')"
        class="item-lu"
        @click="(e) => toRouter('/basedetals', e.target.closest('.item-lu'))"
      >
        <img src="@/assets/icons/PartsBase.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.partsDatabase') }}</span>
      </li>
      <li
        v-if="hasRoleAcess('baseMaterial', 'read')"
        class="item-lu"
        @click="(e) => toRouter('/basematerial', e.target.closest('.item-lu'))"
      >
        <img src="@/assets/icons/MaterialsBase.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.material') }}</span>
      </li>
      <li
        v-if="hasRoleAcess('baseTools', 'read')"
        class="item-lu"
        @click="(e) => toRouter('/basetools', e.target.closest('.item-lu'))"
      >
        <img src="@/assets/icons/ToolsBase.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.equipment') }}</span>
      </li>
      <li
        v-if="hasRoleAcess('baseEquipment', 'read')"
        class="item-lu"
        @click="(e) => toRouter('/baseequipment', e.target.closest('.item-lu'))"
      >
        <img src="@/assets/icons/EquipmentBase.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.base') }}</span>
      </li>
      <li
        v-if="hasRoleAcess('baseTech', 'read')"
        class="item-lu"
        @click="(e) => toRouter('/inventary', e.target.closest('.item-lu'))"
      >
        <img src="@/assets/icons/OperationsBase.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.machinery') }}</span>
      </li>
      <li
        v-if="hasRoleAcess('baseProvider', 'read')"
        class="item-lu"
        @click="(e) => toRouter('/baseprovider', e.target.closest('.item-lu'))"
      >
        <img src="@/assets/icons/SuppliersBase.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.supplier') }}</span>
      </li>
      <li
        v-if="hasRoleAcess('baseBuyer', 'read')"
        class="item-lu"
        @click="(e) => toRouter('/basebuyer', e.target.closest('.item-lu'))"
      >
        <img src="@/assets/icons/SuppliersBase.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.buyer') }}</span>
      </li>
      <li
        v-if="hasRoleAcess('baseFile', 'read')"
        class="item-lu"
        @click="(e) => toRouter('/filebase', e.target.closest('.item-lu'))"
      >
        <img src="@/assets/icons/FilesBase.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.file') }}</span>
      </li>
      <li
        v-if="hasRoleAcess('issueShipments', 'read')"
        class="item-lu"
        @click="(e) => toRouter('/issueshipment', e.target.closest('.item-lu'))"
      >
        <img src="@/assets/icons/Planning.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.issueShipments') }}</span>
      </li>
      <li
        v-if="hasRoleAcess('sclad', 'read')"
        class="item-lu"
        @click="(e) => toRouter('/sclad', e.target.closest('.item-lu'))"
      >
        <img src="@/assets/icons/Warehouse.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.warehouse') }}</span>
      </li>
      <li
        v-if="hasRoleAcess('metalloworking', 'read')"
        class="item-lu"
        @click="
          (e) => toRouter('/metalloworking', e.target.closest('.item-lu'))
        "
      >
        <img src="@/assets/icons/Production.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.metalworking') }}</span>
      </li>
      <li
        v-if="hasRoleAcess('assembly', 'read')"
        class="item-lu"
        @click="(e) => toRouter('/assembly', e.target.closest('.item-lu'))"
      >
        <img src="@/assets/icons/Аssembly.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.assembly') }}</span>
      </li>
      <li v-if="hasRoleAcess('brak', 'read')" class="item-lu">
        <img src="@/assets/icons/Reject.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.scrap') }}</span>
      </li>
      <li v-if="hasRoleAcess('trash', 'read')" class="item-lu">
        <img src="@/assets/icons/Recycle.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.waste') }}</span>
      </li>
      <li v-if="hasRoleAcess('writeOff', 'read')" class="item-lu">
        <img src="@/assets/icons/Refusal.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.writeOff') }}</span>
      </li>
      <li v-if="hasRoleAcess('raport', 'read')" class="item-lu">
        <img src="@/assets/icons/Reports.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.reports') }}</span>
      </li>
      <li
        v-if="hasRoleAcess('complaint', 'read')"
        class="item-lu"
        @click="(e) => toRouter('/layot', e.target.closest('.item-lu'))"
      >
        <img src="@/assets/icons/Complaint.png" alt="" class="icon-li" />
        <span class="text-item">{{ $tt('leftMenu.reclamation') }}</span>
      </li>
      <li
        v-if="hasRoleAcess('archive', 'read')"
        class="item-lu"
        @click="(e) => toRouter('/archive', e.target.closest('.item-lu'))"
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

<script>
import { mapGetters } from 'vuex';
import { eSelectSpan } from '../js/methods';

export default {
  computed: mapGetters(['hasRoleAcess']),
  methods: {
    toRouter(path, element) {
      this.select_li = eSelectSpan(this.select_li, element, 'li_hover_select');

      this.$router.push(path);
    },
  },
};
</script>

<style>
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
  border-bottom: 1px solid #545454c7;
}

.item-lu:hover {
  background: #6a6a6a93;
}

.item-lu > span {
  width: 100%;
}

.li_hover_select {
  background: #6a6a6a93;
  color: #00f08c;
}

.nav-menu {
  background: #464646;
  color: #ececec;
  width: 200px;
  font-size: 12px;
  font-weight: bold;
  position: fixed;
  height: 100vh;
  z-index: 1;
}

ul {
  padding-top: 10px;
  padding-bottom: 50px;
  margin-top: 0px;
  height: 100%;
  overflow: auto;
  padding-left: 0px;
}

.end-item {
  height: 70px;
  background: #00000066;
}
</style>
