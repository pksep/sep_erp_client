<template>
  <div class="right-menu-modal informat">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <div class="right_info_block">
          <h3>Краткая Информация о Сборочной Единице</h3>
          <div class="block" v-if="state.selectedCbEd">
            <p class="name_parg">
              <strong class="title_span">Наименование: </strong
              ><span npo-copy npo-copy-content>{{
                state.selectedCbEd.name
              }}</span>
            </p>
            <p class="name_parg">
              <strong class="title_span">Артикул: </strong
              ><span npo-copy npo-copy-content>{{
                state.selectedCbEd.articl
              }}</span>
            </p>
            <MediaSlider
              :width="'width: 93%;'"
              v-if="state.selectedCbEd.documents.length"
              :data="state.selectedCbEd.documents"
              :key="state.selectedCbEd.documents"
            />
            <div class="btn-control">
              <button
                style="width: 98%"
                class="btn"
                v-if="state.selectedCbEd"
                @click="openInNewTabHandle"
              >
                Полная информация
              </button>
              <div @click="openDrafts">
                <unicon
                  name="share-alt"
                  fill="gray"
                  class="link_img"
                  style="width: 50px; margin-top: 15px"
                />
              </div>
            </div>
            <div>
              <h3>Спецификация Сборочной единицы</h3>
              <TableSpetification
                :key="state.selectedCbEd.id + state.selectedCbEd"
                :listCbed="state.listCbed"
                :listDetal="state.listDetal"
                :listPokDet="state.listPokDet"
                :materialList="state.materialList"
                :izd="state.selectedCbEd"
                :type_izd="'cbed'"
              />
            </div>
            <div>
              <h3>Характеристики</h3>
              <div>
                <p v-for="har in state.selectedCbEd.characteristic" :key="har">
                  <span>{{ har.name }}({{ har.ez }}): </span>
                  <span style="font-weight: bold">{{ har.znach }} </span>
                </p>
              </div>
            </div>
            <div v-if="state.selectedCbEd.parametrs">
              <h3>Параметры</h3>
              <p v-for="par in state.selectedCbEd.parametrs" :key="par">
                <span>{{ par.name }}({{ par.ez }}): </span>
                <span style="font-weight: bold">{{ par.znach }} </span>
              </p>
            </div>
            <div>
              <h3>Описание / Примечание</h3>
              <textarea
                maxlength="250"
                style="width: 90%; height: 120px"
                :value="state.selectedCbEd.description"
              >
              </textarea>
            </div>

            <TableDocument
              :title="'Документы'"
              :documents="state.selectedCbEd.documents"
              :key="state.selectedCbEd.id"
            />

            <h3
              class="link_h3"
              @click="showTechProcess"
              v-if="state.selectedCbEd.techProcesses"
            >
              Технологический процес
              <span style="font-size: 12px">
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
            <h3 v-else class="link_h3" @click="createTechProcess">
              Добавить технологический процесс
            </h3>
            <h3 class="link_h3" @click="showModalNode">Принадлежность</h3>
            <NodeParent
              v-if="state.selectedCbEd && state.show_node_modal"
              :izd="state.selectedCbEd"
              :key="state.key_node_modal"
              :no_show_det="'true'"
              :css="'full'"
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
    :techProcessID="state.selectedCbEd?.techProcesses?.id"
    :type_open="state.type_open_techprocess"
    :izd="state.selectedCbEd"
    :izd_type="'cbed'"
    :documents="state.selectedCbEd.documents"
    @unmount="unmount_tech_process"
  />
  <Loader v-if="state.loader" />
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /product/edit/false/17 Обновление Изделия
 * [DiscoveryConditions]:
 * Кликнул на столбец "Наименование на ячейку с именем сборочной единицы"
 */

import { isEmpty, random } from 'lodash';
import TableSpetification from './TableSptification';
import NodeParent from '@/components/Materials/TableNode';
import MediaSlider from '@/components/FileBase/MediaSlider';
import TableDocument from '@/components/FileBase/TableDocument';
import ModalTechProcess from '@/components/BaseDetal/ModalTechProcess';
import { onMounted, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useCbedStore } from '@/stores/cbed';
import { ModuleInclude } from '@/lib/enum';
import { openInNewTab } from '@/js/methods';
import router from '@/router';

const cbedStore = useCbedStore();

const emits = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);
const props = defineProps({
  id: {
    type: Number,
    required: true
  },
  newTab: {
    type: Boolean,
    default: false
  }
});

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
  techProcessKey: random(10, 999),
  type_open_techprocess: 'edit'
});

const openInNewTabHandle = () => {
  if (props.newTab) {
    openInNewTab(`/cbed/edit/false/${state.selectedCbEd.id}`);
  } else {
    router.push({
      path: `/cbed/edit/false/${state.selectedCbEd.id}`
    });
  }
};
const unmount_tech_process = tp => {
  state.type_open_techprocess = null;
  if (!tp?.id) return false;

  state.selectedCbEd.techProcesses = tp;
  state.selectedCbEd.techProcesses.operations = tp.opers;
};

const createTechProcess = () => {
  state.techProcessIsShow = true;
  state.techProcessKey = random(1, 999);
  state.type_open_techprocess = 'create';
};

const showTechProcess = () => {
  state.techProcessIsShow = true;
  state.techProcessKey = random(1, 999);
};

const showModalNode = () => {
  if (!state.selectedCbEd) return false;
  if (typeof state.selectedCbEd?.cbed == 'string') {
    state.selectedCbEd.cbed = JSON.parse(state.selectedCbEd.cbed);
  }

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
    modelsInclude: [ModuleInclude.document]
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
