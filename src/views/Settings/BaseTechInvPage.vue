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
          title="Тип"
          isTypeTable
          :type="PaginationTableTypes.type"
          @pagination-function="inventaryStore.fetchInventaryTypePagination"
          @unmount-clear-items="clearInventaryType"
          @change="clickItem"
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
      <div class="cont scroll-table scrolls-type-490 ml-10">
        <PaginationTable
          ref="subtypeInventaryRef"
          title="Подтип"
          :items="state.getSubtypeInventary"
          :count="state.getSubtypeInventaryCount"
          :subTypeId="state.subTypeId"
          :typeId="state.typeId"
          :type="PaginationTableTypes.subtype"
          @pagination-function="inventaryStore.fetchInventarySubypePagination"
          @unmount-clear-items="clearInventarySubtype"
          @change="clickItem"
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
<script setup lang="ts">
import { random } from 'lodash';
import ModalAddEdit from '@/components/Inventary/ModalAddEdit';
import { showMessage } from '@/utils';
import { computed, reactive, ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useInventaryStore } from '@/stores/inventary';
import PaginationTable from '@/UI/PaginationTable';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';

const inventaryStore = useInventaryStore();
const authStore = useAuthStore();
const state = reactive({
  keyModalInventary: random(1, 999),
  showModalInventary: false,
  inventaryType: null,
  inventarySubtype: null,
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
        id: state.typeId,
        name: res.name
      });
    if (res.action == 'create')
      inventaryStore.addNewTInventary({
        name: res.name
      });
  }
  if (res.type == 'PODTYPE') {
    if (res.action == 'create') {
      if (!state.inventaryType)
        return showMessage('', 'Сначала выберите тип', 'w');

      inventaryStore.addNewPTInventary({
        name: res.name,
        inventary_type_id: state.typeId
      });
    }
    if (res.action == 'edit')
      inventaryStore.updatePTInventary({
        id: state.subTypeId,
        name: res.name
      });
  }
};
const clickItem = async (parametrs: { id: number; type: string }) => {
  state.loader = true;

  if (parametrs.type === PaginationTableTypes.type) {
    if (state.typeId === parametrs.id) {
      state.typeId = null;
      state.inventaryType = null;
    } else {
      state.typeId = parametrs.id;
      state.inventaryType = await inventaryStore.getOneInventaryType(
        state.typeId
      );
    }
    subtypeInventaryRef.value.clearFilters();
    state.subTypeId = null;
  }

  if (parametrs.type === PaginationTableTypes.subtype) {
    if (state.subTypeId === parametrs.id) {
      state.subTypeId = null;
    } else {
      state.subTypeId = parametrs.id;
      state.inventarySubtype = await inventaryStore.getOneInventarySubType(
        state.subTypeId
      );
    }
  }

  state.loader = false;
};

const create = (inventary, type = 'create') => {
  if (inventary == 'PODTYPE') {
    if (!state.inventaryType) return 0;
    state.parametrs = { inventary, type, parent: state.inventaryType };
  }
  if (inventary == 'TYPE') state.parametrs = { inventary, type };

  state.keyModalInventary = random(2, 999);
  state.showModalInventary = true;
};

const edit = async (inventary, type = 'edit') => {
  if (inventary == 'TYPE') {
    if (!state.inventaryType) return 0;
    state.parametrs = {
      inventary,
      type,
      data: { name: state.inventaryType.name }
    };
  }

  if (inventary == 'PODTYPE') {
    if (!state.inventarySubtype) return 0;
    state.parametrs = {
      inventary,
      type,
      parent: state.inventaryType,
      data: { name: state.inventarySubtype.name }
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
  if (type == 'TYPE' && state.typeId)
    await inventaryStore.removeTInventary(state.typeId);
  if (type == 'PODTYPE' && state.subTypeId)
    await inventaryStore.removePTInventary(state.subTypeId);
};
</script>

<style scoped>
.ml-10 {
  margin-left: 10px;
}
</style>
