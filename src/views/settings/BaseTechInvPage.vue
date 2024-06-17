<template>
  <div class="main-dive">
    <h3>9. База непроизводственной техники и инвентаря (типы и подтипы)</h3>
    <div class="cont">
      <div class="cont scroll-table scrolls-type-490">
        <PaginationTable
          ref="typeInventarRef"
          :items="state.getTypeInventary"
          :count="state.getTypeInventaryCount"
          :subTypeId="state.subTypeId"
          :typeId="state.typeId"
          :title="'Тип'"
          :isTypeTable="true"
          :type="'typeInventary'"
          @paginationfunction="inventaryStore.fetchInventaryTypePagination"
          @unmount_clear_items="clearInventaryType"
          @clickItem="clickItem"
        />
      </div>
      <div class="btn-control">
        <button
          v-if="state.hasAcess"
          class="btn-add btn-small"
          @click="create('TYPE')"
        >
          Создать
        </button>
        <button class="btn-small" @click="edit('TYPE', 'edit')">
          Редактировать
        </button>
        <button class="btn-small" @click="remove('TYPE')">Удалить</button>
      </div>
    </div>
    <div class="cont">
      <div class="cont scroll-table scrolls-type-490">
        <PaginationTable
          ref="subtypeInventaryRef"
          :items="state.getSubtypeInventary"
          :count="state.getSubtypeInventaryCount"
          :subTypeId="state.subTypeId"
          :typeId="state.typeId"
          :title="'Подтип'"
          :type="'subtypeInventary'"
          @paginationfunction="inventaryStore.fetchInventarySubypePagination"
          @unmount_clear_items="clearInventarySubtype"
          @clickItem="clickItem"
        />
      </div>
      <div class="btn-control" v-if="state.hasAcess">
        <button class="btn-add btn-small" @click="create('PODTYPE')">
          Создать
        </button>
        <button class="btn-small" @click="edit('PODTYPE', 'edit')">
          Редактировать
        </button>
        <button class="btn-small" @click="remove('PODTYPE')">Удалить</button>
      </div>
    </div>
    <ModalAddEdit
      :key="state.keyModalInventary"
      v-if="state.showModalInventary"
      :parametrs="state.parametrs"
      @unmount="unmount"
    />
  </div>
</template>
<script setup>
import { random } from 'lodash';
import ModalAddEdit from '@/components/Inventary/ModalAddEdit';
import { showMessage } from '@/js';
import { computed, reactive, ref } from 'vue';
import { useAuthStore } from '@/stores/auth.ts';
import { useInventaryStore } from '@/stores/inventary';
import PaginationTable from '@/UI/PaginationTable.vue';

const inventaryStore = useInventaryStore();
const authStore = useAuthStore();
const state = reactive({
  keyModalInventary: random(1, 999),
  showModalInventary: false,
  inventaryT: null,
  inventaryPT: null,
  parametrs: null,
  loader: false,
  typeId: null,
  subTypeId: null,
  getTypeInventaryCount: computed(() => inventaryStore.getTypeInventaryCount),
  getSubtypeInventaryCount: computed(
    () => inventaryStore.getSubtypeInventaryCount
  ),
  getTypeInventary: computed(() => inventaryStore.getTypeInventary),
  getSubtypeInventary: computed(() => inventaryStore.getSubtypeInventary),
  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'settings',
      'changeEverything',
      'nonProductionEquipmentAndInventory',
      true
    )
  )
});
const subtypeInventaryRef = ref(null);
const typeInventarRef = ref(null);
const unmount = res => {
  if (!res) return 0;

  if (res.type == 'TYPE') {
    if (res.action == 'edit')
      inventaryStore.updateNewTInventary({
        id: state.inventaryT.id,
        name: res.name
      });
    if (res.action == 'create')
      inventaryStore.addNewTInventary({
        name: res.name
      });
  }
  if (res.type == 'PODTYPE') {
    if (res.action == 'create') {
      if (!state.inventaryT)
        return showMessage('', 'Сначала выберите тип', 'w');

      inventaryStore.addNewPTInventary({
        name: res.name,
        inventary_type_id: state.inventaryT.id
      });
    }
    if (res.action == 'edit')
      inventaryStore.updatePTInventary({
        id: state.inventaryPT.id,
        name: res.name
      });
  }
};
const clickItem = async (inventary, type) => {
  state.loader = true;

  if (type === 'typeInventary') {
    if (state.typeId === inventary.id) {
      state.typeId = null;
      state.subTypeId = null;
      subtypeInventaryRef.value.clearFilters();
      state.loader = false;
      return;
    }
    state.inventaryT = inventary;
    state.subTypeId = null;
    state.typeId = inventary.id;
  }

  if (type === 'subtypeInventary') {
    if (state.subTypeId === inventary.id) {
      state.subTypeId = null;
      state.loader = false;
      return;
    }
    state.inventaryPT = inventary;
    state.subTypeId = inventary.id;
  }

  state.loader = false;
};

const create = (inventary, type = 'create') => {
  if (inventary == 'PODTYPE') {
    if (!state.inventaryT) return 0;
    state.parametrs = { inventary, type, parent: state.inventaryT };
  }
  if (inventary == 'TYPE') state.parametrs = { inventary, type };

  state.keyModalInventary = random(2, 999);
  state.showModalInventary = true;
};

const edit = (inventary, type = 'edit') => {
  if (inventary == 'TYPE') {
    if (!state.inventaryT) return 0;
    state.parametrs = {
      inventary,
      type,
      data: { name: state.inventaryT.name }
    };
  }

  if (inventary == 'PODTYPE') {
    if (!state.inventaryPT) return 0;
    state.parametrs = {
      inventary,
      type,
      parent: state.inventaryT,
      data: { name: state.inventaryPT.name }
    };
  }
  state.keyModalInventary = random(2, 999);
  state.showModalInventary = true;
};
const clearInventaryType = () => {
  inventaryStore.clearInventaryType();
};
const clearInventarySubtype = () => {
  inventaryStore.clearInventarySubtype();
};
const remove = async type => {
  if (type == 'TYPE' && state.inventaryT)
    await inventaryStore.removeTInventary(state.inventaryT.id);
  if (type == 'PODTYPE' && state.inventaryPT)
    await inventaryStore.removePTInventary(state.inventaryPT.id);
};
</script>
