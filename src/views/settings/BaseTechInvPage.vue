<template>
  <div class="main-dive">
    <h3>9. База непроизводственной техники и инвентаря (типы и подтипы)</h3>
    <div class="cont">
      <div class="cont scroll-table scrolls-type-490">
        <TableMaterial
          :title="'Тип'"
          :alltypeM="getTInventary"
          :type="'T'"
          @search="searchT"
          @clickMat="clickTInventary"
        />
      </div>
      <div class="btn-control">
        <button
          class="btn-add btn-small"
          @click="create('TYPE')"
          v-if="
            getRoleAccesses.accesses.settings.childrens.nonProductionEquipmentAndInventory
              .changeEverything ||
            getRoleAccesses.accesses.settings.childrens.nonProductionEquipmentAndInventory
              .changeYour
          "
        >
          Создать
        </button>
        <button
          class="btn-small"
          @click="edit('TYPE', 'edit')"
          v-if="
            getRoleAccesses.accesses.settings.childrens.nonProductionEquipmentAndInventory
              .changeEverything ||
            getRoleAccesses.accesses.settings.childrens.nonProductionEquipmentAndInventory
              .changeYour
          "
        >
          Редактировать
        </button>
        <button
          class="btn-small"
          @click="remove('TYPE')"
          v-if="
            getRoleAccesses.accesses.settings.childrens.nonProductionEquipmentAndInventory
              .changeEverything ||
            getRoleAccesses.accesses.settings.childrens.nonProductionEquipmentAndInventory
              .changeYour
          "
        >
          Удалить
        </button>
      </div>
    </div>
    <div class="cont">
      <div class="cont scroll-table scrolls-type-490">
        <TableMaterial
          :title="'Подтип'"
          :alltypeM="getPTInventary"
          :type="'PT'"
          @search="searchTP"
          @clickMat="clickPTInventary"
        />
      </div>
      <div class="btn-control">
        <button
          class="btn-add btn-small"
          @click="create('PODTYPE')"
          v-if="
            getRoleAccesses.accesses.settings.childrens.nonProductionEquipmentAndInventory
              .changeEverything ||
            getRoleAccesses.accesses.settings.childrens.nonProductionEquipmentAndInventory
              .changeYour
          "
        >
          Создать
        </button>
        <button
          class="btn-small"
          @click="edit('PODTYPE', 'edit')"
          v-if="
            getRoleAccesses.accesses.settings.childrens.nonProductionEquipmentAndInventory
              .changeEverything ||
            getRoleAccesses.accesses.settings.childrens.nonProductionEquipmentAndInventory
              .changeYour
          "
        >
          Редактировать
        </button>
        <button
          class="btn-small"
          @click="remove('PODTYPE')"
          v-if="
            getRoleAccesses.accesses.settings.childrens.nonProductionEquipmentAndInventory
              .changeEverything ||
            getRoleAccesses.accesses.settings.childrens.nonProductionEquipmentAndInventory
              .changeYour
          "
        >
          Удалить
        </button>
      </div>
    </div>
    <AddEditInventary
      :key="keyModalInventary"
      v-if="showModalInventary"
      :parametrs="parametrs"
      @unmount="unmount"
    />
  </div>
</template>
<script>
import { random } from 'lodash';
import { mapGetters, mapActions, mapMutations } from 'vuex';
import TableMaterial from '@/components/Materials/TableMaterial';
import AddEditInventary from '@/components/Inventary/AddEditModal';

export default {
  data() {
    return {
      keyModalInventary: random(1, 999),
      showModalInventary: false,
      inventaryT: null,
      inventaryPT: null,
      parametrs: null,
    };
  },
  components: { TableMaterial, AddEditInventary },
  computed: mapGetters(['getRoleAccesses', 'getTInventary', 'getPTInventary']),
  methods: {
    ...mapActions([
      'addNewTInventary',
      'fetchAllInventary',
      'updateNewTInventary',
      'removeTInventary',
      'addNewPTInventary',
      'updatePTInventary',
      'fetchAllPInventary',
      'removePTInventary',
    ]),
    ...mapMutations([
      'filterPTByTInvetary',
      'resetFilterTInventary',
      'searchTInventary',
      'searchPTInventary',
    ]),
    unmount(res) {
      if (!res) return 0;

      if (res.type == 'TYPE') {
        if (res.action == 'edit')
          this.updateNewTInventary({
            id: this.inventaryT.id,
            name: res.name,
          });
        if (res.action == 'create')
          this.addNewTInventary({
            name: res.name,
          });
      }
      if (res.type == 'PODTYPE') {
        if (res.action == 'create') {
          if (!this.inventaryT) return 0;
          this.addNewPTInventary({
            name: res.name,
            inventary_type_id: this.inventaryT.id,
          });
        }
        if (res.action == 'edit')
          this.updatePTInventary({ id: this.inventaryPT.id, name: res.name });
      }
    },
    searchT(val) {
      this.searchTInventary(val);
    },
    searchTP(val) {
      this.searchPTInventary(val);
    },
    clickTInventary(inventary) {
      if (this.inventaryT && this.inventaryT.id == inventary.id)
        return this.resetFilterTInventary();
      this.inventaryT = inventary;
      this.filterPTByTInvetary(inventary);
    },
    clickPTInventary(inventary) {
      this.inventaryPT = inventary;
    },
    create(inventary, type = 'create') {
      if (inventary == 'PODTYPE') {
        if (!this.inventaryT) return 0;
        this.parametrs = { inventary, type, parent: this.inventaryT };
      }
      if (inventary == 'TYPE') this.parametrs = { inventary, type };

      this.keyModalInventary = random(2, 999);
      this.showModalInventary = true;
    },
    edit(inventary, type = 'edit') {
      if (inventary == 'TYPE') {
        if (!this.inventaryT) return 0;
        this.parametrs = {
          inventary,
          type,
          data: { name: this.inventaryT.name },
        };
      }

      if (inventary == 'PODTYPE') {
        if (!this.inventaryPT) return 0;
        this.parametrs = {
          inventary,
          type,
          parent: this.inventaryT,
          data: { name: this.inventaryPT.name },
        };
      }
      this.keyModalInventary = random(2, 999);
      this.showModalInventary = true;
    },
    remove(type) {
      if (type == 'TYPE' && this.inventaryT)
        this.removeTInventary(this.inventaryT.id);
      if (type == 'PODTYPE' && this.inventaryPT)
        this.removePTInventary(this.inventaryPT.id);
    },
  },
  async mounted() {
    this.loader = true;
    await this.fetchAllInventary();
    await this.fetchAllPInventary();
    this.loader = false;
  },
};
</script>
