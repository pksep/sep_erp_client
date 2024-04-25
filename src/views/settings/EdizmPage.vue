<template>
  <div>
    <h3>2. {{ $t('views.settings.unitsOfMeasurement') }}</h3>
    <div class="cont">
      <table class="edizm-table" style="width: 400px">
        <tr>
          <th>Краткая запись</th>
          <th>Полная запись</th>
        </tr>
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

      <div v-if="false" class="btn-control">
        <button class="btn-add btn-small" @click="addEdizm('create')">
          Создать
        </button>
        <button class="btn-small" @click="addEdizm('edit')">
          Редактировать
        </button>
        <button class="btn-small" @click="delitEdizm">Удалить</button>
      </div>
    </div>
    <AddEdizm
      @unmount="unmount"
      :parametrs="state.parametrs"
      v-if="state.showIs"
      :key="state.keyModals"
    />
    <Loader v-if="state.loader" />
  </div>
</template>

<script setup>
import { random } from 'lodash';
import { useStore } from 'vuex';
import AddEdizm from '@/components/Edizm/AddEdizm';
import { computed, onMounted, reactive } from 'vue';

const store = useStore();
const state = reactive({
  typeapp: 'create',
  showIs: false,
  keyModals: random(20, 999),
  parametrs: {},
  itemsSelect: null,
  loader: false,

  allEdizm: computed(() => store.getters.allEdizm),
  allTypeEdizm: computed(() => store.getters.allTypeEdizm)
});

const unmount = async res => {
  if (!res) return 0;

  state.loader = true;
  if (res.type == 'create') {
    await store.dispatch('createEdizm', res);
  }
  if (res.type == 'edit') {
    await store.dispatch('updateEdizm', res);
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
  await store.dispatch('removeEdizm', state.itemsSelect.id);
  state.loader = false;
};

onMounted(async () => {
  state.loader = true;
  await store.dispatch('getAllTypeEdizm');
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
