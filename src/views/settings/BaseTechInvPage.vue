<template>
  <div class="main-dive">
    <h3>9. База непроизводственной техники и инвентаря (типы и подтипы)</h3>
    <div class="cont">
      <div class="cont scroll-table scrolls-type-490">
        <DynamicComponentTable
          :title="'Тип'"
          :items="state.getTypeInventary"
          @search="searchT"
          @clickMat="clickTInventary"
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
        <DynamicComponentTable
          :title="'Подтип'"
          :items="state.getSubtypeInventary"
          :type="'PT'"
          @search="searchTP"
          @clickMat="clickPTInventary"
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
import DynamicComponentTable from '@/UI/DynamicComponentTable';
import ModalAddEdit from '@/components/Inventary/ModalAddEdit';
import { showMessage } from '@/js';
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth.ts';
import { useInventaryStore } from '@/stores/inventary';

const inventaryStore = useInventaryStore();
const authStore = useAuthStore();
const state = reactive({
  keyModalInventary: random(1, 999),
  showModalInventary: false,
  inventaryT: null,
  inventaryPT: null,
  parametrs: null,
  loader: false,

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

const searchT = val => {
  inventaryStore.searchTInventary(val);
};

const searchTP = val => {
  inventaryStore.searchPTInventary(val);
};

const clickTInventary = inventary => {
  if (state.inventaryT && state.inventaryT.id == inventary.id)
    return inventaryStore.resetFilterTInventary();
  state.inventaryT = inventary;
  inventaryStore.filterPTByTInvetary(inventary);
};

const clickPTInventary = inventary => {
  state.inventaryPT = inventary;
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

const remove = async type => {
  if (type == 'TYPE' && state.inventaryT)
    await inventaryStore.removeTInventary(state.inventaryT.id);
  if (type == 'PODTYPE' && state.inventaryPT)
    await inventaryStore.removePTInventary(state.inventaryPT.id);
};

onMounted(async () => {
  state.loader = true;
  await inventaryStore.fetchAllInventary();
  await inventaryStore.fetchAllPInventary();
  state.loader = false;
});
</script>
