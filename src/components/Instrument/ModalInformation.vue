<template>
  <div class="right-menu-modal informat">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <div
          class="right_info_block"
          v-if="state.getOneNameInstrument && state.getOneNameInstrument.name"
        >
          <div class="block">
            <h3>Краткая Информация об инструменте или оснастки</h3>
            <p class="name_parg">
              <span class="title_span">Наименование: </span
              ><span>{{ state.getOneNameInstrument.name }}</span>
            </p>
            <MediaSlider
              :width="'width: 93%;'"
              v-if="state.getOneNameInstrument.documents.length"
              :data="state.getOneNameInstrument.documents"
              :key="state.getOneNameInstrument.documents"
            />
            <button
              style="width: 98%"
              v-if="state.getOneNameInstrument"
              @click="
                $router.push({
                  path: `/instrument/edit/false/${state.getOneNameInstrument.id}`
                })
              "
              class="btn"
            >
              Полная Информация
            </button>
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
            <div v-if="state.getOneNameInstrument.documents.length > 0">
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
              <OpensFile
                :parametrs="state.temFiles"
                v-if="state.showFile"
                :key="state.keyWhenModalGenerateFileOpen"
              />
            </div>
            <h3 @click="providershow" style="cursor: pointer">
              Поставищики {{ state.getOneNameInstrument.providers.length }}
            </h3>
            <ShowProvider
              :allProvider="state.getOneNameInstrument.providers"
              :key="state.keyProvidersModal"
              v-if="state.showProviders"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { isEmpty, random } from 'lodash';
import OpensFile from '@/components/FileBase/OpenFile';
import MediaSlider from '@/components/FileBase/MediaSlider';
import ShowProvider from '@/components/BaseProvider/ProviderModal';

import { computed, onMounted, reactive } from 'vue';
import { useStore } from 'vuex';
import { useModal } from '../../mixins/composable/useModal';

const emits = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const props = defineProps(['id']);
const store = useStore();
const state = reactive({
  inputs: '',
  itemFiles: null,
  showFile: false,
  showProviders: false,
  keyProvidersModal: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  allTInstrument: computed(() => store.getters.allTInstrument),
  allPTInstrument: computed(() => store.getters.allPTInstrument),
  allPPTInstrument: computed(() => store.getters.allPPTInstrument),
  getOneNameInstrument: computed(() => store.getters.getOneNameInstrument)
});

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
onMounted(async () => {
  if (!props.id) return destroyModalF();
  await store.dispatch('fetchOneNameInstrument', props.id);
});
</script>
<style scoped>
.right-menu-p > input {
  width: 70%;
}
.input_znach {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  flex-direction: column;
}
.input_znach p {
  display: flex;
  justify-content: space-between;
  margin-right: 5px;
  margin-left: 5px;
  margin: 0;
  width: 100%;
}
.select-small {
  font-size: 14px;
  padding: 5px;
  font-weight: bolder;
}
.block p * {
  margin-left: 10px;
}
.block p {
  display: flex;
  justify-content: flex-start;
}
.block p input {
  width: 76%;
}
.select-small {
  width: 100%;
  height: 100%;
  margin: 0;
  border: none;
}
.p-types {
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
}
.p-types span:first-child {
  font-weight: bold;
}
table {
  user-select: none;
}
</style>
