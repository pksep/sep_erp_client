<template>
  <div class="right-menu-modal informat">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <div class="right_info_block" v-if="state.selectedProduct">
          <h3>Краткая Информация о Изделии</h3>
          <div class="block" v-if="state.selectedProduct">
            <p class="name_parg">
              <strong class="title_span">Наименование: </strong
              ><span npo-copy npo-copy-content>{{
                state.selectedProduct.name
              }}</span>
            </p>
            <p class="name_parg">
              <strong class="title_span">Артикул: </strong
              ><span npo-copy npo-copy-content>{{
                state.selectedProduct.articl
              }}</span>
            </p>
            <MediaSlider
              :width="'width: 93%;'"
              v-if="state.selectedProduct.documents.length"
              :data="state.selectedProduct.documents"
              :key="state.selectedProduct.documents"
            />
            <button
              style="width: 98%"
              v-if="state.selectedProduct"
              @click="
                $router.push({
                  path: `/product/edit/false/${state.selectedProduct.id}`
                })
              "
              class="btn"
            >
              Полная информация
            </button>
            <div>
              <h3>Спецификация Изделия</h3>
              <TableSpetification
                :key="state.selectedProduct.id"
                :listCbed="state.listCbed"
                :listDetal="state.listDetal"
                :listPokDet="state.listPokDet"
                :materialList="state.materialList"
                :izd="state.selectedProduct"
                :type_izd="'izd'"
              />
            </div>
            <div>
              <h3>Характеристики</h3>
              <div>
                <p
                  v-for="har in state.selectedProduct.characteristic"
                  :key="har"
                >
                  <span>{{ har?.name }}({{ har?.ez }}): </span>
                  <span style="font-weight: bold">{{ har?.znach }} </span>
                </p>
              </div>
            </div>
            <div v-if="state.selectedProduct.parametrs">
              <h3>Параметры</h3>
              <p v-for="par in state.selectedProduct.parametrs" :key="par">
                <span>{{ par?.name }}({{ par?.ez }}): </span>
                <span style="font-weight: bold">{{ par?.znach }} </span>
              </p>
            </div>
            <div>
              <h3>Описание / Примечание</h3>
              <textarea
                maxlength="250"
                style="width: 90%; height: 120px"
                :value="state.selectedProduct.description"
              >
              </textarea>
            </div>

            <TableDocument
              :title="'Документы'"
              :documents="state.selectedProduct.documents"
              :key="state.selectedProduct.id"
            />

            <h3
              class="link_h3"
              @click="showTechProcess"
              v-if="state.selectedProduct?.techProcesses"
            >
              Технологический процес
              <span style="font-size: 12px">
                ({{
                  state.selectedProduct.techProcesses &&
                  state.selectedProduct.techProcesses.operations
                    ? state.selectedProduct.techProcesses.operations.length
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
              v-if="state.selectedProduct && state.show_node_modal"
              :izd="state.selectedProduct"
              :key="state.key_node_modal"
              :no_show_det="'true'"
              :no_show_cb="'true'"
              :css="'full'"
              :title="' '"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
  <TechProcess
    v-if="state.techProcessKey"
    :key="state.techProcessKey"
    :type_open="state.type_open_techprocess"
    :izd="state.selectedProduct"
    :izd_type="'product'"
    :documents="state.selectedProduct.documents"
    @unmount="unmount_tech_process"
    :techProcessID="state.selectedProduct?.techProcesses?.id"
  />
</template>
<script setup>
import { random, isEmpty } from 'lodash';
import NodeParent from '@/components/Materials/TableNode';
import MediaSlider from '@/components/FileBase/MediaSlider';
import TableDocument from '@/components/FileBase/TableDocument';
import TechProcess from '@/components/BaseDetal/TechProcessModal';
import TableSpetification from '@/components/CbEd/TableSptification';

import { onMounted, reactive } from 'vue';
import { useStore } from 'vuex';
import { useModal } from '../../mixins/composable/useModal';

const emits = defineEmits(['unmount']);
const props = defineProps(['id']);
const store = useStore();

const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const state = reactive({
  inputs: '',
  showProviders: false,
  keyProvidersModal: random(1, 999),
  selectedProduct: null,
  show_node_modal: false,
  key_node_modal: random(1, 999),

  materialList: [],
  listPokDet: [],
  listDetal: [],
  listCbed: [],

  techProcessKey: null,
  techProcessID: null,
  type_open_techprocess: 'edit'
});

const unmount_tech_process = tp => {
  state.type_open_techprocess = null;
  if (!tp?.id) return false;

  state.selectedProduct.techProcesses = tp;
  state.selectedProduct.techProcesses.operations = tp.opers;
};

const createTechProcess = () => {
  state.techProcessKey = random(1, 999);
  state.type_open_techprocess = 'create';
};

const showModalNode = () => {
  state.show_node_modal = !state.show_node_modal;
  state.key_node_modal = random(1, 999);
};

// const setDocs = dc => {
//   state.itemFiles = dc;
//   state.keyWhenModalGenerateFileOpen = random(10, 999);
// };

// const isEmptyF = obj => {
//   return isEmpty(obj);
// };

const showTechProcess = () => {
  state.techProcessKey = random(1, 999);
};

onMounted(async () => {
  if (!props.id) return destroyModalF();

  state.loader = true;
  state.selectedProduct = await store.dispatch('getAllProductById', props.id);

  const { techProcesses } = await store.dispatch(
    'getOneProductTechProcess',
    props.id
  );
  console.log(techProcesses, 'TechProcess');
  if (techProcesses) {
    console.log(
      state.selectedProduct.techProcesses,
      'state.selectedProduct.techProcesses'
    );
    state.selectedProduct.techProcesses = techProcesses;
  }
  state.loader = false;

  if (isEmpty(state.selectedProduct)) return destroyModalF();

  console.log('state.selectedProduct: ', state.selectedProduct);
  try {
    if (state.selectedProduct.materialList)
      state.materialList = JSON.parse(state.selectedProduct.materialList);
    if (state.selectedProduct.listPokDet)
      state.listPokDet = JSON.parse(state.selectedProduct.listPokDet);
    if (state.selectedProduct.listDetal)
      state.listDetal = JSON.parse(state.selectedProduct.listDetal);
    if (state.selectedProduct.listCbed)
      state.listCbed = JSON.parse(state.selectedProduct.listCbed);
  } catch (e) {
    console.error(e);
  }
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
