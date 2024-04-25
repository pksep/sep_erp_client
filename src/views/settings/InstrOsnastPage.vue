<template>
  <div class="main-dive">
    <h3>7. База инструмента и оснастки (типы и подтипы)</h3>
    <div class="cont">
      <TableMaterial
        :title="'Тип (инструмента или оснастки)'"
        :alltypeM="state.allTInstrument"
        :type="'T'"
        @clickMat="clickTInstrument"
      />
      <div class="btn-control" v-if="state.hasAcess">
        <button class="btn-add btn-small" @click="create('TYPE')">
          Создать
        </button>
        <button class="btn-small" @click="edit('TYPE', 'edit')">
          Редактировать
        </button>
        <button class="btn-small" @click="remove('TYPE')">Удалить</button>
      </div>
    </div>
    <div class="cont">
      <TableMaterial
        :title="'Подтип'"
        :alltypeM="state.allPTInstrument"
        :type="'PT'"
        @clickMat="clickPTInstrument"
      />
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
    <AddEditInstruent
      @unmount="unmount"
      :parametrs="state.parametrs"
      v-if="state.showIs"
      :key="state.keyModals"
    />
    <Loader v-if="loader" />
  </div>
</template>

<script setup>
import { random } from 'lodash';
import { useStore } from 'vuex';
import TableMaterial from '@/components/Materials/TableMaterial';
import AddEditInstruent from '@/components/Instrument/AddEditInstrument';
import { computed, onMounted, reactive } from 'vue';

const store = useStore();
const state = reactive({
  showIs: false,
  parametrs: null,
  keyModals: random(20, 999),
  TInstrument: null,
  PTInstrument: null,
  loader: false,

  allTInstrument: computed(() => store.getters.allTInstrument),
  allPTInstrument: computed(() => store.getters.allPTInstrument),
  hasAcess: computed(() =>
    store.getters.hasRoleAcess(
      'settings',
      'changeEverything',
      'toolsAndAccessories',
      true
    )
  )
});

const unmount = async res => {
  if (!res) return 0;

  if (res.type == 'TYPE') {
    if (res.action == 'edit')
      await store.dispatch('updateTInstrument', {
        id: state.TInstrument.id,
        name: res.name,
        instans: res.instans
      });
    if (res.action == 'create')
      await store.dispatch('addNewTInstrument', {
        name: res.name,
        instans: res.instans
      });
  }
  if (res.type == 'PODTYPE') {
    if (!state.TInstrument) return 0;
    if (res.action == 'create')
      await store.dispatch('addNewPTInstrument', {
        name: res.name,
        parentId: state.TInstrument.id
      });
    if (res.action == 'edit')
      await store.dispatch('updatePTInstryment', {
        id: state.PTInstrument.id,
        name: res.name
      });
  }
};

const clickTInstrument = instrument => {
  state.TInstrument = instrument;
  if (instrument.pInstruments) store.commit('filterAllpInstrument', instrument);
};

const clickPTInstrument = PTInstrument => {
  state.PTInstrument = PTInstrument;
};

const create = (instrument, type = 'create') => {
  if (instrument == 'PODTYPE') {
    if (!state.TInstrument) return 0;
    state.parametrs = { instrument, type, parent: state.TInstrument };
  }
  if (instrument == 'TYPE') state.parametrs = { instrument, type };

  state.keyModals = random(2, 999);
  state.showIs = true;
};

const edit = (instrument, type = 'edit') => {
  if (!state.TInstrument) return 0;

  if (instrument == 'TYPE') {
    state.parametrs = {
      instrument,
      type,
      data: {
        name: state.TInstrument.name,
        instans: state.TInstrument.instans
      }
    };
  }

  if (instrument == 'PODTYPE') {
    if (!state.PTInstrument) return 0;
    state.parametrs = {
      instrument,
      type,
      parent: state.TInstrument,
      data: { name: state.PTInstrument.name }
    };
  }

  state.keyModals = random(2, 999);
  state.showIs = true;
};

const remove = async type => {
  if (type == 'TYPE' && state.TInstrument)
    await store.dispatch('removeTInstrument', state.TInstrument.id);
  if (type == 'PODTYPE' && state.PTInstrument)
    await store.dispatch('removePTInstrument', state.PTInstrument.id);
};

onMounted(async () => {
  state.loader = true;
  await store.dispatch('fetchAllInstruments');
  state.loader = false;
});
</script>
