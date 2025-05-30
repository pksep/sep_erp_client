<template>
  <div :data-testid="props.dataTestid">
    <table id="tableshipments" data-testid="TableComplectSclad-Table">
      <thead data-testid="TableComplectSclad-Thead">
        <tr class="fixed_table_85" data-testid="TableComplectSclad-TableRow">
          <th
            style="cursor: pointer"
            id="check"
            data-testid="TableComplectSclad-Header-Check"
          >
            <unicon
              name="check"
              fill="royalblue"
              data-testid="TableComplectSclad-HeaderCheck-Icon"
            />
          </th>
          <th data-testid="TableComplectSclad-Header-Order">Заказ</th>
          <th data-testid="TableComplectSclad-Header-Article">
            Артикул изделия
          </th>
          <th data-testid="TableComplectSclad-Header-Name">
            Наименование изделия
          </th>
          <th
            style="width: 100px; word-break: break-all"
            id="complect"
            data-testid="TableComplectSclad-Header-Complect"
          >
            Комплектация/особенности заказа
          </th>
          <th data-testid="TableComplectSclad-Header-Quantity">Кол-во, шт.</th>
          <th data-testid="TableComplectSclad-Header-Days">Кол-во, дней</th>
          <th data-testid="TableComplectSclad-Header-DaysLeft">
            Осталось дней
          </th>
          <th style="width: 50px" data-testid="TableComplectSclad-Header-Base">
            Основание
          </th>
          <th data-testid="TableComplectSclad-Header-Buyer">Покупатель</th>
          <th data-testid="TableComplectSclad-Header-CompletionLevel">
            Ур. комплектации
          </th>
          <th data-testid="TableComplectSclad-Header-CompletionByStock">
            Комплектация по остаткам
          </th>
          <th data-testid="TableComplectSclad-Header-ReadinessPercentage">
            Готовность к отгрузке в %
          </th>
          <th data-testid="TableComplectSclad-Header-Status">Статус</th>
          <th data-testid="TableComplectSclad-Header-PlannedShipmentDate">
            Дата план. отгрузки
          </th>
          <th data-testid="TableComplectSclad-header-ActualShipmentDate">
            Дата Факт. отгрузки
          </th>
          <th data-testid="TableComplectSclad-Header-Note">Примечание</th>
        </tr>
        <tr data-testid="TableComplectSclad-Header-SearchRow">
          <th colspan="4" data-testid="TableComplectSclad-Header-TableHeader">
            <Search
              :placeholder="'Поиск по номеру заказа, артиклу или наименованию'"
              @unmount="keySearch"
              data-testid="TableComplectSclad-Header-Search"
            />
          </th>
          <th data-testid="TableComplectSclad-Header-Empty" colspan="13"></th>
        </tr>
      </thead>
      <tbody data-testid="TableComplectSclad-TableBody">
        <tr
          v-for="shipments of props.shipmentsArr"
          :key="shipments.id"
          class="td-row"
          @click="
            e => toSelect(shipments, (e.target as HTMLElement).parentElement)
          "
          @dblclick="shipmentsModal"
          :data-testid="`TableComplectSclad-TableRow${shipments.id}`"
        >
          <td
            id="check"
            :data-testid="`TableComplectSclad-CellCheck${shipments.id}`"
          >
            <div
              class="center_block checkbox_parent"
              style="border: none; border-bottom: 1px solid #e4e4e4ce"
              :data-testid="`TableComplectSclad-Checkbox-Parent${shipments.id}`"
            >
              <p
                class="checkbox_block"
                :data-testid="`TableComplectSclad-Checkbox-ParentParagraph${shipments.id}`"
                @click="e => toSetShipments(shipments, e.target)"
              ></p>
            </div>
          </td>
          <td :data-testid="`TableComplectSclad-CellOrder${shipments.id}`">
            {{ shipmentsNullOneHandle(shipments.number_order) }}
          </td>
          <td :data-testid="`TableComplectSclad-CellArticle${shipments.id}`">
            {{ shipments.product ? shipments.product.articl : 'Нет Изделия' }}
          </td>
          <td :data-testid="`TableComplectSclad-CellName${shipments.id}`">
            {{ shipments.product ? shipments.product.name : 'Нет Изделия' }}
            <DiscontinuedIcon v-if="shipments.product.discontinued" />
          </td>
          <td
            class="center"
            @click="openComplectation(shipments)"
            id="complect"
            :data-testid="`TableComplectSclad-CellComplect${shipments.id}`"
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
              :data-testid="`TableComplectSclad-CellComplect-Image${shipments.id}`"
            />
            <p
              :data-testid="`TableComplectSclad-Cell-NotComplect${shipments.id}`"
              v-else
            >
              Нет комплектации
            </p>
          </td>
          <td
            class="center"
            :data-testid="`TableComplectSclad-Cell-Quantity${shipments.id}`"
          >
            {{ shipments.kol }}
          </td>
          <td
            class="center"
            :data-testid="`TableComplectSclad-Cell-Days${shipments.id}`"
          >
            {{
              dateDifferenceHandle(
                shipments.date_order,
                shipments.date_shipments
              )
            }}
          </td>
          <td
            class="center"
            :data-testid="`TableComplectSclad-Cell-Difference${shipments.id}`"
          >
            {{ shipments.difference }}
          </td>
          <td
            style="width: 50px; word-break: break-all"
            class="center active"
            @click="openDocuments(shipments)"
            :data-testid="`TableComplectSclad-Cell-Base${shipments.id}`"
          >
            {{ shipments.base }}
          </td>
          <td
            class="center"
            :data-testid="`TableComplectSclad-Cell-Buyer${shipments.id}`"
          >
            {{ shipments.buyer ? shipments.buyer?.name : 'нет' }}
          </td>
          <!-- Покупатель -->
          <th
            :class="`center ${Number(shipments?.lvl_complectation) < 100 ? 'work_operation' : 'success_operation'}`"
            :data-testid="`TableComplectSclad-Cell-CompletionLevel${shipments.id}`"
          >
            {{ shipments?.lvl_complectation + '%' }}
          </th>
          <td
            class="center"
            :data-testid="`TableComplectSclad-Cell-CompletionByStock${shipments.id}`"
          >
            <img
              src="@/assets/img/link.jpg"
              @click="openWaybillModal(shipments)"
              class="link_img"
              :data-testid="`TableComplectSclad-Cell-CompletionByStockImage${shipments.id}`"
              atl="Показать"
            />
          </td>
          <td
            class="center"
            :data-testid="`TableComplectSclad-Cell-CellStock${shipments.id}`"
          >
            0
          </td>
          <td
            v-if="shipments.status == state.enumShipments[0]"
            class="work_operation center"
            :data-testid="`TableComplectSclad-Cell-StatusOrdered${shipments.id}`"
          >
            {{ shipments.status }}
          </td>
          <td
            v-if="shipments.status == state.enumShipments[1]"
            class="delete_operation center"
            :data-testid="`TableComplectSclad-Cell-StatusDeleted${shipments.id}`"
          >
            {{ shipments.status }}
          </td>
          <td
            v-if="shipments.status == state.enumShipments[2]"
            class="success_operation center"
            :data-testid="`TableComplectSclad-Cell-StatusShipped${shipments.id}`"
          >
            {{ shipments.status }}
          </td>
          <td
            v-if="shipments.status == state.enumShipments[3]"
            class="delete_operation center"
            :data-testid="`TableComplectSclad-Cell-StatusOverdue${shipments.id}`"
          >
            {{ shipments.status }}
          </td>
          <td
            :data-testid="`TableComplectSclad-Cell-PlannedShipmentDate${shipments.id}`"
          >
            {{ dateToFormat(shipments.date_shipments) }}
          </td>
          <td
            :data-testid="`TableComplectSclad-Cell-ActualShipmentDate${shipments.id}`"
          >
            {{ shipments?.sh_complit?.date_shipments_fakt }}
          </td>
          <td
            class="center fix_size"
            v-if="!state.descriptionShow"
            :data-testid="`TableComplectSclad-Cell-Note${shipments.id}`"
          >
            <img
              src="@/assets/img/link.jpg"
              @click="openDescription(shipments.description)"
              class="link_img"
              :data-testid="`TableComplectSclad-Cell-NoteImage${shipments.id}`"
              atl="Показать"
            />
          </td>
          <td
            v-else
            :data-testid="`TableComplectSclad-Cell-Description${shipments.id}`"
          >
            {{ shipments.description }}
          </td>
        </tr>
      </tbody>
    </table>
    <ModalDescription
      v-if="state.showDescriptionModal"
      :open-modal="state.showDescriptionModal"
      :parametrs="state.description"
      :data-testid="`TableComplectSclad-Modal-Description`"
      @close="state.showDescriptionModal = false"
    />
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.itemFiles.length"
      :key="state.keyWhenModalGenerateFileOpen"
      :data-testid="`TableComplectSclad-Modal-OpenFile${state.keyWhenModalGenerateFileOpen}`"
    />
    <ModalKomplect
      v-if="state.selectShipments?.id"
      :key="state.komplectGenerateKey"
      :shipment-id="state.selectShipments?.id"
      :shipments="state.selectShipments"
      :data-testid="`TableComplectSclad-Modal-Komplect${state.selectShipments?.id}`"
    />
    <ModalShipments
      :key="state.keyModalShipments"
      v-if="state.showModalShipments && state.selectShipments.id"
      :id_shipments="state.selectShipments.id"
      :shipment_sclad="props.shipment_sclad"
      @unmount_sh_complit="unmount_sh_complit"
      @unmount_shpment="unmount_shpment"
      :data-testid="`TableComplectSclad-Modal-Shipments${state.selectShipments.id}`"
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
      :data-testid="`TableComplectSclad-Modal-AddWaybill${state.selectedAss?.id}`"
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
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';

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

const openDescription = (description: string) => {
  state.showDescriptionModal = true;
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
