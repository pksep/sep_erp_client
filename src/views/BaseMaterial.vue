<template>
  <div>
    <div class="nav-base-file-page">
      <div class="left-div-bfp">
        <h3>База материалов</h3>
        <div class="type-issue">
          <span
            ref="allRefElement"
            class="active"
            @click="e => instansMaterial(0, e.target)"
            >Все</span
          >
          <span @click="e => instansMaterial(1, e.target)"
            >Материалы для деталей</span
          >
          <span @click="e => instansMaterial(2, e.target)"
            >Покупные детали</span
          >
          <span @click="e => instansMaterial(3, e.target)"
            >Расходные материалы</span
          >
        </div>
        <div class="cont">
          <div>
            <TableMaterial
              :alltypeM="state.alltypeM"
              :title="
                state.instansLet != 0 && state.instansLet != 1
                  ? 'Тип (Категория)'
                  : 'Тип (Тип профиля заготовки)'
              "
              :type="'type'"
              @search="searchTypeM"
              @clickMat="clickMat"
            />
            <TableMaterial
              :alltypeM="state.allPodTypeM"
              :title="
                state.instansLet != 0 && state.instansLet != 1
                  ? 'Подтип (Материал)'
                  : 'Подтип (Материал заготовки)'
              "
              :type="'podM'"
              @search="searchPT"
              @clickMat="clickMat"
            />
            <TableMaterial
              :alltypeM="state.getOnePodMaterial"
              :title="'Наименование (Марка / типоразмер)'"
              :type="'podPM'"
              :attention="true"
              @unmount_attention="unmount_attention"
              @sortToDate="sortToDate"
              :hide_filter_responsibil="true"
              @search="searchM"
              @clickMat="clickMat"
            />
          </div>
          <div
            class="btn-control"
            style="margin-top: 10px"
            v-if="state.hasAcess"
          >
            <button
              class="btn-small btn-add"
              @click="$router.push({ path: `/material/add/create/0` })"
            >
              Создать
            </button>
            <button class="btn-small btn-add" @click="createCopy">
              Создать копированием
            </button>
            <button class="btn-small" @click="editMaterial">
              Редактировать
            </button>
          </div>
          <div class="btn-control" v-if="state.hasAcess">
            <button class="btn-small" @click="banPPM">В архив</button>
          </div>
        </div>
      </div>
      <TableNode v-if="state.podPodMaterial" :izd="state.podPodMaterial" />
      <OpensFile
        :parametrs="state.itemFiles"
        v-if="state.itemFiles != null"
        :key="state.keyWhenModalGenerateFileOpen"
      />
      <Loader v-if="state.loader" />
    </div>
  </div>
</template>
<script setup>
import random from 'lodash';
import { showMessage } from '@/js/';
import OpensFile from '@/components/FileBase/OpenFile';
import TableNode from '@/components/Materials/TableNode';
import { useStore } from 'vuex';
import TableMaterial from '@/components/Materials/TableMaterial';
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';

const store = useStore();
const router = useRouter();
const state = reactive({
  material: null,
  podMaterial: null,
  podPodMaterial: null,
  itemFiles: null,
  keyWhenModalGenerateFileOpen: random(10, 999),
  span: null,
  instansLet: 0,

  loader: false,

  alltypeM: computed(() => store.getters.alltypeM),
  allPodTypeM: computed(() => store.getters.allPodTypeM),
  getOnePodMaterial: computed(() => store.getters.getOnePodMaterial),
  hasAcess: computed(() =>
    store.getters.hasRoleAcess('baseMaterial', 'changeEverything')
  )
});

const allRefElement = ref(null);

const instansMaterial = (instans, span) => {
  if (!state.span) state.span = allRefElement.value;

  if (span.classList.contains('active')) return 0;
  state.span.classList.remove('active');
  span.classList.add('active');
  state.span = span;

  store.commit('getInstansMaterial', instans);
  state.instansLet = instans;
};

const unmount_attention = () => {
  store.commit('filterToAttentionMat');
};

const sortToDate = () => {
  store.commit('filterMaterialToDate');
};

const clickMat = async (mat, type) => {
  state.loader = true;

  if (type == 'type') {
    state.material = mat;
    store.commit('setOneTypeMMytation', mat);
    store.commit('filterByNameMaterial', mat);

    if (mat.podMaterials && mat.podMaterials.length && state.instansLet != 1)
      store.commit('filterMatByPodType', mat.podMaterials);
    else await store.dispatch('getAllPodTypeMaterial', 1);
  }

  if (type == 'podM') await store.dispatch('getOnePodType', mat.id);
  if (type == 'podPM') {
    state.podPodMaterial = mat;
    const material = await store.dispatch('fetchGetOnePPM', {
      id: mat.id,
      light: true
    });

    const includes = await store.dispatch('getIncludeForMaterial', {
      id: material.id,
      includes: ['documents', 'detals', 'cbeds', 'products', 'providers']
    });
    state.podPodMaterial = material;

    if (includes) {
      state.podPodMaterial.documents = includes.documents;
      state.podPodMaterial.detals = includes.detals;
      state.podPodMaterial.cbeds = includes.cbeds;
      state.podPodMaterial.products = includes.products;
      state.podPodMaterial.providers = includes.providers;
    }

    if (
      state.podPodMaterial.documents &&
      state.podPodMaterial.documents.length > 0
    ) {
      state.itemFiles = state.podPodMaterial.documents;
      state.keyWhenModalGenerateFileOpen = random(10, 999);
    }
  }

  state.loader = false;
};

const editMaterial = () => {
  if (!state.podPodMaterial) return 0;
  router.push({
    path: `/material/add/edit/${state.podPodMaterial.id}`
  });
};

const createCopy = () => {
  if (!state.podPodMaterial) return 0;
  router.push({
    path: `/material/add/copy/${state.podPodMaterial.id}`
  });
};

const banPPM = async () => {
  if (!state.podPodMaterial) return 0;

  state.loader = true;
  const res = await store.dispatch('bannedPPM', state.podPodMaterial.id);
  if (!res) return showMessage('', 'Произошла ошибка', 'e');
  showMessage('', 'Материал перемещен в архив', 's');
  state.loader = false;
};

const searchTypeM = str => {
  store.commit('searchTypeMutation', str);
};

const searchPT = str => {
  store.commit('searchPTypeMutation', str);
};

const searchM = str => {
  store.commit('searchMaterialMutation', str);
};

onMounted(async () => {
  state.loader = true;

  store.commit('clearCascheMaterial');
  await store.dispatch('getAllTypeMaterial');
  await store.dispatch('getAllPodTypeMaterial');
  await store.dispatch('fetchGetAllPPM');

  state.loader = false;
});
</script>
<style scoped>
.cont {
  display: flex;
  flex-direction: column;
}

.nav-base-file-page {
  display: flex;
}
</style>
