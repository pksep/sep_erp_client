<template>
  <div class="main-dive">
    <h3>7. База инструмента и оснастки (типы и подтипы)</h3>
    <div class="cont">
      <PaginationTable
        ref="typeInstrumentRef"
        :items="state.allTypeInstrument"
        :count="state.allTypeInstrumentCount"
        :subTypeId="state.subTypeId"
        :typeId="state.typeId"
        :title="'Тип (инструмента или оснастки)'"
        :isTypeTable="true"
        :type="'typeInstrument'"
        :store="instrumentStore"
        @pagination-function="instrumentStore.fetchAllTypeInstrumentPagination"
        @unmount_clear_items="clearTypeInstrument"
        @clickItem="clickItem"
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
      <PaginationTable
        ref="subtypeInstrumentRef"
        :items="state.allSubtypeInstrument"
        :count="state.allSubtypeInstrumentCount"
        :subTypeId="state.subTypeId"
        :typeId="state.typeId"
        :title="'Подтип'"
        :type="'subtypeInstrument'"
        @pagination-function="
          instrumentStore.fetchAllSubtypeInstrumentPagination
        "
        @unmount_clear_items="clearSubtypeInstrument"
        @clickItem="clickItem"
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
    <ModalAddEditInstrument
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
import { computed, reactive, ref } from 'vue';
import ModalAddEditInstrument from '@/components/Instrument/ModalAddEditInstrument';
import { useAuthStore } from '@/stores/auth';
import { useInstrumentStore } from '@/stores/instrument';
import PaginationTable from '@/UI/PaginationTable';

const instrumentStore = useInstrumentStore();
const authStore = useAuthStore();
const state = reactive({
  showIs: false,
  parametrs: null,
  keyModals: random(20, 999),
  instrumentType: null,
  instrumentSubtype: null,
  loader: false,
  typeId: null,
  subTypeId: null,
  allTypeInstrument: computed(() => instrumentStore.allTypeInstrument),
  allSubtypeInstrument: computed(() => instrumentStore.allSubtypeInstrument),
  allTypeInstrumentCount: computed(
    () => instrumentStore.allTypeInstrumentCount
  ),
  allSubtypeInstrumentCount: computed(
    () => instrumentStore.allSubtypeInstrumentCount
  ),
  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'settings',
      'changeEverything',
      'toolsAndAccessories',
      true
    )
  )
});
const subtypeInstrumentRef = ref(null);
const typeInstrumentRef = ref(null);
const unmount = async res => {
  if (!res) return 0;

  if (res.type == 'TYPE') {
    if (res.action == 'edit')
      await instrumentStore.updateTInstrument({
        id: state.instrumentType.id,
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
    if (!state.instrumentType) return 0;
    if (res.action == 'create')
      await instrumentStore.addNewPTInstrument({
        name: res.name,
        parentId: state.instrumentType.id
      });
    if (res.action == 'edit')
      await instrumentStore.updatePTInstryment({
        id: state.instrumentSubtype.id,
        name: res.name
      });
  }
};
const clearSubtypeInstrument = () => {
  instrumentStore.clearSubtypeInstrument();
};
const clearTypeInstrument = () => {
  instrumentStore.clearTypeInstrument();
};

const clickItem = async (instrument, type) => {
  state.loader = true;

  if (type === 'typeInstrument') {
    if (state.typeId === instrument.id) {
      state.typeId = null;
      state.subTypeId = null;
      subtypeInstrumentRef.value.clearFilters();
      state.loader = false;
      return;
    }
    state.instrumentType = instrument;
    state.subTypeId = null;
    state.typeId = instrument.id;
  }

  if (type === 'subtypeInstrument') {
    if (state.subTypeId === instrument.id) {
      state.subTypeId = null;
      state.loader = false;
      return;
    }
    state.instrumentSubtype = instrument;
    state.subTypeId = instrument.id;
  }

  state.loader = false;
};

const create = (instrument, type = 'create') => {
  if (instrument == 'PODTYPE') {
    if (!state.instrumentType) return 0;
    state.parametrs = { instrument, type, parent: state.instrumentType };
  }
  if (instrument == 'TYPE') state.parametrs = { instrument, type };

  state.keyModals = random(2, 999);
  state.showIs = true;
};

const edit = (instrument, type = 'edit') => {
  if (!state.instrumentType) return 0;

  if (instrument == 'TYPE') {
    state.parametrs = {
      instrument,
      type,
      data: {
        name: state.instrumentType.name,
        instance_type: state.instrumentType.instance_type
      }
    };
  }

  if (instrument == 'PODTYPE') {
    if (!state.instrumentSubtype) return 0;
    state.parametrs = {
      instrument,
      type,
      parent: state.instrumentType,
      data: { name: state.instrumentSubtype.name }
    };
  }

  state.keyModals = random(2, 999);
  state.showIs = true;
};

const remove = async type => {
  if (type == 'TYPE' && state.instrumentType)
    await instrumentStore.removeTInstrument(state.instrumentType.id);
  if (type == 'PODTYPE' && state.instrumentSubtype)
    await instrumentStore.removePTInstrument(state.instrumentSubtype.id);
};
</script>
