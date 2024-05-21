<template>
  <div class="main-dive">
    <h3>{{ state.titlePage }}</h3>
    <div class="cont">
      <DynamicComponentTable
        :title="'Тип (Тип профиля заготовки)'"
        :items="state.allTypeMaterials"
        :type="'type'"
        @search="materialStore.searchTypeMutation"
        @clickMat="clickMat"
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
    <div class="cont">
      <DynamicComponentTable
        :title="'Подтип (Материал заготовки)'"
        :items="state.allSubTypeMaterial"
        :type="'SUBTYPE'"
        @clickMat="clickMat"
        @search="materialStore.searchSubtypeMaterial"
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
    <AddEditMat
      @unmount="unmount"
      :typeObject="state.typeObject"
      :typeMaterial="state.selectInstance"
      v-if="state.keyModals"
      :key="state.keyModals"
      :type_open="typeOpenModal"
      :instance="state.instance"
    />
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup>
import { random } from 'lodash';
import AddEditMat from '@/components/Materials/AddEditMat';
import DynamicComponentTable from '@/UI/DynamicComponentTable';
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

  typeObject: 'TYPE', // SUBTYPE
  selectInstance: null,
  instance: 1,

  allTypeMaterials: computed(() => materialStore.allTypeMaterials),
  allSubTypeMaterial: computed(() => materialStore.allSubTypeMaterial),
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
  if (state.typeObject === 'TYPE') {
    data.characteristics = res?.characteristics;

    if (res?.typeMaterial) {
      data.id = res.typeMaterial?.id;

      await materialStore.updateTypeMaterial(data);
    } else await materialStore.createMaterialType(data);
  }

  // Сохраняем/Обновляем ПОДТИП
  if (state.typeObject === 'SUBTYPE') {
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

const createEditMat = (typeMat, typeOpen = 'create') => {
  state.typeObject = typeMat;
  if (typeOpen === 'create') {
    state.selectInstance = null;
    if (typeMat === 'SUBTYPE' && !state.material) {
      return showMessage('', 'Сначала выберите тип', 'i');
    }
  }

  if (typeOpen === 'edit') {
    if (typeMat === 'TYPE') state.selectInstance = state.material;
    else if (typeMat === 'SUBTYPE') {
      state.selectInstance = state.subtype;
    } else state.selectInstance = null;
  }
  state.typeOpenModal = typeOpen;
  state.keyModals = random(1, 999);
};

const clickMat = (mat, type) => {
  if (type == 'type') state.material = mat;
  if (type == 'SUBTYPE') state.subtype = mat;
};

const removeSubtype = () => {
  if (!state.subtype) return null;
  materialStore.deleteSubtype(state.subtype.id);
};

const removeItem = (type = 'TYPE') => {
  if (!state.material) return 0;

  if (type == 'TYPE') {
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

  state.loader = true;
  await materialStore.getAllTypeMaterial();
  await materialStore.getAllSubtypeMaterial();
  state.loader = false;
});
</script>

<style scoped></style>
