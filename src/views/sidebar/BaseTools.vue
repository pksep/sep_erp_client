<template>
  <h3>База инструмента и оснастки</h3>
  <div class="type-issue">
    <span ref="allRefs" class="active" @click="e => instansTools(0, e.target)"
      >Все</span
    >
    <span @click="e => instansTools(1, e.target)">Инструмент</span>
    <span @click="e => instansTools(2, e.target)">Оснастка</span>
    <span @click="e => instansTools(3, e.target)">Мерительный инструмент</span>
  </div>
  <div class="main_content">
    <div class="body_table">
      <div>
        <DynamicComponentTable
          :title="'Тип (инструмента или оснастки)'"
          :items="state.allTInstrument"
          @search="serhType"
          @clickMat="clickTInstrument"
        />
        <DynamicComponentTable
          :title="'Подтип'"
          :items="state.allPTInstrument"
          @search="serhPType"
          @clickMat="clickPTInstrument"
        />
        <DynamicComponentTable
          :title="' Наименование (Марка / типоразмер)'"
          :items="state.allPPTInstrument"
          :attention="true"
          @unmount_attention="unmount_attention"
          @search="serhName"
          @clickMat="clickPPTInstrument"
        />
      </div>
      <div
        class="btn-control btn-control-tools-w"
        style="margin-top: 10px"
        v-if="state.hasAcess"
      >
        <button
          class="btn-small btn-add"
          @click="$router.push({ path: '/instrument/add/create/' })"
        >
          Создать
        </button>
        <button class="btn-small btn-add" @click="addCopy">
          Создать копированием
        </button>
        <button class="btn-small" @click="edit">Редактировать</button>
      </div>
      <div class="btn-control btn-control-tools-w" v-if="state.hasAcess">
        <button class="btn-small" @click="banned">В архив</button>
      </div>
    </div>

    <div class="right_info_block" v-if="state.getOneNameInstrument.name">
      <div class="block">
        <h3>Краткая Информация о инструменте или оснастки</h3>
        <p>
          <span class="title_span">Наименование: </span
          ><span>{{ state.getOneNameInstrument.name }}</span>
        </p>
        <MediaSlider
          v-if="state.getOneNameInstrument.documents.length"
          :data="state.getOneNameInstrument.documents"
          :key="state.getOneNameInstrument.documents"
        />
        <div>
          <span>Описание / Примечание</span>
          <textarea
            maxlength="250"
            style="width: 90%; height: 120px"
            cols="30"
            rows="10"
            :value="state.getOneNameInstrument.description"
          >
          </textarea>
        </div>
        <div v-if="state.getOneNameInstrument.documents.length">
          <h3>Документы</h3>
          <table style="width: 100%">
            <tr>
              <th>Файл</th>
            </tr>
            <tr
              class="td-row"
              v-for="doc in state.getOneNameInstrument.documents"
              :key="doc"
              @click="setDocs(doc)"
            >
              <td>{{ doc.name }}</td>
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
          Поставщики {{ state.getOneNameInstrument.providers.length }}
        </h3>
        <ModalProvider
          :allProvider="state.getOneNameInstrument.providers"
          :key="state.keyProvidersModal"
          v-if="state.showProviders"
        />
      </div>
    </div>
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup>
import { isEmpty, random } from 'lodash';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import MediaSlider from '@/components/FileBase/MediaSlider';
import DynamicComponentTable from '@/UI/DynamicComponentTable';
import ModalProvider from '@/components/BaseProvider/ModalProvider';
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useInstrumentStore } from '@/stores/instrument.ts';
import { useAuthStore } from '@/stores/auth.ts';
const router = useRouter();

const instrumentStore = useInstrumentStore();
const authStore = useAuthStore();
const state = reactive({
  TInstrument: null,
  PTInstrument: null,
  PPTInstrument: null,
  itemFiles: null,
  showFile: false,
  showProviders: false,
  keyProvidersModal: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  span: null,
  loader: false,

  allTInstrument: computed(() => instrumentStore.allTInstrument),
  allPTInstrument: computed(() => instrumentStore.allPTInstrument),
  allPPTInstrument: computed(() => instrumentStore.allPPTInstrument),
  getOneNameInstrument: computed(() => instrumentStore.getOneNameInstrument),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseTools', 'changeEverything')
  )
});

const allRefs = ref(null);

const unmount_attention = () => {
  instrumentStore.filterToAttentionTools();
};

const clickTInstrument = instrument => {
  state.TInstrument = instrument;
  instrumentStore.filterAllpInstrument(instrument);
};

const clickPTInstrument = async PTInstrument => {
  state.PTInstrument = PTInstrument;
  await instrumentStore.getAllPTInstances(PTInstrument.id);
};

const clickPPTInstrument = async PPTInstrument => {
  state.PPTInstrument = PPTInstrument;
  await instrumentStore.fetchOneNameInstrument(PPTInstrument.id);
};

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

const instansTools = (tools, span) => {
  if (!state.span) state.span = allRefs.value;
  if (span.classList.contains('active')) return 0;
  state.span.classList.remove('active');
  span.classList.add('active');
  state.span = span;
  instrumentStore.getInstansTools(tools);
};

const serhType = inst => {
  instrumentStore.searchTypeInst(inst);
};

const serhPType = inst => {
  instrumentStore.searchPTInst(inst);
};

const serhName = inst => {
  instrumentStore.searchNameInst(inst);
};

onMounted(async () => {
  state.loader = true;
  instrumentStore.throwInstansInstruments();
  await instrumentStore.fetchAllInstruments();
  await instrumentStore.getPTInstrumentList();
  await instrumentStore.getAllNameInstrument();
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

.btn-control-tools-w {
  width: 1100px;
}
</style>
