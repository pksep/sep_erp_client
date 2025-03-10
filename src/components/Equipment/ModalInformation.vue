<template>
  <div class="right-menu-modal informat" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalInformation-destroyModalLeft-destroyModalLeft"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalInformation-destroyModalRight-destroyModalRight"
    >
      <div :style="hiddens" data-testid="ModalInformation-Hiddens">
        <div
          class="right_info_block"
          v-if="state.equipment && state.equipment.name"
          data-testid="ModalInformation-RightInfoBlock"
        >
          <div class="block" data-testid="ModalInformation-Block-Block">
            <h3 data-testid="ModalInformation-Block-Title">
              Краткая Информация об оборудовании
            </h3>
            <p data-testid="ModalInformation-Block-NameParagraph">
              <span
                data-testid="ModalInformation-Block-NameText"
                class="title_span"
                >Наименование: </span
              ><span
                data-testid="ModalInformation-Block-EquipmentText"
                npo-copy
                >{{ state.equipment.name }}</span
              >
            </p>
            <MediaSlider
              :width="'width: 93%;'"
              v-if="state.equipment.documents.length"
              :data="state.equipment.documents"
              :key="state.equipment.documents"
              data-testid="ModalInformation-MediaSlider"
            />
            <button
              style="width: 98%"
              v-if="state.equipment"
              @click="
                $router.push({
                  path: `/equipment/edit/false/${state.equipment.id}`
                })
              "
              class="btn"
              data-testid="ModalInformation-ButtonFullInfo"
            >
              Полная Информация
            </button>
            <div data-testid="ModalInformation-Description">
              <span data-testid="ModalInformation-DescriptionSpan"
                >Описание / Примечание</span
              >
              <textarea
                maxlength="250"
                style="width: 90%; height: 120px"
                cols="30"
                rows="10"
                :value="state.equipment.description"
                data-testid="ModalInformation-Description-Textarea"
              >
              </textarea>
            </div>
            <div
              v-if="state.equipment.documents.length > 0"
              data-testid="ModalInformation-Documents"
            >
              <h3 data-testid="ModalInformation-Documents-Headings">
                Документы
              </h3>
              <table
                style="width: 100%"
                data-testid="ModalInformation-Documents-File"
              >
                <thead data-testid="ModalInformation-Documents-Thead">
                  <tr data-testid="ModalInformation-Documents-Tr">
                    <th data-testid="ModalInformation-Documents-File">Файл</th>
                  </tr>
                </thead>
                <tbody data-testid="ModalInformation-Equpment-Tbody">
                  <tr
                    class="td-row"
                    v-for="doc in state.equipment.documents"
                    :key="doc.id"
                    @click="setDocs(doc)"
                    :data-testid="`ModalInformation-Equpment-Documents${doc.id}`"
                  >
                    <td :data-testid="`ModalInformation-Equpment-Td${doc.id}`">
                      {{ doc.name }}
                    </td>
                  </tr>
                </tbody>
              </table>
              <div
                class="btn-control"
                data-testid="ModalInformation-Equpment-BtnControl"
              >
                <button
                  class="btn-small"
                  @click="openDock"
                  data-testid="ModalInformation-Equpment-Open"
                >
                  Открыть
                </button>
              </div>
              <ModalOpenFile
                :parametrs="state.itemFiles"
                v-if="state.showFile"
                :key="state.keyWhenModalGenerateFileOpen"
                :data-testid="`ModalInformation-Equpment-ModalOpenFile${state.keyWhenModalGenerateFileOpen}`"
              />
            </div>
            <h3
              @click="providershow"
              v-if="!state.equipment.providers.length"
              style="cursor: pointer"
              data-testid="ModalInformation-Providers-Providers"
            >
              Поставищики {{ state.equipment.providers.length }}
            </h3>
            <ModalProvider
              :allProvider="state.equipment.providers"
              :key="state.keyProvidersModalEq"
              v-if="state.showProvidersEq"
              :data-testid="`ModalInformation-ModalProvider${state.keyProvidersModalEq}`"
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
 * /baseequipment База Оборудования
 * [DiscoveryConditions]:
 * Кликнул на ячейку в колонке Наименование(Марка / типоразмер) "Название оборудование"
 */

import { isEmpty, random } from 'lodash';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import MediaSlider from '@/components/FileBase/MediaSlider';
import ModalProvider from '@/components/BaseProvider/ModalProvider';
import { computed, onMounted, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useEquipmentStore } from '@/stores/equipment';
import { IModalInformationProps } from '@/components/Equipment/interfaces/interfaces';
import { useInstrumentStore } from '@/stores/instrument';

const equipmentStore = useEquipmentStore();
const instrumentStore = useInstrumentStore();

const emits = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);
const props = withDefaults(defineProps<IModalInformationProps>(), {});

const state = reactive({
  inputs: '',
  itemFiles: null,
  showFile: false,
  showProvidersEq: false,
  keyProvidersModalEq: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  equipment: computed(() => equipmentStore.equipment),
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
    state.keyProvidersModalEq = random(1, 999);
    state.showProvidersEq = true;
  }
};
onMounted(async () => {
  if (!props.id) return destroyModalF();
  await equipmentStore.fetchOneEquipment(props.id);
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
