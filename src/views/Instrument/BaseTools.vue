<template>
  <h3 data-testid="BaseTools-Title-BaseInstrument">
    База инструмента и оснастки
  </h3>

  <div class="main_content" data-testid="BaseTools-MainContent">
    <div class="body_table" data-testid="BaseTools-Body-Title">
      <TableInstrumentList data-testid="BaseTools-TableInstrumentList" />

      <div
        class="btn-control btn-control-tools-w"
        style="margin-top: 10px"
        v-if="state.hasAcess"
        data-testid="BaseTools-Button-Control"
      >
        <button
          class="btn-small btn-add"
          @click="$router.push({ path: '/instrument/add/create/' })"
          data-testid="BaseTools-Button-Create"
        >
          Создать
        </button>
        <button
          class="btn-small btn-add"
          @click="addCopy"
          data-testid="BaseTools-Button-CreateCopy"
        >
          Создать копированием
        </button>
        <button
          class="btn-small"
          @click="edit"
          data-testid="BaseTools-Checkbox-Attention"
        >
          Редактировать
        </button>
      </div>
      <div
        class="btn-control btn-control-tools-w"
        data-testid="BaseTools-HasAcessBlock"
        v-if="state.hasAcess"
      >
        <button
          class="btn-small"
          @click="banned"
          data-testid="BaseTools-Button-Archive"
        >
          В архив
        </button>
      </div>
    </div>

    <div
      class="right_info_block"
      data-testid="BaseTools-RightInfo"
      v-if="state.getOneNameInstrument?.name"
    >
      <div class="block" data-testid="BaseTools-Block">
        <h3 data-testid="BaseTools-Title-ShortInfo">
          Краткая Информация о инструменте или оснастки
        </h3>
        <p>
          <span class="title_span" data-testid="BaseTools-Span-Name"
            >Наименование: </span
          ><span npo-copy data-testid="BaseTools-Span-NameValue">{{
            state.getOneNameInstrument.name
          }}</span>
        </p>
        <MediaSlider
          v-if="state.getOneNameInstrument.documents.length"
          :data="state.getOneNameInstrument.documents"
          :key="state.getOneNameInstrument.documents"
          data-testid="BaseTools-MediaSlider"
        />
        <div data-testid="BaseTools-Block">
          <span data-testid="BaseTools-Title">Описание / Примечание</span>
          <textarea
            maxlength="250"
            style="width: 90%; height: 120px"
            cols="30"
            rows="10"
            :value="state.getOneNameInstrument.description"
            data-testid="BaseTools-Textarea-Description"
          >
          </textarea>
        </div>
        <div
          data-testid="BaseTools-Documents"
          v-if="state.getOneNameInstrument.documents.length"
        >
          <h3 data-testid="BaseTools-Title-Documents">Документы</h3>
          <table style="width: 100%" data-testid="BaseTools-Table">
            <thead data-testid="BaseTools-Thead">
              <tr data-testid="BaseTools-TableRow">
                <th data-testid="BaseTools-TableHead">Файл</th>
              </tr>
            </thead>
            <tbody data-testid="BaseTools-Tbody">
              <tr
                class="td-row"
                v-for="doc in state.getOneNameInstrument.documents"
                :key="doc"
                @click="setDocs(doc)"
                :data-testid="`BaseTools-TableRow-Document${doc.id}`"
              >
                <td data-testid="BaseTools-TableRow-Name">{{ doc.name }}</td>
              </tr>
            </tbody>
          </table>
          <div class="btn-control" data-testid="BaseTools-ButtonControl">
            <button
              class="btn-small"
              @click="openDock"
              data-testid="BaseTools-Button-Open"
            >
              Открыть
            </button>
          </div>
          <ModalOpenFile
            :parametrs="state.itemFiles"
            v-if="state.showFile"
            :key="state.keyWhenModalGenerateFileOpen"
            :data-testid="`BaseTools-ModalOpenFile${state.keyWhenModalGenerateFileOpen}`"
          />
        </div>
        <h3
          @click="providershow"
          style="cursor: pointer"
          data-testid="BaseTools-Title-Providers"
        >
          Поставщики {{ state.getOneNameInstrument.providers.length }}
        </h3>
        <ModalProvider
          :allProvider="state.getOneNameInstrument.providers"
          :key="state.keyProvidersModal"
          v-if="state.showProviders"
          :data-testid="`BaseTools-ModalProvider${state.keyProvidersModal}`"
        />
      </div>
    </div>
    <Loader v-if="state.loader" data-testid="BaseTools-Loader" />
  </div>
</template>
<script setup lang="ts">
import { isEmpty, random } from 'lodash';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import MediaSlider from '@/components/FileBase/MediaSlider';
import { computed, reactive } from 'vue';
import ModalProvider from '@/components/BaseProvider/ModalProvider';
import { useRouter } from 'vue-router';
import { useInstrumentStore } from '@/stores/instrument';
import { useAuthStore } from '@/stores/auth';
import TableInstrumentList from '@/components/Instrument/TableInstrumentList';
const router = useRouter();

const instrumentStore = useInstrumentStore();
const authStore = useAuthStore();
const state = reactive({
  itemFiles: null,
  showFile: false,
  showProviders: false,
  keyProvidersModal: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  span: null,
  loader: false,

  getOneNameInstrument: computed(() => instrumentStore.getOneNameInstrument),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseTools', 'changeEverything')
  )
});

const edit = () => {
  if (!state.getOneNameInstrument) return 0;
  router.push({
    path: `/instrument/edit/false/${state.getOneNameInstrument.id}`
  });
};

const addCopy = () => {
  if (!state.getOneNameInstrument) return 0;
  router.push({
    path: `/instrument/edit/true/${state.getOneNameInstrument.id}`
  });
};

const banned = async () => {
  if (!state.getOneNameInstrument) return 0;
  await instrumentStore.banNameInstrument(state.getOneNameInstrument.id);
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
  if (state.getOneNameInstrument.providers.length > 0) {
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
  margin-top: 40px;
  width: 450px;
}

.btn-control-tools-w {
  width: 1100px;
}
</style>
