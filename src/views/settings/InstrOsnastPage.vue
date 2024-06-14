<template>
  <div class="main-dive">
    <h3>7. База инструмента и оснастки (типы и подтипы)</h3>
    <div class="cont">
      <DynamicComponentTable
        :title="'Тип (инструмента или оснастки)'"
        :items="state.allTypeInstrument"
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
      <DynamicComponentTable
        :title="'Подтип'"
        :items="state.allSubtypeInstrument"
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
import DynamicComponentTable from '@/UI/DynamicComponentTable';
import AddEditInstruent from '@/components/Instrument/AddEditInstrument';
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth.ts';
import { useInstrumentStore } from '@/stores/instrument.ts';

const instrumentStore = useInstrumentStore();
const authStore = useAuthStore();
const state = reactive({
  showIs: false,
  parametrs: null,
  keyModals: random(20, 999),
  TInstrument: null,
  PTInstrument: null,
  loader: false,

  allTypeInstrument: computed(() => instrumentStore.allTypeInstrument),
  allSubtypeInstrument: computed(() => instrumentStore.allSubtypeInstrument),
  hasAcess: computed(() =>
    authStore.hasRoleAccess(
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
      await instrumentStore.updateTInstrument({
        id: state.TInstrument.id,
        name: res.name,
        instance_type: res.instance_type
      });
    if (res.action == 'create')
      await instrumentStore.addNewTInstrument({
        name: res.name,
        instance_type: res.instance_type
      });
  }
  if (res.type == 'PODTYPE') {
    if (!state.TInstrument) return 0;
    if (res.action == 'create')
      await instrumentStore.addNewPTInstrument({
        name: res.name,
        parentId: state.TInstrument.id
      });
    if (res.action == 'edit')
      await instrumentStore.updatePTInstryment({
        id: state.PTInstrument.id,
        name: res.name
      });
  }
};

const clickTInstrument = instrument => {
  state.TInstrument = instrument;
  if (instrument.pInstruments) instrumentStore.filterAllpInstrument(instrument);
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
        instance_type: state.TInstrument.instance_type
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
    await instrumentStore.removeTInstrument(state.TInstrument.id);
  if (type == 'PODTYPE' && state.PTInstrument)
    await instrumentStore.removePTInstrument(state.PTInstrument.id);
};

onMounted(async () => {
  state.loader = true;
  await instrumentStore.fetchAllInstrumentsType();
  state.loader = false;
});
</script>
