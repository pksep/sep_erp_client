<template>
  <div class="right-menu-modal informat" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalMaterialInformation-LeftCloseButton"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalMaterialInformation-RightContent"
    >
      <div :style="hiddens" data-testid="ModalMaterialInformation-Hiddens">
        <div
          class="right_info_block"
          v-if="state.getOneMaterial && state.getOneMaterial.name"
          data-testid="ModalMaterialInformation-Block"
        >
          <div class="block">
            <h3 data-testid="ModalMaterialInformation-Title">
              Краткая Информация об Материале
            </h3>
            <p data-testid="ModalMaterialInformation-NameParagraph">
              <span
                class="title_span"
                data-testid="ModalMaterialInformation-NameLabel"
                >Наименование: </span
              ><span
                npo-copy
                data-testid="ModalMaterialInformation-NameValue"
                >{{ state.getOneMaterial.name }}</span
              >
            </p>
            <MediaSlider
              :width="'width: 93%;'"
              v-if="state.getOneMaterial.documents?.length"
              :data="state.getOneMaterial?.documents"
              :key="state.getOneMaterial?.documents"
              data-testid="ModalMaterialInformation-MediaSlider"
            />
            <button
              style="width: 98%"
              v-if="state.getOneMaterial"
              @click="
                router.push({
                  path: `/material/add/edit/${state.getOneMaterial.id}`
                })
              "
              class="btn"
              data-testid="ModalMaterialInformation-FullInfoButton"
            >
              Полная Информация
            </button>
            <div data-testid="ModalMaterialInformation-DescriptionTextarea">
              <span data-testid="ModalMaterialInformation-Description"
                >Описание / Примечание</span
              >
              <textarea
                maxlength="250"
                style="width: 90%; height: 120px"
                cols="30"
                rows="10"
                :value="state.getOneMaterial.description"
                data-testid="ModalMaterialInformation-DescriptionTextarea"
              ></textarea>
            </div>
            <div
              v-if="state.getOneMaterial.documents?.length > 0"
              data-testid="ModalMaterialInformation-Documents"
            >
              <h3 data-testid="ModalMaterialInformation-DocumentsTitle">
                Документы
              </h3>
              <table
                style="width: 100%"
                data-testid="ModalMaterialInformation-DocumentsTable"
              >
                <thead
                  data-testid="ModalMaterialInformation-DocumentsTableHeader"
                >
                  <tr
                    data-testid="ModalMaterialInformation-DocumentsTable-TableRow"
                  >
                    <th
                      data-testid="ModalMaterialInformation-DocumentsTableHeaderFile"
                    >
                      Файл
                    </th>
                  </tr>
                </thead>
                <tbody
                  data-testid="ModalMaterialInformation-DocumentsTableBody"
                >
                  <tr
                    class="td-row"
                    v-for="doc in state.getOneMaterial.documents"
                    :key="doc"
                    @click="setDocs(doc)"
                    :data-testid="`ModalMaterialInformation-DocumentsTableRow${doc.id}`"
                  >
                    <td
                      :data-testid="`ModalMaterialInformation-DocumentsTableRowFileName${doc.id}`"
                    >
                      {{ doc.name }}
                    </td>
                  </tr>
                </tbody>
              </table>
              <div
                class="btn-control"
                data-testid="ModalMaterialInformation-Button-Control"
              >
                <button
                  class="btn-small"
                  @click="openDock"
                  data-testid="ModalMaterialInformation-OpenButton"
                >
                  Открыть
                </button>
              </div>
              <ModalOpenFile
                :parametrs="state.itemFiles"
                v-if="state.showFile"
                :key="state.keyWhenModalGenerateFileOpen"
                :data-testid="`ModalMaterialInformation-OpenFile${state.keyWhenModalGenerateFileOpen}`"
              />
            </div>
            <h3
              @click="providershow"
              v-if="state.getOneMaterial?.providers?.length"
              style="cursor: pointer"
              data-testid="ModalMaterialInformation-ProvidersTitle"
            >
              Поставищики {{ state.getOneMaterial.providers.length }}
            </h3>
            <ModalProvider
              :allProvider="state.getOneMaterial.providers"
              :key="state.keyProvidersModalEq"
              v-if="state.showProvidersEq"
              :data-testid="`ModalMaterialInformation-ModalProvider${state.keyProvidersModalEq}`"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /cbed База сборочных единиц
 * [DiscoveryConditions]:
 * Кликнул на ячейку со сборочной единицей в модальном окне на кнопку -> "Полная спецификация" - "Наименование в Материалы для деталей"
 */

import { isEmpty, random } from 'lodash';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import MediaSlider from '@/components/FileBase/MediaSlider';
import ModalProvider from '@/components/BaseProvider/ModalProvider';
import { computed, onMounted, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useRouter } from 'vue-router';
import { useMaterialStore } from '@/stores/material';
import { IModalMaterialInformationProps } from '@/components/Materials/interfaces/interfaces';

const materialStore = useMaterialStore();
const router = useRouter();

const emits = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);
const props = withDefaults(defineProps<IModalMaterialInformationProps>(), {});

const state = reactive({
  itemFiles: null,
  showFile: false,
  showProvidersEq: false,
  keyProvidersModalEq: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  getOneMaterial: computed(() => materialStore.getOneMaterial)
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
  if (state.getOneMaterial.providers.length > 0) {
    state.keyProvidersModalEq = random(1, 999);
    state.showProvidersEq = true;
  }
};

onMounted(async () => {
  if (!props.id) return destroyModalF();

  await materialStore.fetchGetOneMaterial({ id: props.id, light: false });

  const { documents } = await materialStore.getIncludeForMaterial({
    id: props.id,
    includes: ['documents']
  });

  state.getOneMaterial.documents = documents ? documents : [];
});
</script>

<style scoped>
.informat {
  z-index: 99999999;
}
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
.out-btn-control {
  margin-top: 10px;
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
