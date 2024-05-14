<template>
  <h3>База Оборудования</h3>
  <div class="main_content">
    <div class="body_table">
      <div>
        <DynamicComponentTable
          :title="'Тип'"
          :items="state.allEquipmentType"
          @search="serhType"
          @clickMat="clickEquipmentType"
        />
        <DynamicComponentTable
          :title="'Подтип'"
          :items="state.allEquipmentPType"
          @search="serhPType"
          @clickMat="clickEquipmentPType"
        />
        <DynamicComponentTable
          :title="' Наименование (Марка / типоразмер)'"
          :items="state.allEquipment"
          :attention="true"
          @unmount_attention="unmount_attention"
          @search="serhEq"
          @sortToDate="sortToDate"
          @sortToMyObject="sortToMyObject"
          @clickMat="clickEquipment"
        />
      </div>
      <div
        class="btn-control btn-control-eq-w"
        style="margin-top: 10px"
        v-if="state.hasAcess"
      >
        <button
          class="btn-small btn-add"
          @click="$router.push({ path: '/equipment/add' })"
        >
          Создать
        </button>
        <button class="btn-small btn-add" @click="copyEquipment">
          Создать копированием
        </button>
        <button class="btn-small" @click="edit">Редактировать</button>
      </div>
      <div class="btn-control btn-control-eq-w" v-if="state.hasAcess">
        <button class="btn-small" @click="banned">В архив</button>
      </div>
    </div>

    <div class="right_info_block" v-if="state.equipment.name">
      <div class="block">
        <h3>Краткая Информация об оборудовании</h3>
        <p>
          <span class="title_span">Наименование: </span
          ><span>{{ state.equipment.name }}</span>
        </p>
        <MediaSlider
          v-if="state.equipment.documents.length"
          :data="state.equipment.documents"
          :key="state.equipment.documents"
        />
        <div>
          <span>Описание / Примечание</span>
          <textarea
            maxlength="250"
            style="width: 90%; height: 120px"
            cols="30"
            rows="10"
            :value="state.equipment.description"
          >
          </textarea>
        </div>
        <div v-if="state.equipment.documents.length > 0">
          <h3>Документы</h3>
          <table style="width: 100%">
            <tr>
              <th>Файл</th>
            </tr>
            <tr
              class="td-row"
              v-for="doc in state.equipment.documents"
              :key="doc"
              @click="setDocs(doc)"
            >
              <td>{{ doc.name }}</td>
            </tr>
          </table>
          <div class="btn-control">
            <button class="btn-small" @click="openDock">Открыть</button>
          </div>
          <OpensFile
            :parametrs="state.itemFiles"
            v-if="state.showFile"
            :key="state.keyWhenModalGenerateFileOpen"
          />
        </div>
        <h3 @click="providershow" style="cursor: pointer">
          Поставищики {{ state.equipment.providers.length }}
        </h3>
        <ShowProvider
          :allProvider="state.equipment.providers"
          :key="state.keyProvidersModal"
          v-if="state.showProviders"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { useStore } from 'vuex';
import { isEmpty, random } from 'lodash';
import OpensFile from '@/components/FileBase/OpenFile';
import MediaSlider from '@/components/FileBase/MediaSlider';
import DynamicComponentTable from '@/UI/DynamicComponentTable';
import ShowProvider from '@/components/BaseProvider/ProviderModal';
import { computed, onMounted, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useEquipmentStore } from '@/stores/equipment.ts';
import { useAuthStore } from '@/stores/auth.ts';

const store = useStore();
const authStore = useAuthStore();
const equipmentStore = useEquipmentStore();
const router = useRouter();
const state = reactive({
  loader: false,
  equipmentT: null,
  equipmentPT: null,
  itemFiles: null,
  showFile: false,
  showProviders: false,
  keyProvidersModal: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),

  hasAcess: computed(() =>
    store.getters.hasRoleAcess('baseEquipment', 'changeEverything')
  ),

  allEquipmentType: computed(() => equipmentStore.allEquipmentType),
  allEquipmentPType: computed(() => equipmentStore.allEquipmentPType),
  allEquipment: computed(() => equipmentStore.allEquipment),
  equipment: computed(() => equipmentStore.equipment),
  getAuth: computed(() => authStore.getAuth)
});

const unmount_attention = () => {
  equipmentStore.filterToAttentionEq();
};

const sortToDate = () => {
  equipmentStore.filterEquipmentToDate();
};

const sortToMyObject = () => {
  equipmentStore.filterEquipmentToMyObject(state.getAuth.id);
};

const clickEquipmentType = equipment => {
  state.equipmentT = equipment;
  equipmentStore.filterAllPTEquipment(state.equipmentT);
};

const clickEquipmentPType = async equipmentPT => {
  state.equipmentPT = equipmentPT;
  await equipmentStore.getOneEquipmentPType(state.equipmentPT.id);
};

const clickEquipment = async eq => {
  await equipmentStore.fetchOneEquipment(eq.id);
};

const edit = () => {
  if (isEmpty(state.equipment)) return 0;
  router.push({ path: `/equipment/edit/false/${state.equipment.id}` });
};

const copyEquipment = () => {
  if (isEmpty(state.equipment)) return 0;
  router.push({ path: `/equipment/edit/true/${state.equipment.id}` });
};

const banned = async () => {
  if (isEmpty(state.equipment)) return 0;
  await equipmentStore.banEquipment(state.equipment.id);
};

const setDocs = dc => {
  state.itemFiles = dc;
};

const openDock = () => {
  if (isEmpty(state.itemFiles)) return 0;
  state.showFile = true;
  state.keyWhenModalGenerateFileOpen = random(10, 999);
};

const providershow = () => {
  if (state.equipment.providers.length > 0) {
    state.keyProvidersModal = random(1, 999);
    state.showProviders = true;
  }
};

const serhType = eq => {
  equipmentStore.searchTypeEq(eq);
};

const serhPType = eq => {
  equipmentStore.searchPTypeEq(eq);
};

const serhEq = eq => {
  equipmentStore.searchEq(eq);
};

onMounted(async () => {
  state.loader = true;
  await equipmentStore.fetchAllEquipmentType();
  await equipmentStore.getAllEquipmentPType();
  await equipmentStore.fetchAllEquipment(true);
  state.loader = false;
});
</script>

<style scoped>
.title_span {
  font-weight: bold;
  font-size: 13px;
  color: #009fff;
}

.main_content {
  width: 1600px;
  display: flex;
  flex-direction: row;
}

.body_table {
  width: 1150px;
  display: flex;
  flex-direction: column;
}

.right_info_block {
  width: 450px;
}

.btn-control-eq-w {
  width: 1100px;
}
</style>
