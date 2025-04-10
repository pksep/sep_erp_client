<template>
  <div class="main-dive" data-testid="MaterialsPage-Container">
    <h3 data-testid="MaterialsPage-Title">{{ state.titlePage }}</h3>
    <div class="cont">
      <TableMaterial
        :title="'Тип (Тип профиля заготовки)'"
        :items="state.allTypeMaterials"
        :type="'typeMaterial'"
        ref="typeMaterialTableRef"
        :subtypeMaterialId="null"
        :typeMaterialId="null"
        :count="state.getMaterialTypesCount"
        :instans="Number(route.params.instance)"
        :pagination_req="'fetchAllTypeMaterialPagination'"
        @clickMat="clickMat"
        @unmount_clear_items="clearTypeMaterial"
        data-testid="MaterialsPage-TypeMaterialTable"
      />
      <div
        class="btn-control"
        v-if="state.hasAcess"
        data-testid="MaterialsPage-TypeMaterialButtonControl"
      >
        <button
          class="btn-add btn-small"
          @click="createEditMat(TypeSubTypeEntities.type)"
          data-testid="MaterialsPage-TypeMaterialButton-Create"
        >
          Создать
        </button>
        <button
          v-if="state.material"
          class="btn-small"
          @click="createEditMat(TypeSubTypeEntities.type, 'edit')"
          data-testid="MaterialsPage-TypeMaterialButton-Edit"
        >
          Редактировать
        </button>
        <button
          v-if="state.material"
          class="btn-small"
          @click="removeItem(TypeSubTypeEntities.type)"
          data-testid="MaterialsPage-TypeMaterialButton-Delete"
        >
          Удалить
        </button>
      </div>
    </div>
    <div class="cont">
      <TableMaterial
        ref="subTypeMaterialTableRef"
        :instans="Number(route.params.instance)"
        :title="'Подтип (Материал заготовки)'"
        :items="state.allSubTypeMaterial"
        :type="'subtypeMaterial'"
        :subtypeMaterialId="null"
        :typeMaterialId="state.typeMaterialId"
        :count="state.getSubtypeMaterialsCount"
        :pagination_req="'fetchAllSubtypeMaterialPagination'"
        @clickMat="clickMat"
        @unmount_clear_items="clearSubtypeMaterial"
        data-testid="MaterialsPage-SubtypeMaterialTable"
      />
      <div
        class="btn-control"
        v-if="state.hasAcess"
        data-testid="MaterialsPage-SubtypeMaterialButtonControl"
      >
        <button
          class="btn-add btn-small"
          @click="createEditMat(TypeSubTypeEntities.subtype)"
          data-testid="MaterialsPage-SubtypeMaterialButton-Create"
        >
          Создать
        </button>
        <button
          class="btn-small"
          v-if="state.subtype"
          @click="createEditMat(TypeSubTypeEntities.subtype, 'edit')"
          data-testid="MaterialsPage-SubtypeMaterialButton-Edit"
        >
          Редактировать
        </button>
        <button
          v-if="state.subtype"
          class="btn-small"
          @click="removeSubtype"
          data-testid="MaterialsPage-SubtypeMaterialButton-Delete"
        >
          Удалить
        </button>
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
      :data-testid="`MaterialsPage-ModalAddEditMat${state.keyModals}`"
    />
    <Loader v-if="state.loader" data-testid="MaterialsPage-Loader" />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import ModalAddEditMat from '@/components/Materials/ModalAddEditMat';
import TableMaterial from '@/components/Materials/TableMaterial';
import { showMessage } from '@/utils';
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useMaterialStore } from '@/stores/material';
import {
  InstansMaterial,
  TypeSubTypeEntities
} from '@sep-erp-server/zod-shared';

const materialStore = useMaterialStore();
const authStore = useAuthStore();
const route = useRoute();

const state = reactive({
  titlePage: '',
  loader: false,
  keyModals: null,
  typeOpenModal: null,

  material: null,
  subtype: null,

  typeObject: TypeSubTypeEntities.type, //  TypeSubTypeEntities.subtype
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
const subTypeMaterialTableRef = ref(null);
const typeMaterialTableRef = ref(null);

const unmount = async res => {
  if (!res) return 0;

  const data: any = {
    name: res.name,
    instance_type: res.instance_type
  };

  state.loader = true;
  // Сохраняем/Обновляем ТИП
  if (state.typeObject === TypeSubTypeEntities.type) {
    data.characteristics = res?.characteristics;

    if (res?.typeMaterial) {
      data.id = res.typeMaterial?.id;

      await materialStore.updateTypeMaterial(data);
    } else await materialStore.createMaterialType(data);
  }

  // Сохраняем/Обновляем ПОДТИП
  if (state.typeObject === TypeSubTypeEntities.subtype) {
    if (!state.material?.id) {
      state.loader = false;
      return showMessage('', 'Тип не выбран или произошла ошибка', 'w');
    }

    data.density = res.density;
    data.instance_type = res.instance_type;
    data.parentMaterialId = state.material?.id || res.typeMaterial?.id;

    if (res?.typeMaterial) {
      data.parentMaterialId = null;
      data.id = res.typeMaterial?.id;

      await materialStore.updateSubtypeMaterial(data);
    } else await materialStore.createSubType(data);
  }

  await typeMaterialTableRef.value.clearFilters();
  await subTypeMaterialTableRef.value.clearFilters();
  state.subtype = null;
  state.material = null;
  state.typeMaterialId = null;
  state.loader = false;
};

const clearSubtypeMaterial = (): void => {
  materialStore.clearSubtypeMaterial();
};

const clearTypeMaterial = (): void => {
  materialStore.clearTypeMaterial();
};

const createEditMat = (
  typeMat: TypeSubTypeEntities,
  typeOpen = 'create'
): Promise<void> => {
  state.typeObject = typeMat;
  if (typeOpen === 'create') {
    state.selectInstance = null;
    if (typeMat === TypeSubTypeEntities.subtype && !state.material) {
      showMessage('', 'Сначала выберите тип', 'i');
      return;
    }
  }

  if (typeOpen === 'edit') {
    state.selectInstance =
      typeMat === TypeSubTypeEntities.type ? state.material : state.subtype;
  }
  state.typeOpenModal = typeOpen;
  state.keyModals = random(1, 999);
};

const clickMat = (mat, type): Promise<void> => {
  if (type == 'typeMaterial') {
    if (state.material?.id === mat.id) {
      state.material = null;
      state.typeMaterialId = null;
      typeMaterialTableRef.value.clearFilters();
      return;
    }
    state.material = mat;
    state.typeMaterialId = mat.id;
  }
  if (type == 'subtypeMaterial') {
    state.subtype = mat;
  }
};

const removeSubtype = (): Promise<void> => {
  if (!state.subtype) return null;
  materialStore.deleteSubtype(state.subtype.id);
};

const removeItem = (type = TypeSubTypeEntities.type): Promise<void> => {
  if (!state.material) return null;

  if (type == TypeSubTypeEntities.type) {
    materialStore.removeMaterialType(state.material.id);
    state.material = null;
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
