<template>
  <div class="main-dive" data-testid="BaseOborud">
    <h3 data-testid="BaseOborud-Title-EquipmentBase">
      8. База Оборудования (типы и подтипы)
    </h3>
    <div class="cont" data-testid="BaseOborud-EquipmentBase-WrapperTable">
      <PaginationTable
        ref="typeEquipmentRef"
        :items="state.allEquipmentType"
        :count="state.allEquipmentTypeCount"
        :subTypeId="state.subTypeId"
        :typeId="state.typeId"
        :title="'Тип'"
        :isTypeTable="true"
        :type="'typeEquipment'"
        data-testid="BaseOborud-EquipmentBase-PaginationTable"
        @paginationfunction="equipmentStore.fetchEquipmentTypePagination"
        @unmount_clear_items="clearEquipmentType"
        @clickItem="clickItem"
      />

      <div
        class="btn-control"
        v-if="state.hasAcess"
        data-testid="BaseOborud-EquipmentBase-Buttons"
      >
        <button
          data-testid="BaseOborud-Button-CreateType"
          class="btn-add btn-small"
          @click="create(TypeSubTypeEntities.type)"
        >
          Создать
        </button>
        <button
          data-testid="BaseOborud-Button-EditType"
          class="btn-small"
          @click="edit(TypeSubTypeEntities.type, 'edit')"
        >
          Редактировать
        </button>
        <button
          data-testid="BaseOborud-Button-RemoveType"
          class="btn-small"
          @click="remove(TypeSubTypeEntities.type)"
        >
          Удалить
        </button>
      </div>
    </div>
    <div class="cont" data-testid="BaseOborud-subEquipmentBase-Wrapper">
      <PaginationTable
        ref="subtypeEquipmentRef"
        :items="state.allEquipmentSubtype"
        :count="state.allEquipmentSubtypeCount"
        :subTypeId="state.subTypeId"
        :typeId="state.typeId"
        :title="'Подтип'"
        :type="'subtypeEquipment'"
        @paginationfunction="equipmentStore.fetchEquipmentSubypePagination"
        @unmount_clear_items="clearEquipmentSubtype"
        data-testid="BaseOborud-subEquipmentBase-PaginationTable"
        @clickItem="clickItem"
      />
      <div class="btn-control" v-if="state.hasAcess">
        <button
          data-testid="BaseOborud-Button-CreatePodType"
          class="btn-add btn-small"
          @click="create(TypeSubTypeEntities.subtype)"
        >
          Создать
        </button>
        <button
          data-testid="BaseOborud-Button-EditPodType"
          class="btn-small"
          @click="edit(TypeSubTypeEntities.subtype, 'edit')"
        >
          Редактировать
        </button>
        <button
          data-testid="BaseOborud-Button-RemovePodType"
          class="btn-small"
          @click="remove(TypeSubTypeEntities.subtype)"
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
import { TypeSubTypeEntities } from '@sep-erp-server/zod-shared';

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

const unmount = async (res: {
  type: TypeSubTypeEntities;
  name: string;
  action: 'edit' | 'create';
}): Promise<void> => {
  if (!res) return null;

  if (res.type == TypeSubTypeEntities.type) {
    if (res.action == 'edit')
      await equipmentStore.updateEquipmentType({
        id: state.equipmentType.id,
        name: res.name
      });
    if (res.action == 'create')
      await equipmentStore.addEquipmentType({ name: res.name });
  }

  if (res.type == TypeSubTypeEntities.subtype) {
    if (res.action == 'create') {
      if (!state.equipmentType) return null;
      await equipmentStore.createEquipmentPT({
        name: res.name,
        parentId: state.equipmentType.id
      });
    }
    if (res.action == 'edit') {
      await equipmentStore.updateEquipmentPType({
        id: state.equipmentSubtype.id,
        name: res.name
      });
    }
  }
};

const clickItem = async (equipment, type) => {
  state.loader = true;

  if (type === 'typeEquipment') {
    if (state.typeId === equipment.id) {
      state.typeId = null;
      state.subTypeId = null;
      subtypeEquipmentRef.value.clearFilters();
      state.loader = false;
      return;
    }
    state.equipmentType = equipment;
    state.subTypeId = null;
    state.typeId = equipment.id;
  }

  if (type === 'subtypeEquipment') {
    if (state.subTypeId === equipment.id) {
      state.subTypeId = null;
      state.loader = false;
      return;
    }
    state.equipmentSubtype = equipment;
    state.subTypeId = equipment.id;
  }

  state.loader = false;
};

const clearEquipmentType = (): void => {
  equipmentStore.clearEquipmentType();
};

const clearEquipmentSubtype = (): void => {
  equipmentStore.clearEquipmentSubtype();
};

const create = (equipment, type = 'create'): Promise<void> => {
  if (equipment == TypeSubTypeEntities.subtype) {
    if (!state.equipmentType) return null;
    state.parametrs = { equipment, type, parent: state.equipmentType };
  }

  if (equipment == TypeSubTypeEntities.type)
    state.parametrs = { equipment, type };

  state.keyModals = random(1, 999);
  state.showIs = true;
};

const edit = (equipment, type = 'edit') => {
  if (equipment == TypeSubTypeEntities.type) {
    if (!state.equipmentType) return 0;
    state.parametrs = {
      equipment,
      type,
      data: { name: state.equipmentType.name, id: state.equipmentType.id }
    };
  }

  if (equipment == TypeSubTypeEntities.subtype) {
    if (!state.equipmentSubtype) return null;

    state.parametrs = {
      equipment,
      type,
      parent: state.equipmentType,
      data: { name: state.equipmentSubtype.name, id: state.equipmentSubtype.id }
    };
  }

  state.keyModals = random(2, 999);
  state.showIs = true;
};

const remove = async (type: TypeSubTypeEntities): Promise<void> => {
  if (type == TypeSubTypeEntities.type && state.equipmentType)
    await equipmentStore.removeEquipmentType(state.equipmentType.id);
  if (type == TypeSubTypeEntities.subtype && state.equipmentSubtype)
    await equipmentStore.removeEquipmentPType(state.equipmentSubtype.id);
};

onMounted(async () => {
  state.loader = true;
  await equipmentStore.fetchAllEquipmentType();
  await equipmentStore.getAllEquipmentPType();
  state.loader = false;
});
</script>
