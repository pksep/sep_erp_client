<template>
  <div class="right-menu-modal informat" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount_shpment')"
      data-testid="ModalShipments-destroyModalLeft"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalShipments-destroyModalRight"
    >
      <div :style="hiddens" data-testid="ModalShipments-Hiddens">
        <div>
          <ShipmentsHeader data-testid="ModalShipments-Header" />

          <div id="tablebody" data-testid="ModalShipments-Table">
            <div data-testid="ModalShipments-Table-Wrapper">
              <div
                v-if="
                  state.childrens &&
                  state.childrens.length &&
                  state.getOneShipments?.id
                "
                data-testid="ModalShipments-TableChildren"
              >
                <h4 data-testid="ModalShipments-Positions-Header">
                  Позиции по Счету:
                </h4>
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
                  data-testid="ModalShipments-Table-Shipments"
                />

                <TableSpetification
                  v-if="state.print_click"
                  :listCbed="state.listCbed"
                  :listDetal="state.listDetal"
                  :listPokDet="state.listPokDet"
                  :materialList="state.materialList"
                  :izd="state.selectProduct"
                  :type_izd="'izd'"
                  data-testid="ModalShipments-Table-Specification"
                />
              </div>
            </div>

            <div
              v-if="props.shipment_sclad"
              id="tablebody_select"
              data-testid="ModalShipments-Table-Shipment"
            >
              <div
                v-if="state.selected_sh && state.selected_sh.length"
                data-testid="ModalShipments-Table-Selected"
              >
                <h4 data-testid="ModalShipments-Selected">
                  Выбранные на отгрузку :
                </h4>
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
                  data-testid="ModalShipments-Shipments"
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
                data-testid="ModalShipments-Specification"
              />
            </div>
          </div>
        </div>

        <!-- Комплектация/ примечание / История изменений -->
        <div class="table_block" data-testid="ModalShipments-TableBlock">
          <div
            v-if="!props.shipment_sclad"
            data-testid="ModalShipments-SpecificationTable-Container"
          >
            <h3 data-testid="ModalShipments-SpecificationTable-Heading">
              Комплектация изделия
            </h3>
            <table data-testid="ModalShipments-SpecificationTable-Table">
              <thead data-testid="ModalShipments-SpecificationTable-TableHead">
                <tr
                  data-testid="ModalShipments-SpecificationTable-TableRowHeader"
                >
                  <th
                    data-testid="ModalShipments-SpecificationTable-ColumnIndex"
                  >
                    #
                  </th>
                  <th
                    data-testid="ModalShipments-SpecificationTable-ColumnDesignation"
                  >
                    Обозначение
                  </th>
                  <th
                    data-testid="ModalShipments-SpecificationTable-ColumnName"
                  >
                    Наименование СБ или детали
                  </th>
                  <th
                    data-testid="ModalShipments-SpecificationTable-ColumnQuantity"
                  >
                    Кол-во
                  </th>
                </tr>
              </thead>
              <tbody data-testid="ModalShipments-SpecificationTable-TableBody">
                <tr
                  v-for="(obj, inx) of state.specificationList"
                  :key="obj.id"
                  class="td-row"
                  @click="
                    e => selectTr(inx, (e.target as HTMLElement).parentElement)
                  "
                  :data-testid="`ModalShipments-SpecificationTable-TableRow-${obj.id}`"
                >
                  <td
                    class="center"
                    :data-testid="`ModalShipments-SpecificationTable${obj.id}-ColumnIndex`"
                  >
                    {{ inx + 1 }}
                  </td>
                  <td
                    :data-testid="`ModalShipments-SpecificationTable${obj.id}-ColumnDesignation`"
                  >
                    {{ obj?.designation }}
                  </td>
                  <td
                    @click="showInformIzdel(obj?.id, obj?.type)"
                    :data-testid="`ModalShipments-SpecificationTable${obj.id}-ColumnName`"
                  >
                    {{ obj?.name }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalShipments-SpecificationTable${obj.id}-ColumnQuantity`"
                  >
                    <input
                      type="text"
                      :value="obj.quantity"
                      class="input_kol center"
                      disabled
                      :data-testid="`ModalShipments-SpecificationTable${obj.id}-InputQuantity`"
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div
            width="300px;"
            class="flex_direction"
            data-testid="ModalShipments-AdditionalInfo-DocumentsContainer"
          >
            <div
              class="file_content"
              style="width: fit-content; padding: 0"
              data-testid="ModalShipments-AdditionalInfo-DocumentsSection"
            >
              <h3 data-testid="ModalShipments-AdditionalInfo-DocumentsHeading">
                Документы
              </h3>
              <div
                v-if="
                  state.getOneShipments?.documents &&
                  state.getOneShipments?.documents?.length
                "
                data-testid="ModalShipments-AdditionalInfo-DocumentsList"
              >
                <table
                  data-testid="ModalShipments-AdditionalInfo-DocumentsTable"
                >
                  <thead
                    data-testid="ModalShipments-AdditionalInfo-DocumentsTableHead"
                  >
                    <tr
                      data-testid="ModalShipments-AdditionalInfo-DocumentsTableRowHeader"
                    >
                      <th
                        data-testid="ModalShipments-AdditionalInfo-DocumentsColumnFile"
                      >
                        Файл
                      </th>
                    </tr>
                  </thead>
                  <tbody
                    data-testid="ModalShipments-AdditionalInfo-DocumentsTableBody"
                  >
                    <tr
                      v-for="fil of state.getOneShipments?.documents || []"
                      :key="fil.id"
                      class="td-row"
                      @click="setDocs(fil)"
                      :data-testid="`ModalShipments-AdditionalInfo-DocumentsTableRow${fil.id}`"
                    >
                      <td
                        :data-testid="`ModalShipments-DocumentsRow-ColumnFile${fil.id}`"
                      >
                        {{ fil.name }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div data-testid="ModalShipments-AdditionalInfo-Container">
            <h3 data-testid="ModalShipments-AdditionalInfo-NoteHeading">
              Примечание
            </h3>
            <textarea
              v-if="state.getOneShipments?.description"
              maxlength="250"
              v-model="state.getOneShipments.description"
              disabled
              data-testid="ModalShipments-AdditionalInfo-NoteTextarea"
            ></textarea>
            <h3
              class="link_h3"
              @click="historyAction()"
              style="margin-top: 20px"
              data-testid="ModalShipments-AdditionalInfo-HistoryLink"
            >
              История изменений
            </h3>
          </div>
        </div>

        <div
          v-if="props.shipment_sclad && state.getOneShipments?.id"
          data-testid="ModalShipments-AdditionalInfo-ShipmentControl"
        >
          <div
            class="btn-control"
            v-if="state.hasAcess"
            data-testid="ModalShipments-AdditionalInfo-ButtonControl"
          >
            <button
              class="btn-small btn-add"
              @click="openShipment"
              data-testid="ModalShipments-AdditionalInfo-OpenShipmentButton"
            >
              Отгрузить
            </button>
          </div>
        </div>

        <div
          class="btn-control"
          data-testid="ModalShipments-AdditionalInfo-PrintButtons"
        >
          <button
            class="btn-small btn-add"
            @click="printPage('tablebody_select')"
            v-if="props.shipment_sclad"
            data-testid="ModalShipments-AdditionalInfo-PrintSelectedButton"
          >
            Печать c выбранными
          </button>
          <button
            class="btn-small btn-add"
            @click="printPage('tablebody')"
            data-testid="ModalShipments-AdditionalInfo-PrintButton"
          >
            Печать
          </button>
          <button
            class="btn-small btn-add"
            @click="actualModal"
            data-testid="ModalShipments-AdditionalInfo-ActualButton"
          >
            Актуализировать данные
          </button>
        </div>

        <ModalOpenFile
          :parametrs="state.itemFiles"
          v-if="state.itemFiles"
          :key="state.keyWhenModalGenerateFileOpen"
          :data-testid="`ModalShipments-ShipmentDetails-ModalOpenFile${state.keyWhenModalGenerateFileOpen}`"
        />

        <ModalDetal
          :key="state.detalModalKey"
          v-if="state.parametrs_detal"
          :id="state.parametrs_detal"
          :data-testid="`ModalShipments-ShipmentDetails-ModalDetal${state.parametrs_detal}`"
        />

        <ModalCbed
          :id="state.parametrs_cbed"
          :key="state.cbedModalKey"
          v-if="state.parametrs_cbed"
          :data-testid="`ModalShipments-ShipmentDetails-ModalCbed${state.parametrs_cbed}`"
        />

        <ModalBaseFiles
          v-if="state.showModalFile"
          :key="state.fileModalKey"
          :fileArrModal="state.documentsData"
          @unmount="unmount_filemodal"
          :data-testid="`ModalShipments-ShipmentDetails-ModalBaseFiles${state.fileModalKey}`"
        />

        <ModalShComlit
          v-if="state.showShipmentModal && state.getOneShipments"
          :key="state.shipmentKey"
          :selected_sh="state.selected_sh"
          @unmount="unmount_sh_complit_handle"
          :data-testid="`ModalShipments-ShipmentDetails-ModalShComlit${state.shipmentKey}`"
        />

        <ModalHistoryAction
          v-if="state.action_modal_key && state.getOneShipments?.number_order"
          :key="state.action_modal_key"
          :type="'shipment'"
          :object_id="state.getOneShipments?.id"
          :name="`Номер заказа: ${state.getOneShipments?.number_order}`"
          :data-testid="`ModalShipments-ShipmentDetails-ModalHistoryAction${state.getOneShipments?.id}`"
        />

        <Loader
          v-if="state.loader"
          :description="'Загрузка Заказов'"
          data-testid="ModalShipments-ShipmentDetails-Loader"
        />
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
import TableSpetification from '@/components/CbEd/TableSptification';
import { ActionEntityTypes, eSelectSpan } from '@sep-erp-server/zod-shared';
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
  shComplits: [],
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
  if (is_true) {
    await actualModal();
  } else emit('unmount_sh_complit');
};

const actualModal = async (): Promise<void> => {
  state.loader = true;
  state.selected_sh = [];
  await childrenSord(props.id_shipments);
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
          type: ActionEntityTypes.cbed
        };
      })
      .concat(
        state.listDetal.map(detal => {
          return {
            ...detal,
            quantity: detal.quantity * result.kol,
            type: ActionEntityTypes.detal
          };
        })
      );

    const ship_id_for_children = result.parent_id || result.id;

    const childrens = await shipmentsStore.fetchIncludesFolderSh({
      id: ship_id_for_children,
      includes: ['childrens']
    });

    if (childrens) {
      state.shComplits = childrens?.sh_complits || [];
      const child = childrens.childrens.filter(el => el.id != result.id);
      state.childrens = child;
    }

    const res = [result];
    state.childrens.push(res[0]);
    state.childrens.sort((a, b) => a.id - b.id);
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
  if (type == ActionEntityTypes.cbed) {
    if (id) {
      state.parametrs_cbed = id;
      state.cbedModalKey = random(1, 999);
    }
  }
  if (type == ActionEntityTypes.detal) {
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

.table_block {
  justify-content: space-between;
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
