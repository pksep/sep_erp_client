<template>
  <div>
    <table id="tableshipments" data-testid="TableComplectSclad-table">
      <thead>
        <tr class="fixed_table_85">
          <th
            style="cursor: pointer"
            id="check"
            data-testid="TableComplectSclad-header-check"
          >
            <unicon name="check" fill="royalblue" />
          </th>
          <th data-testid="TableComplectSclad-header-order">Заказ</th>
          <th data-testid="TableComplectSclad-header-article">
            Артикул изделия
          </th>
          <th data-testid="TableComplectSclad-header-name">
            Наименование изделия
          </th>
          <th
            style="width: 100px; word-break: break-all"
            id="complect"
            data-testid="TableComplectSclad-header-complect"
          >
            Комплектация/особенности заказа
          </th>
          <th data-testid="TableComplectSclad-header-quantity">Кол-во, шт.</th>
          <th data-testid="TableComplectSclad-header-days">Кол-во, дней</th>
          <th data-testid="TableComplectSclad-header-days-left">
            Осталось дней
          </th>
          <th style="width: 50px" data-testid="TableComplectSclad-header-base">
            Основание
          </th>
          <th data-testid="TableComplectSclad-header-buyer">Покупатель</th>
          <th data-testid="TableComplectSclad-header-completion-level">
            Ур. комплектации
          </th>
          <th data-testid="TableComplectSclad-header-completion-by-stock">
            Комплектация по остаткам
          </th>
          <th data-testid="TableComplectSclad-header-readiness-percentage">
            Готовность к отгрузке в %
          </th>
          <th data-testid="TableComplectSclad-header-status">Статус</th>
          <th data-testid="TableComplectSclad-header-planned-shipment-date">
            Дата план. отгрузки
          </th>
          <th data-testid="TableComplectSclad-header-actual-shipment-date">
            Дата Факт. отгрузки
          </th>
          <th data-testid="TableComplectSclad-header-note">Примечание</th>
        </tr>
        <tr>
          <th colspan="4">
            <Search
              :placeholder="'Поиск по Номеру заказа, артиклу или наименованию'"
              @unmount="keySearch"
              data-testid="TableComplectSclad-search"
            />
          </th>
          <th colspan="13"></th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="shipments of props.shipmentsArr"
          :key="shipments"
          class="td-row"
          @click="
            e => toSelect(shipments, (e.target as HTMLElement).parentElement)
          "
          @dblclick="shipmentsModal"
          data-testid="TableComplectSclad-row"
        >
          <td id="check" data-testid="TableComplectSclad-cell-check">
            <div
              class="center_block checkbox_parent"
              style="border: none; border-bottom: 1px solid #e4e4e4ce"
            >
              <p
                class="checkbox_block"
                @click="e => toSetShipments(shipments, e.target)"
              ></p>
            </div>
          </td>
          <td data-testid="TableComplectSclad-cell-order">
            {{ shipmentsNullOneHandle(shipments.number_order) }}
          </td>
          <td data-testid="TableComplectSclad-cell-article">
            {{ shipments.product ? shipments.product.articl : 'Нет Изделия' }}
          </td>
          <td data-testid="TableComplectSclad-cell-name">
            {{ shipments.product ? shipments.product.name : 'Нет Изделия' }}
          </td>
          <td
            class="center"
            @click="openComplectation(shipments)"
            id="complect"
            data-testid="TableComplectSclad-cell-complect"
          >
            <img
              src="@/assets/img/link.jpg"
              class="link_img"
              atl="Показать"
              v-if="
                organiseListToFormat({
                  kol: shipments.kol,
                  listCbed: shipments?.product?.listCbed,
                  listDetal: shipments?.product?.listDetal
                }).length
              "
            />
            <p v-else>Нет комплектации</p>
          </td>
          <td class="center" data-testid="TableComplectSclad-cell-quantity">
            {{ shipments.kol }}
          </td>
          <td class="center" data-testid="TableComplectSclad-cell-days">
            {{
              dateDifferenceHandle(
                shipments.date_order,
                shipments.date_shipments
              )
            }}
          </td>
          <td class="center" data-testid="TableComplectSclad-cell-days-left">
            {{ shipments.difference }}
          </td>
          <td
            style="width: 50px; word-break: break-all"
            class="center active"
            @click="openDocuments(shipments)"
            data-testid="TableComplectSclad-cell-base"
          >
            {{ shipments.base }}
          </td>
          <td class="center" data-testid="TableComplectSclad-cell-buyer">
            {{ shipments.buyer ? shipments.buyer?.name : 'нет' }}
          </td>
          <!-- Покупатель -->
          <th
            :class="`center ${Number(shipments?.lvl_complectation) < 100 ? 'work_operation' : 'success_operation'}`"
            data-testid="TableComplectSclad-cell-completion-level"
          >
            {{ shipments?.lvl_complectation + '%' }}
          </th>
          <td
            class="center"
            data-testid="TableComplectSclad-cell-completion-by-stock"
          >
            <img
              src="@/assets/img/link.jpg"
              @click="openWaybillModal(shipments)"
              class="link_img"
              atl="Показать"
            />
          </td>
          <td class="center" data-testid="TableComplectSclad-cell-stock">0</td>
          <td
            v-if="shipments.status == state.enumShipments[0]"
            class="work_operation center"
            data-testid="TableComplectSclad-cell-status-ordered"
          >
            {{ shipments.status }}
          </td>
          <td
            v-if="shipments.status == state.enumShipments[1]"
            class="delete_operation center"
            data-testid="TableComplectSclad-cell-status-deleted"
          >
            {{ shipments.status }}
          </td>
          <td
            v-if="shipments.status == state.enumShipments[2]"
            class="success_operation center"
            data-testid="TableComplectSclad-cell-status-shipped"
          >
            {{ shipments.status }}
          </td>
          <td
            v-if="shipments.status == state.enumShipments[3]"
            class="delete_operation center"
            data-testid="TableComplectSclad-cell-status-overdue"
          >
            {{ shipments.status }}
          </td>
          <td data-testid="TableComplectSclad-cell-planned-shipment-date">
            {{ dateToFormat(shipments.date_shipments) }}
          </td>
          <td data-testid="TableComplectSclad-cell-actual-shipment-date">
            {{ shipments?.sh_complit?.date_shipments_fakt }}
          </td>
          <td
            class="center fix_size"
            v-if="!state.descriptionShow"
            data-testid="TableComplectSclad-cell-note"
          >
            <img
              src="@/assets/img/link.jpg"
              @click="openDescription(shipments.description)"
              class="link_img"
              atl="Показать"
            />
          </td>
          <td v-else data-testid="TableComplectSclad-cell-note">
            {{ shipments.description }}
          </td>
        </tr>
      </tbody>
    </table>
    <ModalDescription
      v-if="state.showDescriptionModal"
      :key="state.descriptionKey"
      :parametrs="state.description"
      data-testid="TableComplectSclad-modal-description"
    />
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.itemFiles.length"
      :key="state.keyWhenModalGenerateFileOpen"
      data-testid="TableComplectSclad-modal-open-file"
    />
    <ModalKomplect
      v-if="state.selectShipments?.id"
      :key="state.komplectGenerateKey"
      :shipment-id="state.selectShipments?.id"
      :shipments="state.selectShipments"
      data-testid="TableComplectSclad-modal-komplect"
    />
    <ModalShipments
      :key="state.keyModalShipments"
      v-if="state.showModalShipments && state.selectShipments.id"
      :id_shipments="state.selectShipments.id"
      :shipment_sclad="props.shipment_sclad"
      @unmount_sh_complit="unmount_sh_complit"
      @unmount_shpment="unmount_shpment"
      data-testid="TableComplectSclad-modal-shipments"
    />
    <ModalAddWaybill
      v-if="state.keyAddWaybill && state.selectedAss?.id"
      :key="state.keyAddWaybill"
      :type_open="'open'"
      :assemblyId="state.selectedAss?.id"
      @unmount="
        async () => {
          state.loader = true;
          await keySearch('');
          state.loader = false;
        }
      "
      data-testid="TableComplectSclad-modal-add-waybill"
    />
  </div>
</template>
<script setup lang="ts">
import print from 'print-js';
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import {
  eSelectSpan,
  shipmentsNullOne,
  dateToFormat,
  IzdType,
  organiseListToFormat
} from '@sep-erp-server/zod-shared';
import ModalKomplect from '@/components/IssueShipment/ModalKomplect';
import ModalShipments from '@/components/IssueShipment/ModalShipments';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import ModalDescription from '@/UI/ModalDescription';
import ModalAddWaybill from '@/components/Sclad/Complect/ModalAddWaybill';
import { reactive, computed, watch } from 'vue';
import { useAssembleStore } from '@/stores/assemble';
import { useShipmentStore } from '@/stores/shipments';
import { ITableComplectScladProps } from '@/components/IssueShipment/interfaces/interfaces';

const shipmentsStore = useShipmentStore();
const assembleStore = useAssembleStore();

const emit = defineEmits(['unmount', 'unmount_sh_complit', 'unmount_search']);
const props = withDefaults(defineProps<ITableComplectScladProps>(), {
  shipmentsArr: () => [],
  is_print: false
});

const state = reactive({
  selectShipments: null,
  tr: null,
  selectTr: null,
  descriptionShow: false,

  arrShipmentsState: [],

  komplectGenerateKey: random(1, 999),

  showDescriptionModal: false,
  descriptionKey: random(1, 999),
  description: '',

  itemFiles: [],
  keyWhenModalGenerateFileOpen: random(1, 999),

  loader: false,

  keyModalShipments: random(1, 999),
  showModalShipments: false,

  enumShipments: ['Заказано', 'Удалено', 'Отгружено', 'Просрочено'],
  keyAddWaybill: random(1, 999),
  selectedAss: null,
  getShipments: computed(() => shipmentsStore.getShipments)
});

watch(
  () => props.is_print,
  val => {
    if (!val) return false;
    state.descriptionShow = true;

    setTimeout(() => {
      print({
        printable: 'tableshipments',
        type: 'html',
        targetStyles: ['*'],
        documentTitle: 'Задачи на отгрузку',
        ignoreElements: ['complect', 'check'],
        font_size: '10pt'
      });
      state.descriptionShow = false;
    });
  }
);

const unmount_shpment = async () => {
  emit('unmount');
  shipmentsStore.pushAddShipments(state.arrShipmentsState);
};

const unmount_sh_complit = () => {
  emit('unmount_sh_complit');
};

const keySearch = str => {
  emit('unmount_search', String(str));
};

const openWaybillModal = async shipments => {
  state.loader = true;
  const { productId } = shipments;
  const assembly = await assembleStore.fetchAsseblyByIzdId({
    id: productId,
    type_izd: IzdType.product
  });
  state.selectedAss = assembly;
  state.loader = false;
};

const shipmentsModal = () => {
  if (state.selectShipments) {
    state.arrShipmentsState = state.getShipments;
    state.keyModalShipments = random(1, 999);
    state.showModalShipments = true;
  }
};

const shipmentsNullOneHandle = sh => {
  return shipmentsNullOne(sh);
};

const _select = shipments => {
  if (state.selectShipments && state.selectShipments.id == shipments.id)
    state.selectShipments = null;

  state.selectShipments = shipments;
  emit('unmount', state.selectShipments);
};

const toSelect = (shipments, e) => {
  state.tr = eSelectSpan(state.tr, e);
  _select(shipments);
};

const toSetShipments = (shipments, e) => {
  state.selectTr = eSelectSpan(state.selectTr, e, 'checkbox_block_select');
  _select(shipments);
  setTimeout(() => state.tr?.classList.remove('td-row-all'), 0);
};

const openDescription = description => {
  state.showDescriptionModal = true;
  state.descriptionKey = random(1, 999);
  state.description = description;
};

const dateDifferenceHandle = (date1, date2) => {
  const diffInMillis = new Date(date2).getTime() - new Date(date1).getTime();
  const diffInDays = diffInMillis / (1000 * 60 * 60 * 24);

  return Math.ceil(diffInDays);
};

const openComplectation = sh => {
  state.komplectGenerateKey = random(1, 999);
  state.selectShipments = sh;
};

const openDocuments = async shipments => {
  if (!shipments.id) return showMessage('', 'Документов нет', 'w');
  const ships = await shipmentsStore.fetchDocumentsShipments(shipments.id);

  if (ships.documents && ships.documents.length) {
    for (const doc of ships.documents) {
      if (doc.name == shipments.base) {
        state.keyWhenModalGenerateFileOpen = random(1, 999);
        state.itemFiles = [doc];
      }
    }
  } else showMessage('', 'Документов нет', 'w');
};
</script>

<style scoped>
.osob {
  display: flex;
  flex-direction: column;
  flex-wrap: wrap;
}
.osob * {
  margin: 0px;
}

.fixed_table_85 {
  position: sticky;
  top: 0px;
  background: #b6b6b6;
}
</style>
