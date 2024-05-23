<template>
  <div class="main-dive">
    <h3>{{ state.titlePage }}</h3>
    <div class="cont">
      <TableMaterial
        :title="'Тип (Тип профиля заготовки)'"
        :items="state.allTypeMaterials"
        :type="'typeMaterial'"
        :subtypeMaterialId="null"
        :typeMaterialId="null"
        :count="state.getMaterialTypesCount"
        :instans="Number(state.instance)"
        :pagination_req="'fetchAllTypeMaterialPagination'"
        @clickMat="clickMat"
        @unmount_clear_items="clearTypeMaterial"
      />
      <div class="btn-control" v-if="state.hasAcess">
        <button
          class="btn-add btn-small"
          @click="createEditMat('typeMaterial')"
        >
          Создать
        </button>
        <button
          class="btn-small"
          @click="createEditMat('typeMaterial', 'edit')"
        >
          Редактировать
        </button>
        <button class="btn-small" @click="removeItem('typeMaterial')">
          Удалить
        </button>
      </div>
    </div>
    <div class="cont">
      <TableMaterial
        :instans="Number(state.instance)"
        :title="'Подтип (Материал заготовки)'"
        :items="state.allSubTypeMaterial"
        :type="'subtypeMaterial'"
        :subtypeMaterialId="null"
        :typeMaterialId="state.typeMaterialId"
        :count="state.getSubtypeMaterialsCount"
        :pagination_req="'fetchAllSubtypeMaterialPagination'"
        @clickMat="clickMat"
        @unmount_clear_items="clearSubtypeMaterial"
      />
      <div class="btn-control" v-if="state.hasAcess">
        <button
          class="btn-add btn-small"
          @click="createEditMat('subtypeMaterial')"
        >
          Создать
        </button>
        <button
          class="btn-small"
          @click="createEditMat('subtypeMaterial', 'edit')"
        >
          Редактировать
        </button>
        <button class="btn-small" @click="removeSubtype">Удалить</button>
      </div>
    </div>
    <AddEditMat
      @unmount="unmount"
      :typeObject="state.typeObject"
      :typeMaterial="state.selectInstance"
      v-if="state.keyModals"
      :key="state.keyModals"
      :type_open="typeOpenModal"
    />
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup>
import { random } from 'lodash';
import AddEditMat from '@/components/Materials/AddEditMat';
import TableMaterial from '@/components/Materials/TableMaterial';
import { showMessage } from '@/js';
import { computed, onMounted, reactive } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth.ts';
import { useMaterialStore } from '@/stores/material';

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

  typeObject: 'typeMaterial', // subtypeMaterial
  selectInstance: null,
  instance: 1,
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

const unmount = async res => {
  if (!res) return 0;

  const data = {
    name: res.name
  };

  state.loader = true;
  // Сохраняем/Обновляем ТИП
  if (state.typeObject === 'typeMaterial') {
    data.characteristics = res?.characteristics;

    if (res?.typeMaterial) {
      data.id = res.typeMaterial?.id;

      await materialStore.updateTypeMaterial(data);
    } else await materialStore.createMaterialType(data);
  }

  // Сохраняем/Обновляем ПОДТИП
  if (state.typeObject === 'subtypeMaterial') {
    if (!state.material?.id) {
      state.loader = false;
      return showMessage('', 'Тип не выбран или произошла ошибка', 'w');
    }

    data.density = res.density;
    data.instance_type = state.instance;
    data.parentMaterialId = state.material?.id || res.typeMaterial?.id;

    if (res?.typeMaterial) {
      data.parentMaterialId = null;
      data.id = res.typeMaterial?.id;

      await materialStore.updateSubtypeMaterial(data);
    } else await materialStore.createSubType(data);
  }

  state.loader = false;
};

const clearSubtypeMaterial = () => {
  materialStore.clearSubtypeMaterial();
};

const clearTypeMaterial = () => {
  materialStore.clearTypeMaterial();
};
const createEditMat = (typeMat, typeOpen = 'create') => {
  state.typeObject = typeMat;
  if (typeOpen === 'create') {
    state.selectInstance = null;
    if (typeMat === 'subtypeMaterial' && !state.material) {
      return showMessage('', 'Сначала выберите тип', 'i');
    }
  }

  if (typeOpen === 'edit') {
    if (typeMat === 'typeMaterial') state.selectInstance = state.material;
    else if (typeMat === 'subtypeMaterial') {
      state.selectInstance = state.subtype;
    } else state.selectInstance = null;
  }
  state.typeOpenModal = typeOpen;
  state.keyModals = random(1, 999);
};

const clickMat = (mat, type) => {
  if (type == 'typeMaterial') {
    state.material = mat;
    state.typeMaterialId = mat.id;
  }
  if (type == 'subtypeMaterial') {
    state.subtype = mat;
  }
};

const removeSubtype = () => {
  if (!state.subtype) return null;
  materialStore.deleteSubtype(state.subtype.id);
};

const removeItem = (type = 'typeMaterial') => {
  if (!state.material) return 0;

  if (type == 'typeMaterial') {
    materialStore.removeMaterialType(state.material.id);
    state.material = null;
  }
};

onMounted(async () => {
  const { instance: instanceType } = route.params;

  materialStore.getInstansMaterial(instanceType);

  if (instanceType == 1) state.titlePage = '3. Материалы (типы и подтипы)';
  if (instanceType == 2)
    state.titlePage = '4. Покупные Детали (типы и подтипы)';
  if (instanceType == 3)
    state.titlePage = '5. Расходные материалы (типы и подтипы)';

  state.instance = instanceType;

  materialStore.throwInstans();
});
</script>

<style scoped></style>
