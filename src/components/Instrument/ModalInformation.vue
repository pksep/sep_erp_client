<template>
  <div class="right-menu-modal informat" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalInformation-LeftClose"
    ></div>
    <div :class="destroyModalRight" data-testid="ModalInformation-RightContent">
      <div :style="hiddens" data-testid="ModalInformation-Hiddens">
        <div
          class="right_info_block"
          v-if="state.getOneNameInstrument && state.getOneNameInstrument.name"
          data-testid="ModalInformation-RightInfoBlock"
        >
          <div class="block" data-testid="ModalInformation-Block">
            <h3 data-testid="ModalInformation-BlockTitle">
              Краткая Информация об инструменте или оснастки
            </h3>
            <p data-testid="ModalInformation-BlockNameLabel">
              <span
                class="title_span"
                data-testid="ModalInformation-BlockNameSpan"
                >Наименование: </span
              ><span npo-copy data-testid="ModalInformation-BlockNameValue">{{
                state.getOneNameInstrument.name
              }}</span>
            </p>
            <MediaSlider
              :width="'width: 93%;'"
              v-if="state.getOneNameInstrument.documents.length"
              :data="state.getOneNameInstrument.documents"
              :key="state.getOneNameInstrument.documents"
              data-testid="ModalInformation-MediaSlider"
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
              data-testid="ModalInformation-FullInfoButton"
            >
              Полная Информация
            </button>
            <div data-testid="ModalInformation-DescriptionBlock">
              <span data-testid="ModalInformation-DescriptionSpan"
                >Описание / Примечание</span
              >
              <textarea
                maxlength="250"
                style="width: 90%; height: 120px"
                cols="30"
                rows="10"
                :value="state.getOneNameInstrument.description"
                data-testid="ModalInformation-DescriptionTextarea"
              >
              </textarea>
            </div>
            <div
              v-if="state.getOneNameInstrument.documents.length > 0"
              data-testid="ModalInformation-DocumentsBlock"
            >
              <h3 data-testid="ModalInformation-DocumentsTitle">Документы</h3>
              <table
                style="width: 100%"
                data-testid="ModalInformation-DocumentsTable"
              >
                <thead data-testid="ModalInformation-DocumentsTableHead">
                  <tr data-testid="ModalInformation-DocumentsTableHeadRow">
                    <th data-testid="ModalInformation-DocumentsTableHeadFile">
                      Файл
                    </th>
                  </tr>
                </thead>
                <tbody data-testid="ModalInformation-DocumentsTableBody">
                  <tr
                    class="td-row"
                    v-for="doc in state.getOneNameInstrument.documents"
                    :key="doc"
                    @click="setDocs(doc)"
                    :data-testid="`ModalInformation-DocumentsTableBody-TableRow${doc.id}`"
                  >
                    <td
                      :data-testid="`ModalInformation-DocumentsTableBody-TableCell${doc.id}`"
                    >
                      {{ doc.name }}
                    </td>
                  </tr>
                </tbody>
              </table>
              <div class="btn-control" data-testid="ModalInformation-Buttons">
                <button
                  class="btn-small"
                  @click="openDock"
                  data-testid="ModalInformation-OpenButton"
                >
                  Открыть
                </button>
              </div>
              <ModalOpenFile
                :parametrs="state.itemFiles"
                v-if="state.showFile"
                :key="state.keyWhenModalGenerateFileOpen"
              />
            </div>
            <h3
              @click="providershow"
              style="cursor: pointer"
              data-testid="ModalInformation-ProvidersTitle"
            >
              Поставищики {{ state.getOneNameInstrument.providers.length }}
            </h3>
            <ModalProvider
              :allProvider="state.getOneNameInstrument.providers"
              :key="state.keyProvidersModal"
              v-if="state.showProviders"
              :data-testid="`ModalInformation-ProvidersModal${state.keyProvidersModal}`"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { isEmpty, random } from 'lodash';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import MediaSlider from '@/components/FileBase/MediaSlider';
import ModalProvider from '@/components/BaseProvider/ModalProvider';

import { computed, onMounted, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useInstrumentStore } from '@/stores/instrument';
import { IModalInformationProps } from '@/components/Instrument/interfaces/interfaces';

const emits = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const props = withDefaults(defineProps<IModalInformationProps>(), {});
const instrumentStore = useInstrumentStore();

const state = reactive({
  inputs: '',
  itemFiles: null,
  showFile: false,
  showProviders: false,
  keyProvidersModal: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  getOneNameInstrument: computed(() => instrumentStore.getOneNameInstrument)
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
  await instrumentStore.fetchOneNameInstrument(props.id);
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
