<template>
  <h3>База техники и инвентаря</h3>
  <div class="main_content">
    <div class="body_table">
      <TableInventaryList />
      <div
        class="btn-control btn-control-tools-w"
        style="margin-top: 10px"
        v-if="state.hasAcess"
      >
        <button
          class="btn-small btn-add"
          @click="$router.push({ path: '/inventary/create/' })"
        >
          Создать
        </button>
        <button class="btn-small btn-add" @click="copy">
          Создать копированием
        </button>
        <button class="btn-small" @click="edit">Редактировать</button>
      </div>
      <div class="btn-control btn-control-tools-w" v-if="state.hasAcess">
        <button class="btn-small" @click="banned">В архив</button>
      </div>
    </div>

    <div class="right_info_block" v-if="state.getOneInventary?.name">
      <div class="block">
        <h3>Краткая Информация</h3>
        <p>
          <span class="title_span">Наименование: </span
          ><span>{{ state.getOneInventary.name }}</span>
        </p>
        <MediaSlider
          v-if="state.getOneInventary?.documents?.length"
          :data="state.getOneInventary.documents"
          :key="state.getOneInventary.documents"
        />
        <div>
          <span>Описание / Примечание</span>
          <textarea
            maxlength="250"
            style="width: 90%; height: 120px"
            cols="30"
            rows="10"
            :value="state.getOneInventary.description"
          >
          </textarea>
        </div>
        <div v-if="state.getOneInventary?.documents?.length">
          <h3>Документы</h3>
          <table style="width: 100%">
            <thead>
              <tr>
                <th>Файл</th>
              </tr>
            </thead>
            <tr>
              <tbody>
                <tr
                  class="td-row"
                  v-for="doc in state.getOneInventary.documents"
                  :key="doc"
                  @click="setDocs(doc)"
                >
                  <td>{{ doc.name }}</td>
                </tr>
              </tbody>
            </tr>
          </table>
          <div class="btn-control">
            <button class="btn-small" @click="openDock">Открыть</button>
          </div>
          <ModalOpenFile
            :parametrs="state.itemFiles"
            v-if="state.showFile"
            :key="state.keyWhenModalGenerateFileOpen"
          />
        </div>
        <h3 @click="providershow" style="cursor: pointer">
          Поставищики {{ state.getOneInventary?.providers?.length }}
        </h3>
        <ModalProvider
          :allProvider="state.getOneInventary.providers"
          :key="state.keyProvidersModal"
          v-if="state.showProviders"
        />
      </div>
    </div>
    <Loader v-if="state.loader" />
  </div>
</template>

<script setup lang="ts">
import { random, isEmpty } from 'lodash';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import MediaSlider from '@/components/FileBase/MediaSlider';
import { computed, reactive } from 'vue';
import ModalProvider from '@/components/BaseProvider/ModalProvider';
import { useRouter } from 'vue-router';
import { useInventaryStore } from '@/stores/inventary';
import { useAuthStore } from '@/stores/auth';
import TableInventaryList from '@/components/Inventary/TableInventaryList';

const router = useRouter();
const authStore = useAuthStore();
const inventaryStore = useInventaryStore();

const state = reactive({
  itemFiles: null,
  showFile: false,
  showProviders: false,
  keyProvidersModal: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  span: null,
  loader: false,

  getOneInventary: computed(() => inventaryStore.getOneInventary),
  hasRoleAcess: computed(() => authStore.hasRoleAccess),

  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseTech', 'changeEverything')
  )
});

const edit = () => {
  if (!state.getOneInventary) return 0;
  router.push({ path: `/inventary/edit/${state.getOneInventary.id}` });
};

const copy = () => {
  if (!state.getOneInventary) return 0;
  router.push({ path: `/inventary/copy/${state.getOneInventary.id}` });
};

const banned = async () => {
  if (!state.getOneInventary) return 0;
  await inventaryStore.banInventary(state.getOneInventary.id);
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
  if (state.getOneInventary.providers.length) {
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

.btn-control-tools-w {
  width: 1100px;
}
</style>
