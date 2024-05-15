<template>
  <div class="main-dive">
    <h3>{{ state.titlePage }}</h3>
    <div class="cont">
      <DynamicComponentTable
        :title="'Тип (Тип профиля заготовки)'"
        :items="state.alltypeMaterials"
        :type="'type'"
        @search="searchTypeMutation"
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
        @search="searchSubtypeMaterial"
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
      :type_open="modalOpentype"
      :instance="state.instance"
    />
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup>
import { random } from 'lodash';
import AddEditMat from '@/components/Materials/AddEditMat';
import { useStore } from 'vuex';
import DynamicComponentTable from '@/UI/DynamicComponentTable';
import { showMessage } from '../../js';
import { computed, onMounted, reactive } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth.ts';

const store = useStore();
const authStore = useAuthStore();
const route = useRoute();

const state = reactive({
  titlePage: '',
  loader: false,
  keyModals: null,
  modalOpentype: null,

  material: null,
  subtype: null,

  typeObject: 'TYPE', // SUBTYPE
  selectInstance: null,
  instance: 1,

  alltypeMaterials: computed(() => store.getters.alltypeMaterials),
  allSubTypeMaterial: computed(() => store.getters.allSubTypeMaterial),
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

      await store.dispatch('updateTypeMaterial', data);
    } else await store.dispatch('createMaterialType', data);
  }

  // Сохраняем/Обновляем ПОДТИП
  if (state.typeObject === 'SUBTYPE') {
    if (!state.material.id)
      return showMessage('', 'Тип не выбран или произошла ошибка', 'e');
    data.density = res.density;
    data.instance_type = state.instance;
    data.parentMaterialId = state.material?.id;

    if (res?.typeMaterial) {
      data.parentMaterialId = null;
      data.id = res.typeMaterial?.id;

      await store.dispatch('updateSubtypeMaterial', data);
    } else await store.dispatch('createSubType', data);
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
  state.modalOpentype = typeOpen;
  state.keyModals = random(1, 999);
};

const clickMat = (mat, type) => {
  if (type == 'type') state.material = mat;
  if (type == 'SUBTYPE') state.subtype = mat;
};

const removeSubtype = () => {
  if (!state.subtype) return null;
  store.dispatch('deleteSubtype', state.subtype.id);
};

const removeItem = (type = 'TYPE') => {
  if (!state.material) return 0;

  if (type == 'TYPE') {
    store.dispatch('removeMaterialType', state.material.id);
    state.material = null;
  }
};

onMounted(async () => {
  const { instance: instanceType } = route.params;

  store.commit('getInstansMaterial', instanceType);

  if (instanceType == 1) state.titlePage = '3. Материалы (типы и подтипы)';
  if (instanceType == 2)
    state.titlePage = '4. Покупные Детали (типы и подтипы)';
  if (instanceType == 3)
    state.titlePage = '5. Расходные материалы (типы и подтипы)';

  state.instance = instanceType;

  store.commit('throwInstans');

  state.loader = true;
  await store.dispatch('getAllTypeMaterial');
  await store.dispatch('getAllSubtypeMaterial');
  state.loader = false;
});
</script>

<style scoped></style>
