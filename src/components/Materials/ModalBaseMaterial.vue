<template>
  <BaseModal
    :openModal="state.openModal"
    title="Добавление материала"
    :is-disabled="state.isDisabled"
    v-model="state.material"
  >
    <MaterialTableList
      @set="unmountSetMaterial"
      :default-instans="props.instanMaterial"
      no-filter
    />
  </BaseModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Создать изделие
 * [DiscoveryConditions]:
 * Кликнул на "Комплектация - Добавить" Выбрать "Стандартную или покупную деталь (тип ПД)"
 */
// import { showMessage } from '@/utils/';
import { reactive, computed, onMounted } from 'vue';
import BaseModal from '@/layouts/BaseModal';
import MaterialTableList from '@/components/Materials/MaterialTableList';
import { useAuthStore } from '@/stores/auth';
import { useMaterialStore } from '@/stores/material';
import { IModalBaseMaterialProps } from '@/components/Materials/interfaces/interfaces';

const materialStore = useMaterialStore();
const authStore = useAuthStore();
const props = withDefaults(defineProps<IModalBaseMaterialProps>(), {
  matLightList: false
});

// const emits = defineEmits(['unmountMaterial']);

const state = reactive({
  material: null,
  isDisabled: true,
  materialList: [],
  materialListId: [],
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseMaterial', 'changeEverything')
  )
});

const unmountSetMaterial = (newMaterial): void => {
  state.material = newMaterial;
  state.isDisabled = !(typeof state.material === 'object');
};

/*
const addMaterialToList = () => {
  const { units_measurement } = state.material;
  let ez = 1;

  if (units_measurement)
    for (const units of units_measurement) {
      if (units.used) ez = units.units_type;
    }
  state.materialListId.push(state.material.id);
  state.materialList.push({
    designation: '',
    id: state.material.id,
    name: state.material?.name,
    quantity: 1,
    units: ez,
    units_measurement
  });
};

const showUnitByInx = (item, _inx) => {
  console.log('showUnitByInx: ', item, _inx);
  const units_measurement = item?.units_measurement;
  if (!units_measurement || !units_measurement[_inx]) return false;

  return units_measurement[_inx]?.used;
};

const delMat = id => {
  state.materialList = state.materialList.filter(mat => mat.id != id);
  state.materialListId = state.materialListId.filter(mat => mat != id);
};

const addMaterials = () => {
  for (const mat of state.materialList) {
    if (!Number(mat.units)) {
      let count = 1;
      for (const obj in mat.units) {
        if (mat.units[obj]) {
          mat.units = count;
          break;
        }
        count++;
      }
    }
  }
  destroyModalF();
  emit('unmount_material', {
    materialListId: state.materialListId,
    materialList: state.materialList
  });
};

const exit = () => {
  emit('unmount_material', {
    material: null
  });
  destroyModalF();
};

const changeKolvo = (val, mat) => {
  mat.quantity = val.value;
};

const changeDesignation = (val, mat) => {
  mat.designation = val.value;
};
*/

onMounted(async () => {
  state.openModal = true;
  if (props.allMaterial) {
    for (const item of props.allMaterial) {
      if (!item?.units_measurement) {
        const material = await materialStore.fetchGetOneMaterial({
          id: item?.id,
          light: true
        });
        if (material)
          state.materialList.push({
            ...item,
            units_measurement: material.units_measurement
          });
      } else state.materialList.push(item);

      state.materialListId.push(item.id);
    }
  }
});
</script>

<style scoped>
.base-modal {
  width: 87%;
}

:deep(.switch) {
  --white: #f8f9fd;
  margin-top: 0;
}

:deep(.base-modal__section__tables) {
  grid-template-columns: initial;
}
</style>
