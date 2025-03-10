<template>
  <div class="right-menu-modal informat" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalDetal-destroyModalLeft"
    ></div>
    <div :class="destroyModalRight" data-testid="ModalDetal-destroyModalRight">
      <div :style="hiddens" data-testid="ModalDetal-hiddens">
        <div
          class="right_info_block"
          v-if="!isEmptyF(state.getOneSelectDetal)"
          data-testid="ModalDetail-rightInfoBlock"
        >
          <h3 data-testid="ModalDetail-h3-BriefDetailInformation">
            Краткая Информация о детали
          </h3>
          <div class="block" data-testid="ModalDetail-block">
            <p data-testid="ModalDetail-Paragraph-Name">
              <strong
                class="title_span"
                data-testid="ModalDetail-TitleSpan-Name"
                >Наименование: </strong
              ><span
                npo-copy
                npo-copy-content
                data-testid="ModalDetail-span-Name"
                >{{ state.getOneSelectDetal.name }}</span
              >
            </p>
            <p data-testid="ModalDetail-Paragraph-Designation">
              <strong
                data-testid="ModalDetail-Title-Designation"
                class="title_span"
                >Обозначение: </strong
              ><span
                npo-copy-content
                npo-copy
                data-testid="ModalDetail-span-Designation"
                >{{ state.getOneSelectDetal.designation }}</span
              >
            </p>
            <MediaSlider
              :width="'width: 93%;'"
              v-if="
                state.getOneSelectDetal.documents &&
                state.getOneSelectDetal.documents.length
              "
              :data="state.getOneSelectDetal.documents"
              :key="state.getOneSelectDetal.documents"
              data-testid="ModalDetail-MediaSlider"
            />
            <div class="btn-control" data-testid="ModalDetail-btnControl">
              <button
                style="width: 98%"
                v-if="state.getOneSelectDetal"
                @click="openInNewTabHandle"
                class="btn bold"
                data-testid="ModalDetail-btn-FullInformation"
              >
                Полная информация
              </button>
              <unicon
                name="share-alt"
                fill="gray"
                class="link_img"
                style="width: 50px; margin-top: 15px"
                @click="open3dGNodes"
                data-testid="ModalDetail-unicon-shareAlt"
              />
            </div>
            <div>
              <h3 data-testid="ModalDetail-h3-Characteristics">
                Характеристики
              </h3>
              <p data-testid="ModalDetail-p-Mass">
                <span data-testid="ModalDetail-Mass-Title">Масса(кг):</span>
                <span class="bold" data-testid="ModalDetail-span-Mass">{{
                  state.getOneSelectDetal.characteristic[0].znach
                }}</span>
              </p>
              <p data-testid="ModalDetail-Paragraph-Material">
                <span data-testid="ModalDetail-Material-Title">Материал:</span>
                <span
                  class="bold"
                  npo-copy
                  data-testid="ModalDetail-span-Material"
                  >{{ state.mat_zag ? state.mat_zag.name : '' }}</span
                >
              </p>
              <p data-testid="ModalDetail-Paragraph-BlankMass">
                <span data-testid="ModalDetail-Mass-Title"
                  >Масса заготовки(кг):</span
                >
                <span class="bold" data-testid="ModalDetail-span-BlankMass">{{
                  state.getCharacteristics.mass
                }}</span>
              </p>
              <p data-testid="ModalDetail-Paragraph-BlankCharacteristics">
                <span data-testid="ModalDetail-Characterestic-Title"
                  >Характеристики заготовки:</span
                >
                <TableZag
                  :characteristics="state.getCharacteristics"
                  data-testid="ModalDetail-TableZag"
                />
              </p>
              <p data-testid="ModalDetail-Paragraph-ManufacturingTimeNorm">
                <span data-testid="ModalDetail-ManufacturingTimeNorm-Title"
                  >Норма времени изготовления общая(н.ч.):</span
                >
                <span
                  class="bold"
                  data-testid="ModalDetail-span-ManufacturingTimeNorm"
                  >{{ state.generateTime }}</span
                >
              </p>
            </div>
            <TableDocument
              :title="'Документы'"
              :documents="state.getOneSelectDetal.documents"
              :key="state.getOneSelectDetal.id"
              data-testid="ModalDetail-TableDocument"
            />
            <h3
              class="link_h3"
              @click="showTechProcess"
              v-if="state.techProcess"
              data-testid="ModalDetail-h3-TechnologyProcess"
            >
              Технологический процес
              <span
                style="font-size: 12px"
                data-testid="ModalDetail-span-TechnologyProcessOperationsCount"
              >
                ({{
                  state.techProcess?.operations?.length
                    ? state.techProcess.operations.length
                    : 0
                }}
                операции)</span
              >
            </h3>
            <h3
              v-else
              class="link_h3"
              @click="createTechProcess"
              data-testid="ModalDetail-h3-AddTechnologyProcess"
            >
              Добавить технологический процесс
            </h3>
            <div data-testid="ModalDetail-div-DescriptionNote">
              <h3 data-testid="ModalDetail-h3-DescriptionNote">
                Описание / Примечание
              </h3>
              <textarea
                maxlength="250"
                style="width: 90%; height: 120px"
                :value="state.getOneSelectDetal.description"
                data-testid="ModalDetail-textarea-DescriptionNote"
              ></textarea>
            </div>
            <h3
              class="link_h3"
              @click="showModalNode"
              data-testid="ModalDetail-h3-Belonging"
            >
              Принадлежность
            </h3>
            <NodeParent
              v-if="state.getOneSelectDetal && state.show_node_modal"
              :izd="state.getOneSelectDetal"
              :key="state.key_node_modal"
              :no_show_det="'true'"
              :css="'full'"
              :type_izd="IzdType.detal"
              :title="' '"
              data-testid="ModalDetail-NodeParent"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
  <ModalTechProcess
    v-if="state.techProcessIsShow"
    :key="state.techProcessKey"
    :entity-id="state.getOneSelectDetal.id"
    :entity-type="IzdType.detal"
    :documents="state.getOneSelectDetal.documents"
    @unmount="unmount_tech_process"
    :techProcessID="state.techProcess?.id"
    :data-testid="`ModalDetal-ModalTechProcess${state.techProcess?.id}`"
  />
  <D3Nodes
    :key="state.d3_key"
    :id_object="props.id"
    :type_object="IzdType.detal"
    v-if="state.d3_key"
    :data-testid="`ModalDetal-D3Nodes${props.id}`"
  />
  <Loader v-if="state.loader" data-testid="ModalDetal-Loader" />
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /addorder/false/false/0 Создать заказ
 * [DiscoveryConditions]:
 * Кликнул на "Выбрать" выбрал изделие и далее дважды кликнул на ячейку с типом "Д" в столбце "Наименование СБ или детали"
 */

import { isEmpty, random } from 'lodash';
import D3Nodes from '@/components/D3Nodes';
import ModalTechProcess from '@/components/BaseDetal/ModalTechProcess';
import NodeParent from '@/components/Materials/TableNode';
import TableZag from '@/components/Metalloworking/TableZag';
import MediaSlider from '@/components/FileBase/MediaSlider';
import TableDocument from '@/components/FileBase/TableDocument';
import { computed, onMounted, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import {
  IzdType,
  ModuleInclude,
  openInNewTab
} from '@sep-erp-server/zod-shared';
import { useDetalStore } from '@/stores/detal';
import { IModalDetalProps } from '@/components/BaseDetal/interfaces/interfaces';

const detalStore = useDetalStore();

const emit = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);
const props = withDefaults(defineProps<IModalDetalProps>(), {});

const state = reactive({
  inputs: '',
  itemFiles: null,
  showProviders: false,
  keyProvidersModal: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  mat_zag: null,
  generateTime: null,

  show_node_modal: false,
  key_node_modal: random(1, 999),

  techProcessIsShow: false,
  techProcessKey: random(10, 999),
  techProcess: null,
  loader: false,
  materialList: [],
  listDetal: [],
  listCbed: [],

  d3_key: null,
  getOneSelectDetal: computed(() => detalStore.getOneSelectDetal),
  getCharacteristics: computed(
    () => detalStore.getOneSelectDetal.workpiece_characterization
  )
});

const unmount_tech_process = async tp => {
  if (!tp?.id) return false;

  await setDetal(props.id);
  if (tp && tp.id) {
    state.techProcess = tp;
    state.techProcess.operations = tp.opers;
  }

  if (!tp.id || !tp.opers.length) return false;
  tp.opers.forEach(op => {
    state.generateTime =
      Number(op.preTime) + Number(op.helperTime) + Number(op.mainTime);
  });
};

const openInNewTabHandle = () => {
  openInNewTab(`/detal/edit/false/${state.getOneSelectDetal?.id}`);
};

const createTechProcess = () => {
  state.techProcessIsShow = true;
  state.techProcessKey = random(1, 999);
};

const showModalNode = () => {
  state.show_node_modal = !state.show_node_modal;
  state.key_node_modal = random(1, 999);
};

const isEmptyF = obj => {
  return isEmpty(obj);
};

const open3dGNodes = () => {
  state.d3_key = random(1, 999);
};

const setDetal = async _id => {
  const getDetal = await detalStore.getOneDetal({
    id: _id,
    modelsInclude: [
      ModuleInclude.material,
      ModuleInclude.document,
      ModuleInclude.cbed,
      ModuleInclude.product
    ]
  });
  if (isEmpty(getDetal)) return destroyModalF();
  detalStore.addOneSelectDetal(getDetal);

  state.loader = false;
};

const showTechProcess = () => {
  state.techProcessIsShow = true;
  state.techProcessKey = random(1, 999);
};

onMounted(async () => {
  if (!props.id) return destroyModalF();
  await setDetal(props.id);

  state.getOneSelectDetal.materials.forEach(element => {
    if (element.id == state.getOneSelectDetal.mat_zag) state.mat_zag = element;
  });
  const prs = state.getOneSelectDetal.parametrs;
  state.generateTime =
    Number(prs.preTime.znach) +
    Number(prs.helperTime.znach) +
    Number(prs.mainTime.znach);

  state.loader = true;

  const { techProcesses } = await detalStore.getOneDetalTechProcess(props.id);
  if (techProcesses) state.techProcess = techProcesses;

  state.loader = false;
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
table {
  user-select: none;
}
</style>
