<template>
  <h3 data-testid="BaseEquipment-Title-BaseEquipment">База Оборудования</h3>
  <div class="main_content" data-testid="BaseEquipment-Div-MainContent">
    <div class="body_table" data-testid="BaseEquipment-Div-BodyTable">
      <TableEquipmentList
        data-testid="BaseEquipment-Component-TableEquipmentList"
      />
      <div
        class="btn-control btn-control-eq-w"
        style="margin-top: 10px"
        v-if="state.hasAcess"
        data-testid="BaseEquipment-Div-ButtonControls"
      >
        <button
          class="btn-small btn-add"
          @click="$router.push({ path: '/equipment/add' })"
          data-testid="BaseEquipment-Button-Create"
        >
          Создать
        </button>
        <button
          class="btn-small btn-add"
          @click="copyEquipment"
          data-testid="BaseEquipment-Button-CreateCopy"
        >
          Создать копированием
        </button>
        <button
          class="btn-small"
          @click="edit"
          data-testid="BaseEquipment-Button-Edit"
        >
          Редактировать
        </button>
      </div>
      <div
        class="btn-control btn-control-eq-w"
        v-if="state.hasAcess"
        data-testid="BaseEquipment-Div-ArchiveButton"
      >
        <button
          class="btn-small"
          @click="banned"
          data-testid="BaseEquipment-Button-Archive"
        >
          В архив
        </button>
      </div>
    </div>

    <div
      class="right_info_block"
      v-if="state.equipment?.name"
      data-testid="BaseEquipment-Div-RightInfoBlock"
    >
      <div class="block" data-testid="BaseEquipment-Div-Block">
        <h3 data-testid="BaseEquipment-Title-ShortInfo">
          Краткая Информация об оборудовании
        </h3>
        <p data-testid="BaseEquipment-Paragraph-Name">
          <span class="title_span" data-testid="BaseEquipment-Label-Name"
            >Наименование: </span
          ><span npo-copy>{{ state.equipment?.name }}</span>
        </p>
        <MediaSlider
          v-if="state.equipment?.documents?.length"
          :data="state.equipment.documents"
          :key="state.equipment.documents"
          data-testid="BaseEquipment-Component-MediaSlider"
        />
        <div data-testid="BaseEquipment-Div-Description">
          <span data-testid="BaseEquipment-Label-Description"
            >Описание / Примечание</span
          >
          <textarea
            maxlength="250"
            style="width: 90%; height: 120px"
            cols="30"
            rows="10"
            :value="state.equipment?.description"
            data-testid="BaseEquipment-Textarea-Description"
          ></textarea>
        </div>
        <div
          v-if="state.equipment?.documents?.length > 0"
          data-testid="BaseEquipment-Div-Documents"
        >
          <h3 data-testid="BaseEquipment-Title-Documents">Документы</h3>
          <table
            style="width: 100%"
            data-testid="BaseEquipment-Table-Documents"
          >
            <thead data-testid="BaseEquipment-Header">
              <tr data-testid="BaseEquipment-Row-TableHeader">
                <th data-testid="BaseEquipment-Header-Title">Файл</th>
              </tr>
            </thead>
            <tbody>
              <tr data-testid="BaseEquipment-Row-Empty"></tr>
              <tr
                class="td-row"
                v-for="doc in state.equipment?.documents"
                :key="doc"
                @click="setDocs(doc)"
                :data-testid="`BaseEquipment-Row-Document${doc.id}`"
              >
                <td data-testid="BaseEquipment-Cell-DocumentName">
                  {{ doc.name }}
                </td>
              </tr>
            </tbody>
          </table>
          <div
            class="btn-control"
            data-testid="BaseEquipment-Div-OpenDocumentsButton"
          >
            <button
              class="btn-small"
              @click="openDock"
              data-testid="BaseEquipment-Button-OpenDocuments"
            >
              Открыть
            </button>
          </div>
          <ModalOpenFile
            :parametrs="state.itemFiles"
            v-if="state.showFile"
            :key="state.keyWhenModalGenerateFileOpen"
            :data-testid="`BaseEquipment-Component-ModalOpenFile${state.keyWhenModalGenerateFileOpen}`"
          />
        </div>
        <h3
          @click="providershow"
          style="cursor: pointer"
          data-testid="BaseEquipment-Title-Providers"
        >
          Поставищики {{ state.equipment?.providers?.length }}
        </h3>
        <ModalProvider
          :allProvider="state.equipment?.providers"
          :key="state.keyProvidersModal"
          v-if="state.showProviders"
          :data-testid="`BaseEquipment-Component-ModalProvider${state.keyProvidersModal}`"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { isEmpty, random } from 'lodash';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import MediaSlider from '@/components/FileBase/MediaSlider';
import { computed, reactive } from 'vue';
import ModalProvider from '@/components/BaseProvider/ModalProvider';
import { useRouter } from 'vue-router';
import { useEquipmentStore } from '@/stores/equipment';
import { useAuthStore } from '@/stores/auth';
import TableEquipmentList from '@/components/Equipment/TableEquipmentList';

const authStore = useAuthStore();
const equipmentStore = useEquipmentStore();
const router = useRouter();
const state = reactive({
  loader: false,
  itemFiles: null,
  showFile: false,
  showProviders: false,
  keyProvidersModal: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),

  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseEquipment', 'changeEverything')
  ),

  equipment: computed(() => equipmentStore.equipment),
  getAuth: computed(() => authStore.getAuth)
});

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
