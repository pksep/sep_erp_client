<template>
  <div class="right-menu-modal informat">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <div class="right_info_block" v-if="!isEmptyF(state.getOneSelectDetal)">
          <h3>Краткая Информация о детали</h3>
          <div class="block">
            <p class="name_parg">
              <strong class="title_span">Наименование: </strong
              ><span npo-copy npo-copy-content>{{
                state.getOneSelectDetal.name
              }}</span>
            </p>
            <p class="name_parg">
              <strong class="title_span">Обозначение: </strong
              ><span npo-copy-content npo-copy>{{
                state.getOneSelectDetal.designation
              }}</span>
            </p>
            <MediaSlider
              :width="'width: 93%;'"
              v-if="
                state.getOneSelectDetal.documents &&
                state.getOneSelectDetal.documents.length
              "
              :data="state.getOneSelectDetal.documents"
              :key="state.getOneSelectDetal.documents"
            />
            <div class="btn-control">
              <button
                style="width: 98%"
                v-if="state.getOneSelectDetal"
                @click="openInNewTabHandle"
                class="btn bold"
              >
                Полная информация
              </button>
              <unicon
                name="share-alt"
                fill="gray"
                class="link_img"
                style="width: 50px; margin-top: 15px"
                @click="open3dGNodes"
              />
            </div>
            <div>
              <h3>Характеристики</h3>
              <p>
                <span>Масса(кг):</span>
                <span class="bold">{{
                  state.getOneSelectDetal.characteristic[0].znach
                }}</span>
              </p>
              <p>
                <span>Материал:</span>
                <span class="bold">{{
                  state.mat_zag ? state.mat_zag.name : ''
                }}</span>
              </p>
              <p>
                <span>Масса заготовки(кг):</span>
                <span class="bold">{{ state.getCharacteristics.mass }}</span>
              </p>
              <p>
                <span>Характеристики заготовки:</span>
                <TableZag :characteristics="state.getCharacteristics" />
              </p>
              <p>
                <span>Норма времени изготовления общая(н.ч.):</span>
                <span class="bold">{{ state.generateTime }}</span>
              </p>
            </div>
            <TableDocument
              :title="'Документы'"
              :documents="state.getOneSelectDetal.documents"
              :key="state.getOneSelectDetal.id"
            />
            <h3
              class="link_h3"
              @click="showTechProcess"
              v-if="state.techProcess"
            >
              Технологический процес
              <span style="font-size: 12px">
                ({{
                  state.techProcess && state.techProcess?.operations
                    ? state.techProcess.operations.length
                    : '0'
                }}
                операции)</span
              >
            </h3>
            <h3 v-else class="link_h3" @click="createTechProcess">
              Добавить технологический процесс
            </h3>
            <div>
              <h3>Описание / Примечание</h3>
              <textarea
                maxlength="250"
                style="width: 90%; height: 120px"
                :value="state.getOneSelectDetal.description"
              ></textarea>
            </div>
            <h3 class="link_h3" @click="showModalNode">Принадлежность</h3>
            <NodeParent
              v-if="state.getOneSelectDetal && state.show_node_modal"
              :izd="state.getOneSelectDetal"
              :key="state.key_node_modal"
              :no_show_det="'true'"
              :css="'full'"
              :type_izd="'detal'"
              :title="' '"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
  <ModalTechProcess
    v-if="state.techProcessIsShow"
    :key="state.techProcessKey"
    :type_open="state.type_open_techprocess"
    :izd="state.getOneSelectDetal"
    :izd_type="'detal'"
    :documents="state.getOneSelectDetal.documents"
    @unmount="unmount_tech_process"
    :techProcessID="state.techProcess?.id"
  />
  <D3Nodes
    :key="state.d3_key"
    :id_object="props.id"
    :type_object="'detal'"
    v-if="state.d3_key"
  />
  <Loader v-if="state.loader" />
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
import { ModuleInclude } from '@/utils/enum';
import { useDetalStore } from '@/stores/detal';
import { openInNewTab } from '@/utils/methods';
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
  type_open_techprocess: 'edit',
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
  state.type_open_techprocess = null;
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
  state.type_open_techprocess = 'create';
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
