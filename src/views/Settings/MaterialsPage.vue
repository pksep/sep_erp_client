<template>
  <div class="main-dive">
    <h3>{{ state.titlePage }}</h3>
    <div class="cont">
      <PaginationTable
        title="Тип (Тип профиля заготовки)"
        :items="state.allTypeMaterials"
        :type="PaginationTableTypes.type"
        :sub-type-id="state.subtypeId"
        :type-id="state.typeMaterialId"
        :count="state.getMaterialTypesCount"
        :instans="Number(route.params.instance)"
        @pagination-function="paginationFunction.type"
        @unmount-clear-items="clearTypeMaterial"
        @change="clickMat"
      />
      <div class="btn-control" v-if="state.hasAcess">
        <button class="btn-add btn-small" @click="createEditMat('TYPE')">
          Создать
        </button>
        <button class="btn-small" @click="createEditMat('TYPE', 'edit')">
          Редактировать
        </button>
        <button class="btn-small" @click="removeItem('TYPE')">Удалить</button>
      </div>
    </div>
    <div class="cont ml-10">
      <PaginationTable
        ref="selectedObjectRef"
        title="Подтип (Материал заготовки)"
        :type="PaginationTableTypes.subtype"
        :instans="Number(route.params.instance)"
        :items="state.allSubTypeMaterial"
        :sub-type-id="state.subtypeId"
        :type-id="state.typeMaterialId"
        :count="state.getSubtypeMaterialsCount"
        @change="clickMat"
        @pagination-function="paginationFunction.subType"
        @unmount-clear-items="clearSubtypeMaterial"
      />
      <div class="btn-control" v-if="state.hasAcess">
        <button class="btn-add btn-small" @click="createEditMat('SUBTYPE')">
          Создать
        </button>
        <button class="btn-small" @click="createEditMat('SUBTYPE', 'edit')">
          Редактировать
        </button>
        <button class="btn-small" @click="removeSubtype">Удалить</button>
      </div>
    </div>
    <ModalAddEditMat
      @unmount="unmount"
      :typeObject="state.typeObject"
      :typeMaterial="state.selectInstance"
      v-if="state.keyModals"
      :key="state.keyModals"
      :instance="Number(route.params.instance)"
      :type_open="state.typeOpenModal"
    />
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import ModalAddEditMat from '@/components/Materials/ModalAddEditMat';
import PaginationTable from '@/UI/PaginationTable';
import { showMessage } from '@/utils';
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useMaterialStore } from '@/stores/material';
import { InstansMaterial } from '@sep-erp-server/zod-shared';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';

const materialStore = useMaterialStore();
const authStore = useAuthStore();
const route = useRoute();

const state = reactive({
  titlePage: '',
  loader: false,
  keyModals: null,
  typeOpenModal: null,
  subtypeId: null,
  type: null,
  subtype: null,
  unmountPagination: {
    type: null,
    subType: null
  },
  typeObject: 'TYPE', // SUBTYPE
  selectInstance: null,
  instance: null,
  typeMaterialId: null,
  allTypeMaterials: computed(() => materialStore.allTypeMaterials),
  allSubTypeMaterial: computed(() => materialStore.allSubTypeMaterial),
  getSubtypeMaterialsCount: computed(
    () => materialStore.getSubtypeMaterialsCount
  ),
  getMaterialTypesCount: computed(() => materialStore.getMaterialTypesCount),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('settings', 'changeEverything', 'material', true)
  )
});
const selectedObjectRef = ref(null);

const unmount = async res => {
  if (!res) return 0;

  const data: any = {
    name: res.name
  };

  state.loader = true;
  // Сохраняем/Обновляем ТИП
  if (state.typeObject === 'TYPE') {
    data.characteristics = res?.characteristics;

    if (res?.typeMaterial) {
      data.id = res.typeMaterial?.id;

      await materialStore.updateTypeMaterial(data);
    } else await materialStore.createMaterialType(data);
  }

  // Сохраняем/Обновляем ПОДТИП
  if (state.typeObject === 'SUBTYPE') {
    if (!state.typeMaterialId) {
      state.loader = false;
      return showMessage('', 'Тип не выбран или произошла ошибка', 'w');
    }

    data.density = res.density;
    data.instance_type = state.instance;
    data.parentMaterialId = state.typeMaterialId || res.typeMaterial?.id;

    if (res?.typeMaterial) {
      data.parentMaterialId = null;
      data.id = res.typeMaterial?.id;

      await materialStore.updateSubtypeMaterial(data);
    } else await materialStore.createSubType(data);
  }

  state.loader = false;
};

const paginationFunction = {
  type: async data => {
    await materialStore.fetchAllTypeMaterialPagination(data);
  },
  subType: async data => {
    await materialStore.fetchAllSubtypeMaterialPagination(data);
  }
};

const clearSubtypeMaterial = () => {
  materialStore.clearSubtypeMaterial();
};

const clearTypeMaterial = () => {
  materialStore.clearTypeMaterial();
};

const createEditMat = async (typeMat, typeOpen = 'create') => {
  state.typeObject = typeMat;
  if (typeOpen === 'create') {
    state.selectInstance = null;
    if (typeMat === 'SUBTYPE' && !state.type) {
      return showMessage('', 'Сначала выберите тип', 'i');
    }
  }

  if (typeOpen === 'edit') {
    if (typeMat === 'TYPE') state.selectInstance = state.type;
    else if (typeMat === 'SUBTYPE') {
      state.selectInstance = state.subtype;
    } else state.selectInstance = null;
  }
  state.typeOpenModal = typeOpen;
  state.keyModals = random(1, 999);
};

const clickMat = async (parametrs: { id: number; type: string }) => {
  if (parametrs.type == PaginationTableTypes.type) {
    if (state.typeMaterialId === parametrs.id) {
      state.typeMaterialId = null;
    } else {
      state.typeMaterialId = parametrs.id;
      state.type = await materialStore.getOneTypeMaterial(state.typeMaterialId);
    }
    state.subtypeId = null;
    selectedObjectRef.value.clearFilters();
  }

  if (parametrs.type === PaginationTableTypes.subtype) {
    if (state.subtypeId === parametrs.id) {
      state.subtypeId = null;
    } else {
      state.subtypeId = parametrs.id;
      state.subtype = await materialStore.getOneSubType(state.subtypeId);
    }
  }
};

const removeSubtype = () => {
  if (!state.subtypeId) return null;
  materialStore.deleteSubtype(state.subtypeId);
};

const removeItem = (type = 'TYPE') => {
  if (!state.typeMaterialId) return 0;

  if (type == 'TYPE') {
    materialStore.removeMaterialType(state.typeMaterialId);
    state.typeMaterialId = null;
  }
};

onMounted(async () => {
  const { instance } = route.params;
  if (Number(instance) == InstansMaterial.parts)
    state.titlePage = '3. Материалы (типы и подтипы)';
  if (Number(instance) == InstansMaterial.purchased)
    state.titlePage = '4. Покупные Детали (типы и подтипы)';
  if (Number(instance) == InstansMaterial.consumable)
    state.titlePage = '5. Расходные материалы (типы и подтипы)';

  state.instance = Number(instance);
});
</script>

<style scoped>
.ml-10 {
  margin-left: 10px;
}
</style>
