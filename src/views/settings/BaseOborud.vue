<template>
  <div class="main-dive">
    <h3>8. База Оборудования (типы и подтипы)</h3>
    <div class="cont">
      <DynamicComponentTable
        :title="'Тип'"
        :items="state.allEquipmentType"
        @clickMat="clickEquipmentType"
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
        :items="state.allEquipmentPType"
        :type="'PT'"
        @clickMat="clickEquipmentPType"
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
    <ModalAddEditEquipment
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
import DynamicComponentTable from '@/UI/DynamicComponentTable';
import ModalAddEditEquipment from '@/components/Equipment/ModalAddEditEquipment';
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth.ts';
import { useEquipmentStore } from '@/stores/equipment.ts';

const equipmentStore = useEquipmentStore();
const authStore = useAuthStore();
const state = reactive({
  showIs: false,
  parametrs: null,
  keyModals: random(20, 999),
  equipment: null,
  equipmentPT: null,
  loader: false,

  allEquipmentType: computed(() => equipmentStore.allEquipmentType),
  allEquipmentPType: computed(() => equipmentStore.allEquipmentPType),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('settings', 'changeEverything', 'equipment', true)
  )
});

const unmount = async res => {
  if (!res) return 0;
  console.log('res', res);

  if (res.type == 'TYPE') {
    if (res.action == 'edit')
      await equipmentStore.updateEquipmentType({
        id: state.equipment.id,
        name: res.name
      });
    if (res.action == 'create')
      await equipmentStore.addEquipmentType({ name: res.name });
  }

  if (res.type == 'PODTYPE') {
    if (res.action == 'create') {
      if (!state.equipment) return 0;
      await equipmentStore.createEquipmentPT({
        name: res.name,
        parentId: state.equipment.id
      });
    }
    if (res.action == 'edit') {
      await equipmentStore.updateEquipmentPType({
        id: state.equipmentPT.id,
        name: res.name
      });
    }
  }
};

const clickEquipmentType = equipment => {
  state.equipment = equipment;
  if (equipment.equipmentsPT)
    equipmentStore.filterAllPTEquipment(state.equipment);
};

const clickEquipmentPType = subtype => {
  state.equipmentPT = subtype;
};

const create = (equipment, type = 'create') => {
  if (equipment == 'PODTYPE') {
    if (!state.equipment) return 0;
    state.parametrs = { equipment, type, parent: state.equipment };
  }

  if (equipment == 'TYPE') state.parametrs = { equipment, type };

  state.keyModals = random(1, 999);
  state.showIs = true;
};

const edit = (equipment, type = 'edit') => {
  if (equipment == 'TYPE') {
    if (!state.equipment) return 0;
    state.parametrs = {
      equipment,
      type,
      data: { name: state.equipment.name }
    };
  }

  if (equipment == 'PODTYPE') {
    if (!state.equipmentPT) return 0;

    state.parametrs = {
      equipment,
      type,
      parent: state.equipment,
      data: { name: state.equipmentPT.name }
    };
  }

  state.keyModals = random(2, 999);
  state.showIs = true;
};

const remove = async type => {
  if (type == 'TYPE' && state.equipment)
    await equipmentStore.removeEquipmentType(state.equipment.id);
  if (type == 'PODTYPE' && state.equipmentPT)
    await equipmentStore.removeEquipmentPType(state.equipmentPT.id);
};

onMounted(async () => {
  state.loader = true;
  await equipmentStore.fetchAllEquipmentType();
  await equipmentStore.getAllEquipmentPType();
  state.loader = false;
});
</script>
