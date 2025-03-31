<template>
  <div class="main-dive" data-testid="InstrOsnastPage-Container">
    <h3 data-testid="InstrOsnastPage-Title">
      7. База инструмента и оснастки (типы и подтипы)
    </h3>
    <div class="cont" data-testid="InstrOsnastPage-Title-Cont">
      <PaginationTable
        ref="typeInstrumentRef"
        title="Тип (инструмента или оснастки)"
        is-type-table
        :items="state.allTypeInstrument"
        :count="state.allTypeInstrumentCount"
        :sub-type-id="state.subTypeId"
        :type-id="state.typeId"
        :type="PaginationTableTypes.type"
        @pagination-function="instrumentStore.fetchAllTypeInstrumentPagination"
        @unmount-clear-items="clearTypeInstrument"
        @change="clickItem"
      />

      <div
        class="btn-control"
        v-if="state.hasAcess"
        data-testid="InstrOsnastPage-TypeInstrumentButtonControl"
      >
        <button
          class="btn-add btn-small"
          @click="create('TYPE')"
          data-testid="InstrOsnastPage-TypeInstrumentButton-Create"
        >
          Создать
        </button>
        <button
          class="btn-small"
          @click="edit('TYPE', 'edit')"
          data-testid="InstrOsnastPage-TypeInstrumentButton-Edit"
        >
          Редактировать
        </button>
        <button
          class="btn-small"
          @click="remove('TYPE')"
          data-testid="InstrOsnastPage-TypeInstrumentButton-Delete"
        >
          Удалить
        </button>
      </div>
    </div>
    <div class="cont ml-10">
      <PaginationTable
        ref="subtypeInstrumentRef"
        :items="state.allSubtypeInstrument"
        :count="state.allSubtypeInstrumentCount"
        :sub-type-id="state.subTypeId"
        :type-id="state.typeId"
        title="Подтип"
        :type="PaginationTableTypes.subtype"
        @pagination-function="
          instrumentStore.fetchAllSubtypeInstrumentPagination
        "
        @unmount-clear-items="clearSubtypeInstrument"
        @change="clickItem"
      />
      <div
        class="btn-control"
        v-if="state.hasAcess"
        data-testid="InstrOsnastPage-SubtypeInstrumentButtonControl"
      >
        <button
          class="btn-add btn-small"
          @click="create('PODTYPE')"
          data-testid="InstrOsnastPage-SubtypeInstrumentButton-Create"
        >
          Создать
        </button>
        <button
          class="btn-small"
          @click="edit('PODTYPE', 'edit')"
          data-testid="InstrOsnastPage-SubtypeInstrumentButton-Edit"
        >
          Редактировать
        </button>
        <button
          class="btn-small"
          @click="remove('PODTYPE')"
          data-testid="InstrOsnastPage-SubtypeInstrumentButton-Delete"
        >
          Удалить
        </button>
      </div>
    </div>
    <ModalAddEditInstrument
      @unmount="unmount"
      :parametrs="state.parametrs"
      v-if="state.showIs"
      :key="state.keyModals"
      :data-testid="`InstrOsnastPage-ModalAddEditInstrument${state.keyModals}`"
    />
    <Loader v-if="state.loader" data-testid="InstrOsnastPage-Loader" />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { computed, reactive, ref } from 'vue';
import ModalAddEditInstrument from '@/components/Instrument/ModalAddEditInstrument';
import { useAuthStore } from '@/stores/auth';
import { useInstrumentStore } from '@/stores/instrument';
import PaginationTable from '@/UI/PaginationTable';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';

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
        id: state.typeId,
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
        parentId: state.typeId
      });
    if (res.action == 'edit')
      await instrumentStore.updatePTInstryment({
        id: state.subTypeId,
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

const clickItem = async (parametrs: { id: number; type: string }) => {
  state.loader = true;

  if (parametrs.type === PaginationTableTypes.type) {
    if (state.typeId === parametrs.id) {
      state.typeId = null;
      state.instrumentType = null;
    } else {
      state.typeId = parametrs.id;
      state.instrumentType = await instrumentStore.getOneInstrumentType(
        state.typeId
      );
    }
    subtypeInstrumentRef.value.clearFilters();
    state.subTypeId = null;
  }

  if (parametrs.type === PaginationTableTypes.subtype) {
    if (state.subTypeId === parametrs.id) {
      state.subTypeId = null;
      state.instrumentSubType = null;
    } else {
      state.subTypeId = parametrs.id;
      state.instrumentSubType = await instrumentStore.getOneInstrumentSubType(
        state.subTypeId
      );
    }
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

const edit = async (instrument, type = 'edit') => {
  if (instrument == 'TYPE') {
    if (!state.instrumentType) return 0;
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
    if (!state.instrumentSubType) return 0;
    state.parametrs = {
      instrument,
      type,
      parent: state.instrumentType,
      data: { name: state.instrumentSubType.name }
    };
  }

  state.keyModals = random(2, 999);
  state.showIs = true;
};

const remove = async type => {
  if (type == 'TYPE' && state.typeId)
    await instrumentStore.removeTInstrument(state.typeId);
  if (type == 'PODTYPE' && state.subTypeId)
    await instrumentStore.removePTInstrument(state.subTypeId);
};
</script>

<style scoped>
.ml-10 {
  margin-left: 10px;
}
</style>
