<template>
  <div>
    <h3>2. {{ $t('views.settings.unitsOfMeasurement') }}</h3>
    <div class="cont">
      <table class="edizm-table" style="width: 400px">
        <thead>
          <tr>
            <th>Краткая запись</th>
            <th>Полная запись</th>
          </tr>
        </thead>
        <tbody v-for="type in state.allTypeEdizm" :key="type.id">
          <tr>
            <th colspan="2" scope="colgroup">
              {{ $tt('typeUnits', type.name) }}
            </th>
          </tr>
          <tr
            v-for="edizm in type.edizm"
            :key="edizm"
            @click="selectItems(edizm)"
            class="td-row"
          >
            <td>{{ $tt('unitDefignation', edizm.name) }}</td>
            <td>{{ $tt('unitDefignation', edizm.short_name) }}</td>
          </tr>
          <tr>
            <td>...</td>
            <td>...</td>
          </tr>
        </tbody>
      </table>

      <div v-if="true" class="btn-control">
        <button class="btn-add btn-small" @click="addEdizm('create')">
          Создать
        </button>
        <button class="btn-small" @click="addEdizm('edit')">
          Редактировать
        </button>
        <button class="btn-small" @click="delitEdizm">Удалить</button>
      </div>
    </div>
    <ModalAddEdizm
      @unmount="unmount"
      :parametrs="state.parametrs"
      v-if="state.showIs"
      :key="state.keyModals"
    />
    <Loader v-if="state.loader" />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import ModalAddEdizm from '@/components/Edizm/ModalAddEdizm';
import { computed, onMounted, reactive } from 'vue';
import { useEdizmStore } from '@/stores/edizm';

const edizmStore = useEdizmStore();
const state = reactive({
  typeapp: 'create',
  showIs: false,
  keyModals: random(20, 999),
  parametrs: {},
  itemsSelect: null,
  loader: false,

  allEdizm: computed(() => edizmStore.allEdizm),
  allTypeEdizm: computed(() => edizmStore.allTypeEdizm)
});

const unmount = async res => {
  if (!res) return 0;

  state.loader = true;
  if (res.type == 'create') {
    await edizmStore.createEdizm(res);
  }
  if (res.type == 'edit') {
    await edizmStore.fetchUpdateEdizm(res);
  }
  state.loader = false;
};

const addEdizm = tip => {
  state.keyModals = random(20, 999);
  state.showIs = true;

  if (tip == 'create') {
    state.parametrs = {
      type: tip,
      typeE: state.allTypeEdizm
    };
    return 0;
  }

  if (tip == 'edit' && state.itemsSelect) {
    state.parametrs = {
      type: tip,
      obj: state.itemsSelect
    };
  }
};

const selectItems = edizm => {
  state.itemsSelect = edizm;
};

const delitEdizm = async () => {
  if (!state.itemsSelect) return 0;
  state.loader = true;
  await edizmStore.removeEdizm(state.itemsSelect.id);
  state.loader = false;
};

onMounted(async () => {
  state.loader = true;
  await edizmStore.getAllTypeEdizm();
  state.loader = false;
});
</script>
<style>
.cont {
  width: max-content;
}
.edizm-table th {
  text-align: start;
}
.edizm-table {
  width: 400px;
}
</style>
