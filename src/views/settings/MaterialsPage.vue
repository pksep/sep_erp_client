<template>
  <div class="main-dive">
    <h3>{{ state.titlePage }}</h3>
    <div class="cont">
      <TableMaterial
        :title="'Тип (Тип профиля заготовки)'"
        :alltypeM="state.alltypeM"
        :type="'type'"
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
      <TableMaterial
        :title="'Подтип (Материал заготовки)'"
        :alltypeM="state.allPodTypeM"
        :type="'podT'"
        @clickMat="clickMat"
      />
      <div class="btn-control" v-if="state.hasAcess">
        <button class="btn-add btn-small" @click="createEditMat('PODTYPE')">
          Создать
        </button>
        <button class="btn-small" @click="createEditMat('PODTYPE', 'edit')">
          Редактировать
        </button>
        <button class="btn-small" @click="removePodType">Удалить</button>
      </div>
    </div>
    <AddEditMat
      @unmount="unmount"
      :typeObject="state.typeObject"
      :material="state.selectInstance"
      v-if="state.keyModals"
      :key="state.keyModals"
      :instance="state.instance"
    />
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup>
import { random } from 'lodash';
import AddEditMat from '@/components/Materials/AddEditMat';
import { useStore } from 'vuex';
import TableMaterial from '@/components/Materials/TableMaterial';
import { showMessage } from '../../js';
import { computed, onMounted, reactive } from 'vue';
import { useRoute } from 'vue-router';

const store = useStore();

const route = useRoute();

const state = reactive({
  titlePage: '',
  loader: false,
  keyModals: null,

  material: null,
  podType: null,

  typeObject: 'TYPE', // PODTYPE
  selectInstance: null,
  instance: 1,

  alltypeM: computed(() => store.getters.alltypeM),
  allPodTypeM: computed(() => store.getters.allPodTypeM),
  hasAcess: computed(() =>
    store.getters.hasRoleAcess('settings', 'changeEverything', 'material', true)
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

    if (res?.material) {
      data.id = res.material?.id;

      await store.dispatch('updateTypeM', data);
    } else await store.dispatch('createTypeM', data);
  }

  // Сохраняем/Обновляем ПОДТИП
  if (state.typeObject === 'PODTYPE') {
    if (!state.material.id)
      return showMessage('', 'Тип не выбран или произошла ошибка', 'e');
    data.density = res.density;
    data.instansMaterial = state.instance;
    data.parentMaterialId = state.material?.id;

    if (res?.material) {
      data.parentMaterialId = null;
      data.id = res.material?.id;

      await store.dispatch('updatePodMaterial', data);
    } else await store.dispatch('createPodType', data);
  }

  state.loader = false;
};

const createEditMat = (typeMat, typeOpen = 'create') => {
  state.typeObject = typeMat;
  if (typeOpen === 'create') {
    state.selectInstance = null;
    if (typeMat === 'PODTYPE' && !state.material) {
      return showMessage('', 'Сначала выберите тип', 'i');
    }
  }

  if (typeOpen === 'edit') {
    if (typeMat === 'TYPE') state.selectInstance = state.material;
    else if (typeMat === 'PODTYPE') {
      state.selectInstance = state.podType;
    } else state.selectInstance = null;
  }

  state.keyModals = random(1, 999);
};

const clickMat = (mat, type) => {
  if (type == 'type') state.material = mat;
  if (type == 'podT') state.podType = mat;
};

const removePodType = () => {
  if (!state.podType) return null;
  store.dispatch('deletePodType', state.podType.id);
};

const removeItem = (type = 'TYPE') => {
  if (!state.material) return 0;

  if (type == 'TYPE') {
    store.dispatch('removeMaterial', state.material.id);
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
  await store.dispatch('getAllPodTypeMaterial');
  state.loader = false;
});
</script>

<style scoped></style>
