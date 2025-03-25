<template>
  <div class="main-dive" data-testid="InstrOsnastPage-Container">
    <h3 data-testid="InstrOsnastPage-Title">
      7. База инструмента и оснастки (типы и подтипы)
    </h3>
    <div class="cont" data-testid="InstrOsnastPage-Title-Cont">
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
        @paginationfunction="instrumentStore.fetchAllTypeInstrumentPagination"
        @unmount_clear_items="clearTypeInstrument"
        @clickItem="clickItem"
        data-testid="InstrOsnastPage-TypeInstrumentTable"
      />

      <div
        class="btn-control"
        v-if="state.hasAcess"
        data-testid="InstrOsnastPage-TypeInstrumentButtonControl"
      >
        <button
          class="btn-add btn-small"
          @click="create(TypeSubTypeEntities.type)"
          data-testid="InstrOsnastPage-TypeInstrumentButton-Create"
        >
          Создать
        </button>
        <button
          class="btn-small"
          @click="edit(TypeSubTypeEntities.type, 'edit')"
          data-testid="InstrOsnastPage-TypeInstrumentButton-Edit"
        >
          Редактировать
        </button>
        <button
          class="btn-small"
          @click="remove(TypeSubTypeEntities.type)"
          data-testid="InstrOsnastPage-TypeInstrumentButton-Delete"
        >
          Удалить
        </button>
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
        @paginationfunction="
          instrumentStore.fetchAllSubtypeInstrumentPagination
        "
        @unmount_clear_items="clearSubtypeInstrument"
        @clickItem="clickItem"
        data-testid="InstrOsnastPage-SubtypeInstrumentTable"
      />
      <div
        class="btn-control"
        v-if="state.hasAcess"
        data-testid="InstrOsnastPage-SubtypeInstrumentButtonControl"
      >
        <button
          class="btn-add btn-small"
          @click="create(TypeSubTypeEntities.subtype)"
          data-testid="InstrOsnastPage-SubtypeInstrumentButton-Create"
        >
          Создать
        </button>
        <button
          class="btn-small"
          @click="edit(TypeSubTypeEntities.subtype, 'edit')"
          data-testid="InstrOsnastPage-SubtypeInstrumentButton-Edit"
        >
          Редактировать
        </button>
        <button
          class="btn-small"
          @click="remove(TypeSubTypeEntities.subtype)"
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
import { TypeSubTypeEntities } from '@sep-erp-server/zod-shared';
import { showMessage } from '@/utils';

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

  if (res.type == TypeSubTypeEntities.type) {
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
  if (res.type == TypeSubTypeEntities.subtype) {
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

const create = (instrument, type = 'create'): void => {
  if (instrument == TypeSubTypeEntities.subtype) {
    if (!state.instrumentType) return showMessage('', 'Выберете тип.', 'w');
    state.parametrs = { instrument, type, parent: state.instrumentType };
  }
  if (instrument == TypeSubTypeEntities.type)
    state.parametrs = { instrument, type };

  state.keyModals = random(2, 999);
  state.showIs = true;
};

const edit = (instrument, type = 'edit'): void => {
  if (!state.instrumentType) return showMessage('', 'Выберете тип.', 'w');

  if (instrument == TypeSubTypeEntities.type) {
    state.parametrs = {
      instrument,
      type,
      data: {
        name: state.instrumentType.name,
        id: state.instrumentType.id,
        instance_type: state.instrumentType.instance_type
      }
    };
  }

  if (instrument == TypeSubTypeEntities.subtype) {
    if (!state.instrumentSubtype)
      return showMessage('', 'Выберете подтип.', 'w');
    state.parametrs = {
      instrument,
      type,
      parent: state.instrumentType,
      data: {
        name: state.instrumentSubtype.name,
        id: state.instrumentSubtype.id
      }
    };
  }

  state.keyModals = random(2, 999);
  state.showIs = true;
};

const remove = async type => {
  if (type == TypeSubTypeEntities.type && state.instrumentType)
    await instrumentStore.removeTInstrument(state.instrumentType.id);
  if (type == TypeSubTypeEntities.subtype && state.instrumentSubtype)
    await instrumentStore.removePTInstrument(state.instrumentSubtype.id);
};
</script>
