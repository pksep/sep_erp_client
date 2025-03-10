<template>
  <h3 data-testid="BaseInventary-Title-InventoryBase">
    База техники и инвентаря
  </h3>
  <div class="main_content">
    <div class="body_table">
      <TableInventaryList data-testid="BaseInventary-Table-InventoryList" />
      <div
        class="btn-control btn-control-tools-w"
        style="margin-top: 10px"
        v-if="state.hasAcess"
        data-testid="BaseInventary-Div-ButtonControls"
      >
        <button
          class="btn-small btn-add"
          @click="$router.push({ path: '/inventary/create/' })"
          data-testid="BaseInventary-Button-Create"
        >
          Создать
        </button>
        <button
          class="btn-small btn-add"
          @click="copy"
          data-testid="BaseInventary-Button-CreateCopy"
        >
          Создать копированием
        </button>
        <button
          class="btn-small"
          @click="edit"
          data-testid="BaseInventary-Button-Edit"
        >
          Редактировать
        </button>
      </div>
      <div
        class="btn-control btn-control-tools-w"
        v-if="state.hasAcess"
        data-testid="BaseInventary-Div-ArchiveButton"
      >
        <button
          class="btn-small"
          @click="banned"
          data-testid="BaseInventary-Button-Archive"
        >
          В архив
        </button>
      </div>
    </div>

    <div
      class="right_info_block"
      v-if="state.getOneInventary?.name"
      data-testid="BaseInventary-Div-RightInfoBlock"
    >
      <div class="block" data-testid="BaseInventary-Div-Block">
        <h3 data-testid="BaseInventary-Title-ShortInfo">Краткая Информация</h3>
        <p data-testid="BaseInventary-Paragraph-ShortInfo">
          <span class="title_span" data-testid="BaseInventary-Span-NameTitle"
            >Наименование: </span
          ><span npo-copy data-testid="BaseInventary-Span-Name">{{
            state.getOneInventary.name
          }}</span>
        </p>
        <MediaSlider
          v-if="state.getOneInventary?.documents?.length"
          :data="state.getOneInventary.documents"
          :key="state.getOneInventary.documents"
          data-testid="BaseInventary-MediaSlider-Documents"
        />
        <div data-testid="BaseInventary-Div-Description">
          <span data-testid="BaseInventary-Span-DescriptionTitle"
            >Описание / Примечание</span
          >
          <textarea
            maxlength="250"
            style="width: 90%; height: 120px"
            cols="30"
            rows="10"
            :value="state.getOneInventary.description"
            data-testid="BaseInventary-Textarea-Description"
          >
          </textarea>
        </div>
        <div
          v-if="state.getOneInventary?.documents?.length"
          data-testid="BaseInventary-Div-Documents"
        >
          <h3 data-testid="BaseInventary-Title-Documents">Документы</h3>
          <table
            style="width: 100%"
            data-testid="BaseInventary-Table-Documents"
          >
            <thead>
              <tr data-testid="BaseInventary-TableHeader-Documents">
                <th data-testid="BaseInventary-TableHeader-File">Файл</th>
              </tr>
            </thead>
            <tbody data-testid="BaseInventary-TableBody-Documents">
              <tr data-testid="BaseInventary-TableRow-Empty"></tr>
              <tr
                class="td-row"
                v-for="doc in state.getOneInventary.documents"
                :key="doc.id"
                @click="setDocs(doc)"
                :data-testid="`BaseInventary-TableRow-Document${doc.id}`"
              >
                <td data-testid="BaseInventary-TableCell-DocumentName">
                  {{ doc.name }}
                </td>
              </tr>
            </tbody>
          </table>
          <div class="btn-control" data-testid="BaseInventary-Div-OpenButton">
            <button
              class="btn-small"
              @click="openDock"
              data-testid="BaseInventary-Button-Open"
            >
              Открыть
            </button>
          </div>
          <ModalOpenFile
            :parametrs="state.itemFiles"
            v-if="state.showFile"
            :key="state.keyWhenModalGenerateFileOpen"
            :data-testid="`BaseInventary-Modal-OpenFile${state.keyWhenModalGenerateFileOpen}`"
          />
        </div>
        <h3
          @click="providershow"
          style="cursor: pointer"
          data-testid="BaseInventary-Title-Providers"
        >
          Поставищики {{ state.getOneInventary?.providers?.length }}
        </h3>
        <ModalProvider
          :allProvider="state.getOneInventary.providers"
          :key="state.keyProvidersModal"
          v-if="state.showProviders"
          :data-testid="`BaseInventary-Modal-Providers${state.keyProvidersModal}`"
        />
      </div>
    </div>
    <Loader v-if="state.loader" data-testid="BaseInventary-Loader" />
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
