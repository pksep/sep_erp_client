<template>
  <div class="main-dive" data-testid="BaseOborud">
    <h3 data-testid="BaseOborud-Title-EquipmentBase">
      8. База Оборудования (типы и подтипы)
    </h3>
    <div class="cont" data-testid="BaseOborud-EquipmentBase-WrapperTable">
      <PaginationTable
        ref="typeEquipmentRef"
        title="Тип"
        isTypeTable
        :items="state.allEquipmentType"
        :count="state.allEquipmentTypeCount"
        :sub-type-id="state.subTypeId"
        :type-id="state.typeId"
        :type="PaginationTableTypes.type"
        @pagination-function="equipmentStore.fetchEquipmentTypePagination"
        @unmount-clear-items="clearEquipmentType"
        @change="clickItem"
      />

      <div
        class="btn-control"
        v-if="state.hasAcess"
        data-testid="BaseOborud-EquipmentBase-Buttons"
      >
        <button
          data-testid="BaseOborud-Button-CreateType"
          class="btn-add btn-small"
          @click="create('TYPE')"
        >
          Создать
        </button>
        <button
          data-testid="BaseOborud-Button-EditType"
          class="btn-small"
          @click="edit('TYPE', 'edit')"
        >
          Редактировать
        </button>
        <button
          data-testid="BaseOborud-Button-RemoveType"
          class="btn-small"
          @click="remove('TYPE')"
        >
          Удалить
        </button>
      </div>
    </div>
    <div class="cont" data-testid="BaseOborud-subEquipmentBase-Wrapper">
      <PaginationTable
        ref="subtypeEquipmentRef"
        title="Подтип"
        :items="state.allEquipmentSubtype"
        :count="state.allEquipmentSubtypeCount"
        :sub-type-id="state.subTypeId"
        :type-id="state.typeId"
        :type="PaginationTableTypes.subtype"
        @pagination-function="equipmentStore.fetchEquipmentSubypePagination"
        @unmount-clear-items="clearEquipmentSubtype"
        @change="clickItem"
      />
      <div class="btn-control" v-if="state.hasAcess">
        <button
          data-testid="BaseOborud-Button-CreatePodType"
          class="btn-add btn-small"
          @click="create('PODTYPE')"
        >
          Создать
        </button>
        <button
          data-testid="BaseOborud-Button-EditPodType"
          class="btn-small"
          @click="edit('PODTYPE', 'edit')"
        >
          Редактировать
        </button>
        <button
          data-testid="BaseOborud-Button-RemovePodType"
          class="btn-small"
          @click="remove('PODTYPE')"
        >
          Удалить
        </button>
      </div>
    </div>
    <ModalAddEditEquipment
      @unmount="unmount"
      :parametrs="state.parametrs"
      v-if="state.showIs"
      :key="state.keyModals"
      :data-testid="`BaseOborud-ModalAddEditEquipment${state.keyModals}`"
    />
    <Loader v-if="state.loader" data-testid="BaseOborud-Loader" />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { computed, onMounted, reactive, ref } from 'vue';
import ModalAddEditEquipment from '@/components/Equipment/ModalAddEditEquipment';
import { useAuthStore } from '@/stores/auth';
import { useEquipmentStore } from '@/stores/equipment';
import PaginationTable from '@/UI/PaginationTable';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';

const equipmentStore = useEquipmentStore();
const authStore = useAuthStore();
const state = reactive({
  showIs: false,
  parametrs: null,
  keyModals: random(20, 999),
  equipmentType: null,
  equipmentSubtype: null,
  loader: false,
  typeId: null,
  subTypeId: null,
  allEquipmentType: computed(() => equipmentStore.allEquipmentType),
  allEquipmentSubtype: computed(() => equipmentStore.allEquipmentSubtype),
  allEquipmentTypeCount: computed(() => equipmentStore.allEquipmentTypeCount),
  allEquipmentSubtypeCount: computed(
    () => equipmentStore.allEquipmentSubtypeCount
  ),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('settings', 'changeEverything', 'equipment', true)
  )
});
const subtypeEquipmentRef = ref(null);
const typeEquipmentRef = ref(null);
const unmount = async res => {
  if (!res) return 0;

  if (res.type == 'TYPE') {
    if (res.action == 'edit')
      await equipmentStore.updateEquipmentType({
        id: state.typeId,
        name: res.name
      });
    if (res.action == 'create')
      await equipmentStore.addEquipmentType({ name: res.name });
  }

  if (res.type == 'PODTYPE') {
    if (res.action == 'create') {
      if (!state.equipmentType) return 0;
      await equipmentStore.createEquipmentPT({
        name: res.name,
        parentId: state.typeId
      });
    }
    if (res.action == 'edit') {
      await equipmentStore.updateEquipmentPType({
        id: state.subTypeId,
        name: res.name
      });
    }
  }
};

const clickItem = async (parametrs: { id: number; type: string }) => {
  state.loader = true;

  if (parametrs.type === PaginationTableTypes.type) {
    if (state.typeId === parametrs.id) {
      state.typeId = null;
      state.equipmentType = null;
    } else {
      state.typeId = parametrs.id;
      state.equipmentType = await equipmentStore.getOneEquipmentType(
        state.typeId
      );
    }
    subtypeEquipmentRef.value.clearFilters();
    state.subTypeId = null;
  }

  if (parametrs.type === PaginationTableTypes.subtype) {
    if (state.subTypeId === parametrs.id) {
      state.subTypeId = null;
      state.equipmentSubtype = null;
    } else {
      state.subTypeId = parametrs.id;
      state.equipmentSubtype = await equipmentStore.getOneEquipmentPType(
        state.subTypeId
      );
    }
  }

  state.loader = false;
};
const clearEquipmentType = () => {
  equipmentStore.clearEquipmentType();
};
const clearEquipmentSubtype = () => {
  equipmentStore.clearEquipmentSubtype();
};

const create = (equipment, type = 'create') => {
  if (equipment == 'PODTYPE') {
    if (!state.equipmentType) return 0;
    state.parametrs = { equipment, type, parent: state.equipmentType };
  }

  if (equipment == 'TYPE') state.parametrs = { equipment, type };

  state.keyModals = random(1, 999);
  state.showIs = true;
};

const edit = async (equipment, type = 'edit') => {
  if (equipment == 'TYPE') {
    if (!state.equipmentType) return 0;
    state.parametrs = {
      equipment,
      type,
      data: { name: state.equipmentType.name }
    };
  }

  if (equipment == 'PODTYPE') {
    if (!state.equipmentSubtype) return 0;
    state.parametrs = {
      equipment,
      type,
      parent: state.equipmentType,
      data: { name: state.equipmentSubtype.name }
    };
  }

  state.keyModals = random(2, 999);
  state.showIs = true;
};

const remove = async type => {
  if (type == 'TYPE' && state.typeId)
    await equipmentStore.removeEquipmentType(state.typeId);
  if (type == 'PODTYPE' && state.subTypeId)
    await equipmentStore.removeEquipmentPType(state.subTypeId);
};

onMounted(async () => {
  state.loader = true;
  await equipmentStore.fetchAllEquipmentType();
  await equipmentStore.getAllEquipmentPType();
  state.loader = false;
});
</script>
