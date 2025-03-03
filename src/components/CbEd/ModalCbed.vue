<template>
  <div class="right-menu-modal informat" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalCbed-destroyModalLeft"
    ></div>
    <div :class="destroyModalRight" data-testid="ModalCbed-destroyModalRight">
      <div :style="hiddens" data-testid="ModalCbed-hiddens">
        <div class="right_info_block" data-testid="ModalCbed-rightInfoBlock">
          <h3 data-testid="ModalCbed-Title">
            Краткая Информация о Сборочной Единице
          </h3>
          <div class="block" v-if="state.selectedCbEd">
            <p data-testid="ModalCbed-Paragraph-Name">
              <strong class="title-span">Наименование: </strong
              ><span
                npo-copy
                npo-copy-content
                data-testid="ModalCbed-Text-Name"
                >{{ state.selectedCbEd.name }}</span
              >
            </p>
            <p data-testid="ModalCbed-Paragraph-Designation">
              <strong data-testid="ModalCbed-TitleSpan" class="title-span"
                >Обозначение: </strong
              ><span
                npo-copy
                npo-copy-content
                data-testid="ModalCbed-Text-Designation"
                >{{ state.selectedCbEd.designation }}</span
              >
            </p>
            <MediaSlider
              :width="'width: 93%;'"
              v-if="state.selectedCbEd.documents.length"
              :data="state.selectedCbEd.documents"
              :key="state.selectedCbEd.documents"
              data-testid="ModalCbed-MediaSlider"
            />
            <div class="btn-control" data-testid="ModalCbed-Button-Control">
              <button
                style="width: 98%"
                class="btn"
                v-if="state.selectedCbEd"
                @click="openInNewTabHandle"
                data-testid="ModalCbed-btn-full-info"
              >
                Полная информация
              </button>
              <div @click="openDrafts" data-testid="ModalCbed-OpenDrafts">
                <unicon
                  name="share-alt"
                  fill="gray"
                  class="link_img"
                  style="width: 50px; margin-top: 15px"
                  data-testid="ModalCbed-Unicon-shareAlt"
                />
              </div>
            </div>
            <div data-testid="ModalCbed-Specification">
              <h3 data-testid="ModalCbed-Specification-Title">
                Спецификация Сборочной единицы
              </h3>
              <TableSpetification
                :key="state.selectedCbEd.id + state.selectedCbEd"
                :listCbed="state.listCbed"
                :listDetal="state.listDetal"
                :listPokDet="state.listPokDet"
                :materialList="state.materialList"
                :izd="state.selectedCbEd"
                :type_izd="'cbed'"
                data-testid="ModalCbed-TableSpetification"
              />
            </div>
            <div data-testid="ModalCbed-Characteristics">
              <h3 data-testid="ModalCbed-Characteristics-Title">
                Характеристики
              </h3>
              <div data-testid="ModalCbed-Characteristics-TitleList">
                <p
                  v-for="har in state.selectedCbEd.characteristic"
                  :key="har"
                  :data-testid="`ModalCbed-Characteristic-Paragraph${toPascalCase(har.name)}`"
                >
                  <span
                    :data-testid="`ModalCbed-Characteristic-Name${toPascalCase(har.name)}`"
                    >{{ har.name }}({{ har.ez }}):
                  </span>
                  <span
                    style="font-weight: bold"
                    :data-testid="`ModalCbed-Characteristic-Value${toPascalCase(har.name)}`"
                    >{{ har.znach }}
                  </span>
                </p>
              </div>
            </div>
            <div
              v-if="state.selectedCbEd.parametrs"
              data-testid="ModalCbed-Parameters"
            >
              <h3 data-testid="ModalCbed-Parameters-Title">Параметры</h3>
              <p
                v-for="par in state.selectedCbEd.parametrs"
                :key="par"
                :data-testid="`ModalCbed-Parameter-Paragraph${toPascalCase(par.name)}`"
              >
                <span
                  :data-testid="`ModalCbed-Parameter-Name${toPascalCase(par.name)}`"
                  >{{ par.name }}({{ par.ez }}):
                </span>
                <span
                  style="font-weight: bold"
                  :data-testid="`ModalCbed-span-parameter-value${toPascalCase(par.name)}`"
                  >{{ par.znach }}
                </span>
              </p>
            </div>
            <div data-testid="ModalCbed-Description">
              <h3 data-testid="ModalCbed-Description-Title">
                Описание / Примечание
              </h3>
              <textarea
                maxlength="250"
                style="width: 90%; height: 120px"
                :value="state.selectedCbEd.description"
                data-testid="ModalCbed-Description-Textarea"
              >
              </textarea>
            </div>

            <TableDocument
              :title="'Документы'"
              :documents="state.selectedCbEd.documents"
              :key="state.selectedCbEd.id"
              data-testid="ModalCbed-TableDocument"
            />

            <h3
              class="link_h3"
              @click="showTechProcess"
              v-if="state.selectedCbEd.techProcesses"
              data-testid="ModalCbed-TechProcess"
            >
              Технологический процес
              <span
                style="font-size: 12px"
                data-testid="ModalCbed-TechProcessOperations"
              >
                ({{
                  state.selectedCbEd &&
                  state.selectedCbEd.techProcesses &&
                  state.selectedCbEd.techProcesses.operations
                    ? state.selectedCbEd.techProcesses.operations.length
                    : '0'
                }}
                операции)</span
              >
            </h3>
            <h3
              v-else
              class="link_h3"
              @click="createTechProcess"
              data-testid="ModalCbed-AddTechProcess"
            >
              Добавить технологический процесс
            </h3>
            <h3
              class="link_h3"
              @click="showModalNode"
              data-testid="ModalCbed-Belonging"
            >
              Принадлежность
            </h3>
            <NodeParent
              v-if="state.selectedCbEd && state.show_node_modal"
              :izd="state.selectedCbEd"
              :key="state.key_node_modal"
              :no_show_det="'true'"
              :css="'full'"
              :title="' '"
              :data-testid="`ModalCbed-NodeParent-${state.selectedCbEd}`"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
  <ModalTechProcess
    v-if="state.techProcessIsShow"
    :key="state.techProcessKey"
    :techProcessID="state.selectedCbEd?.techProcesses?.id"
    :entity-id="state.selectedCbEd?.id"
    :entity-type="IzdType.cbed"
    :documents="state.selectedCbEd.documents"
    @unmount="unmount_tech_process"
    :data-testid="`ModalCbed-ModalTechProcess${state.selectedCbEd?.id}`"
  />
  <Loader v-if="state.loader" data-testid="ModalCbed-Loader" />
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /product/edit/false/17 Обновление Изделия
 * [DiscoveryConditions]:
 * Кликнул на столбец "Наименование на ячейку с именем сборочной единицы"
 */

import { isEmpty, random } from 'lodash';
import TableSpetification from '@/components/CbEd/TableSptification';
import NodeParent from '@/components/Materials/TableNode';
import MediaSlider from '@/components/FileBase/MediaSlider';
import TableDocument from '@/components/FileBase/TableDocument';
import ModalTechProcess from '@/components/BaseDetal/ModalTechProcess';
import { onMounted, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useCbedStore } from '@/stores/cbed';
import {
  IzdType,
  ModuleInclude,
  openInNewTab
} from '@sep-erp-server/zod-shared';
import { toPascalCase } from '@/utils';

import type { IModalCbedProps } from '@/components/CbEd/interfaces/interfaces';

const cbedStore = useCbedStore();

const emits = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);
const props = withDefaults(defineProps<IModalCbedProps>(), {});

const state = reactive({
  loader: false,
  inputs: '',
  showProviders: false,
  keyProvidersModal: random(1, 999),
  selectedCbEd: null,
  show_node_modal: false,
  key_node_modal: random(1, 999),

  materialList: [],
  listPokDet: [],
  listDetal: [],
  listCbed: [],

  techProcessIsShow: false,
  techProcessKey: random(10, 999)
});

const openInNewTabHandle = () => {
  openInNewTab(`/cbed/edit/false/${state.selectedCbEd.id}`);
};
const unmount_tech_process = tp => {
  if (!tp?.id) return false;

  state.selectedCbEd.techProcesses = tp;
  state.selectedCbEd.techProcesses.operations = tp.opers;
};

const createTechProcess = () => {
  state.techProcessIsShow = true;
  state.techProcessKey = random(1, 999);
};

const showTechProcess = () => {
  state.techProcessIsShow = true;
  state.techProcessKey = random(1, 999);
};

const showModalNode = () => {
  if (!state.selectedCbEd) return false;

  state.show_node_modal = !state.show_node_modal;
  state.key_node_modal = random(1, 999);
};

const openDrafts = async () => {
  state.loader = true;
  const result = await cbedStore.openDraftsCbed(state.selectedCbEd.id);
  if (result) {
    window.open(`http://localhost:8082/draft/${result}`);
  }
  state.loader = false;
};

onMounted(async () => {
  if (!props.id) return destroyModalF();

  state.loader = true;
  state.selectedCbEd = await cbedStore.getOneCbEdById({
    id: props.id,
    modelsInclude: [
      ModuleInclude.detal,
      ModuleInclude.product,
      ModuleInclude.document
    ]
  });
  const { techProcesses } = await cbedStore.getOneCbedTechProcess(props.id);
  if (techProcesses) state.selectedCbEd.techProcesses = techProcesses;

  state.loader = false;
  if (isEmpty(state.selectedCbEd)) return destroyModalF();

  if (state.selectedCbEd.materialList)
    state.materialList = state.selectedCbEd.materialList;
  if (state.selectedCbEd.listPokDet)
    state.listPokDet = state.selectedCbEd.listPokDet;
  if (state.selectedCbEd.listDetal)
    state.listDetal = state.selectedCbEd.listDetal;
  if (state.selectedCbEd.listCbed) state.listCbed = state.selectedCbEd.listCbed;
});
</script>
<style scoped>
.informat {
  z-index: 10;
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
</style>
