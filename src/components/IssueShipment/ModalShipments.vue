<template>
  <div class="right-menu-modal informat">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount_shpment')"
    ></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <div>
          <ShipmentsHeader />

          <div id="tablebody">
            <div>
              <div
                v-if="
                  state.childrens &&
                  state.childrens.length &&
                  state.getOneShipments?.id
                "
              >
                <h4>Позиции по Счету:</h4>
                <TableShipments
                  v-if="state.childrens.length"
                  :fixed_table="'fixed_table_10'"
                  :shipmentsArr="state.childrens"
                  :cheked_show="true"
                  :select_sh="state.getOneShipments?.id"
                  @unmount_dbclick="unmount_dbclick"
                  @unmount_sh="unmount_sh"
                  :return_dbclick="true"
                  :no_set="true"
                  :is_search="false"
                />

                <TableSpetification
                  v-if="state.print_click"
                  :listCbed="state.listCbed"
                  :listDetal="state.listDetal"
                  :listPokDet="state.listPokDet"
                  :materialList="state.materialList"
                  :izd="state.selectProduct"
                  :type_izd="'izd'"
                />
              </div>

              <div v-if="props.shipment_sclad" id="tablebody_select">
                <div v-if="state.selected_sh && state.selected_sh.length">
                  <h4>Выбранные на отгрузку :</h4>
                  <TableShipments
                    :fixed_table="'fixed_table_10'"
                    :shipmentsArr="state.selected_sh"
                    :remove_show="true"
                    :return_dbclick="true"
                    @unmount_dbclick="unmount_dbclick"
                    :select_sh="state.getOneShipments?.id"
                    @unmount_sh_remove="unmount_sh_remove"
                    :no_set="true"
                    :is_search="false"
                  />
                </div>

                <TableSpetification
                  v-if="state.print_click"
                  :listCbed="state.listCbed"
                  :listDetal="state.listDetal"
                  :listPokDet="state.listPokDet"
                  :materialList="state.materialList"
                  :izd="state.selectProduct"
                  :type_izd="'izd'"
                />
              </div>
            </div>
          </div>

          <div class="table_block" v-if="!props.shipment_sclad">
            <div>
              <h3>Комплектация изделия</h3>
              <table>
                <thead>
                  <tr>
                    <th>№</th>
                    <th>Обозначение</th>
                    <th>Наименование СБ или детали</th>
                    <th>Кол-во</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="(obj, inx) of state.specificationList"
                    :key="obj"
                    class="td-row"
                    @click="
                      e =>
                        selectTr(inx, (e.target as HTMLElement).parentElement)
                    "
                  >
                    <td class="center">{{ inx + 1 }}</td>
                    <td>{{ obj?.designation }}</td>
                    <td @click="showInformIzdel(obj?.id, obj?.type)">
                      {{ obj?.name }}
                    </td>
                    <td class="center">
                      <input
                        type="text"
                        :value="obj.quantity"
                        class="input_kol center"
                        disabled
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div style="margin: auto">
              <h3>Примечание</h3>
              <textarea
                v-if="state.getOneShipments?.description"
                maxlength="250"
                v-model="state.getOneShipments.description"
                disabled
              ></textarea>
              <h3
                class="link_h3"
                @click="historyAction()"
                style="margin-top: 20px"
              >
                История изменений
              </h3>
            </div>
          </div>
          <div width="300px;" class="flex_direction">
            <div class="file_content" style="width: fit-content; padding: 0">
              <h3>Документы</h3>
              <div
                v-if="
                  state.getOneShipments?.documents &&
                  state.getOneShipments?.documents?.length
                "
              >
                <table>
                  <thead>
                    <tr>
                      <th>Файл</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr
                      v-for="fil of state.getOneShipments?.documents || []"
                      :key="fil"
                      class="td-row"
                      @click="setDocs(fil)"
                    >
                      <td>{{ fil.name }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          <div v-if="props.shipment_sclad && state.getOneShipments?.id">
            <div class="btn-control" v-if="state.hasAcess">
              <button class="btn-small btn-add" @click="openShipment">
                Отгрузить
              </button>
            </div>
          </div>
          <div class="btn-control">
            <button
              class="btn-small btn-add"
              @click="printPage('tablebody_select')"
              v-if="props.shipment_sclad"
            >
              Печать c выбранными
            </button>
            <button class="btn-small btn-add" @click="printPage('tablebody')">
              Печать
            </button>
          </div>

          <h3>Информация об отгрузке</h3>
          <ShComplit
            v-if="state.getOneShipments?.sh_complit_id"
            :sh_complit_id="state.getOneShipments?.sh_complit_id"
            :ship="state.getOneShipments"
          />
          <ModalOpenFile
            :parametrs="state.itemFiles"
            v-if="state.itemFiles"
            :key="state.keyWhenModalGenerateFileOpen"
          />
          <ModalDetal
            :key="state.detalModalKey"
            v-if="state.parametrs_detal"
            :id="state.parametrs_detal"
          />
          <ModalCbed
            :id="state.parametrs_cbed"
            :key="state.cbedModalKey"
            v-if="state.parametrs_cbed"
          />
          <ModalBaseFiles
            v-if="state.showModalFile"
            :key="state.fileModalKey"
            :fileArrModal="state.documentsData"
            @unmount="unmount_filemodal"
          />
          <ModalShComlit
            v-if="state.showShipmentModal && state.getOneShipments"
            :key="state.shipmentKey"
            :selected_sh="state.selected_sh"
            @unmount="unmount_sh_complit_handle"
          />
          <ModalHistoryAction
            v-if="state.action_modal_key && state.getOneShipments?.number_order"
            :key="state.action_modal_key"
            :type="'shipment'"
            :object_id="state.getOneShipments?.id"
            :name="`Номер заказа: ${state.getOneShipments?.number_order}`"
          />
          <Loader v-if="state.loader" :description="'Загрузка Заказов'" />
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /assembly Сборка
 * [DiscoveryConditions]:
 * Кликнул на номер заказа в левой колонке "Заказ покупателя на задач на отгрузку"
 */

import print from 'print-js';
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import ShComplit from '@/components/IssueShipment/ShComplit';
import TableSpetification from '@/components/CbEd/TableSptification';
import {
  ActionObjectTypes,
  differencesShipments,
  eSelectSpan
} from '@sep-erp-server/zod-shared';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalHistoryAction from '@/components/ModalHistoryAction';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles';
import ModalShComlit from '@/components/Sclad/IssueToPull/ModalShComlit';
import ShipmentsHeader from '@/components/IssueShipment/ShipmentsHeader';
import { useModal } from '@/extensions/use-modal';
import TableShipments from '@/components/IssueShipment/TableKomplect';

import { computed, onBeforeMount, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useBuyerStore } from '@/stores/buyer';
import { useShipmentStore } from '@/stores/shipments';
import { IModalShipmentsProps } from '@/components/IssueShipment/interfaces/interfaces';

const shipmentsStore = useShipmentStore();
const buyerStore = useBuyerStore();
const authStore = useAuthStore();
const props = withDefaults(defineProps<IModalShipmentsProps>(), {});

const emit = defineEmits(['unmount_sh_complit']);
const { destroyModalLeft, hiddens, destroyModalRight, destroyModalF } =
  useModal(emit);

const state = reactive({
  keyWhenModalGenerate: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),

  select_tr_inx: null,
  tr: null,
  formData: new FormData(),
  baseFormData: new FormData(),
  itemFiles: null,

  detalModalKey: random(1, 999),
  parametrs_detal: false,
  parametrs_cbed: null,
  cbedModalKey: random(1, 999),
  documentsData: [],

  is_not_product: false,

  showShipmentModal: false,
  shipmentKey: random(1, 999),

  showModalFile: false,
  fileModalKey: random(1, 999),
  selectedBaseProvesses: false,

  listCbed: [],
  listDetal: [],
  materialList: [],
  listPokDet: [],
  selectProduct: null,

  loader: false,
  selected_sh: [],
  print_click: false,
  specificationList: [],
  childrens: [],
  buyer: null,
  action_modal_key: null,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('issueShipments', 'changeEverything')
  ),
  getOneShipments: computed(() => shipmentsStore.getOneShipments)
});

const unmount_dbclick = id => {
  childrenSord(id);
};

const unmount_sh = sh => {
  if (sh.status === 'Отгружено')
    return showMessage('', 'Задача уже отгружена!', 'w');
  for (const item of state.selected_sh) {
    if (item.id == sh.id) return showMessage('', 'Задача уже выбранная', 'w');
  }
  state.selected_sh.push(sh);
};

const unmount_sh_remove = sh => {
  state.selected_sh = state.selected_sh.filter(el => el.id != sh.id);
};

/**
 * @TODO не реализована функция.
 * @date 22.07.2024
 */
const unmount_filemodal = data => {
  console.log(data);
};

const unmount_sh_complit_handle = async is_true => {
  state.loader = true;
  if (is_true) {
    for (const item of state.selected_sh) {
      item.status = 'Отгружено';
    }
  } else emit('unmount_sh_complit');
  state.loader = false;
};

const childrenSord = async id => {
  try {
    state.specificationList = [];

    const result: any = await shipmentsStore.fetchAllShipmentsById({
      id,
      light: true
    });

    if (!result) return destroyModalF();
    shipmentsStore.setOneShipment(result);

    state.selectProduct = result.product;
    state.listCbed = state.selectProduct.listCbed;
    state.listDetal = state.selectProduct.listDetal;
    state.listPokDet = state.selectProduct.listPokDet;
    state.materialList = state.selectProduct.materialList;

    state.specificationList = state.listCbed
      .map(cbed => {
        return {
          ...cbed,
          quantity: cbed.quantity * result.kol,
          type: ActionObjectTypes.cbed
        };
      })
      .concat(
        state.listDetal.map(detal => {
          return {
            ...detal,
            quantity: detal.quantity * result.kol,
            type: ActionObjectTypes.detal
          };
        })
      );

    const ship_id_for_children = result.parent_id || result.id;

    const childrens = await shipmentsStore.fetchIncludesFolderSh({
      id: ship_id_for_children,
      includes: ['childrens']
    });

    if (childrens) {
      const child = childrens.childrens.filter(el => el.id != result.id);
      state.childrens = differencesShipments(child);
    }

    const res = differencesShipments([result]);
    state.childrens.push(res[0]);
  } catch (err) {
    console.error(err, 'shipments modal beforeCreateF');
  }
};

const printPage = id_name => {
  state.print_click = true;
  setTimeout(() => {
    print({
      printable: id_name,
      type: 'html',
      targetStyles: ['*'],
      documentTitle: 'Комплектация заказа',
      ignoreElements: ['complect', 'check', 'description'],
      font_size: '10pt',
      maxWidth: '10%'
    } as any);
  });
  setTimeout(() => (state.print_click = false), 1000);
};

const historyAction = () => {
  state.action_modal_key = random(1, 888);
};

const setDocs = dc => {
  state.itemFiles = dc;
  state.keyWhenModalGenerateFileOpen = random(10, 999);
};

const selectTr = (inx, e) => {
  if (state.select_tr_inx == inx && state.tr)
    return (state.select_tr_inx = null);

  state.tr = eSelectSpan(state.tr, e);
  state.select_tr_inx = inx;
};

const showInformIzdel = (id, type) => {
  if (type == ActionObjectTypes.cbed) {
    if (id) {
      state.parametrs_cbed = id;
      state.cbedModalKey = random(1, 999);
    }
  }
  if (type == ActionObjectTypes.detal) {
    if (id) {
      state.parametrs_detal = id;
      state.detalModalKey = random(1, 999);
    }
  }
};

const openShipment = () => {
  state.showShipmentModal = true;
  state.shipmentKey = random(1, 999);
};

onBeforeMount(async () => {
  state.loader = true;
  await buyerStore.fetchAllBuyers(true);
  try {
    if (!props.id_shipments) return destroyModalF('unmount_shpment');
    await childrenSord(props.id_shipments);
  } catch (err) {
    console.error(err, 'shipments modal mounted');
  }

  state.loader = false;
});
</script>

<style scoped>
.buyer_select {
  width: fit-content;
}
.file_content {
  width: 500px;
  padding: 40px;
}
table {
  width: 100%;
}
select {
  width: 100px;
}
label {
  margin: 0px;
  padding: 0px;
  color: black;
  font-weight: bold;
  margin-left: 5px;
  font-size: 15px;
  cursor: pointer;
  user-select: none;
}

textarea {
  height: 140px;
}
.p_flex {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  flex-wrap: wrap;
}

.p_flex > * {
  margin-top: 5px;
}
.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}
.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  height: 100vh;
  width: 90%;
}
.left-block-modal {
  width: 10%;
  height: 10000px;
  animation: width-right 1s 1 ease;
}
.left-block-modal-hidden {
  animation: width-right-replace 1s 1 ease;
}
.content-modal-right-menu > div {
  animation: hidden-content 1s 1 ease;
}
@keyframes width {
  from {
    width: 1%;
  }
  to {
    width: 90%;
  }
}
@keyframes width-right {
  from {
    width: 0%;
  }
  to {
    width: 10%;
  }
}
@keyframes hidden-content {
  from {
    opacity: 0;
  }
  80% {
    opacity: 0;
  }
  90% {
    opacity: 0.5;
  }
  to {
    opacity: 1;
  }
}
@keyframes width-replace {
  from {
    width: 10vw;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 90vw;
  }
  to {
    width: 0vw;
  }
}
@keyframes hidden-content-replace {
  from {
    opacity: 1;
  }
  20% {
    opacity: 0;
  }
  to {
    opacity: 0;
  }
}
</style>
