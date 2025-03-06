<template>
  <div
    class="scroll-table"
    @scroll="callPagination"
    data-testid="ShipmentsTable-ScrollTable"
  >
    <table id="tableshipments" data-testid="ShipmentsTable-Table">
      <thead data-testid="ShipmentsTable-TableHead">
        <tr class="fixed_table_85" data-testid="ShipmentsTable-TableRow">
          <th
            v-if="props.isShowPlus"
            style="cursor: pointer"
            id="check"
            data-testid="ShipmentsTable-TableHead-Check"
          >
            <unicon
              name="check"
              fill="royalblue"
              data-testid="ShipmentsTable-TableHead-CheckIcon"
            />
          </th>
          <th v-else data-testid="ShipmentsTable-TableHead-Number">№</th>
          <th data-testid="ShipmentsTable-TableHead-Order">Заказ</th>
          <th data-testid="ShipmentsTable-TableHead-Article">
            Артикул изделия
          </th>
          <th data-testid="ShipmentsTable-TableHead-Name">
            Наименование изделия
          </th>
          <th
            style="width: 100px"
            id="complect"
            data-testid="ShipmentsTable-TableHead-Complect"
          >
            Комплектация/особенности заказа
          </th>
          <th data-testid="ShipmentsTable-TableHead-Quantity">Кол-во, шт.</th>
          <th data-testid="ShipmentsTable-TableHead-Days">Кол-во, дней</th>
          <th data-testid="ShipmentsTable-TableHead-DaysLeft">Осталось дней</th>
          <th style="width: 50px" data-testid="ShipmentsTable-TableHead-Basis">
            Основание
          </th>
          <th data-testid="ShipmentsTable-TableHead-Buyer">Покупатель</th>
          <th data-testid="ShipmentsTable-TableHead-CompletionLevel">
            Ур. комплектации
          </th>
          <th
            v-if="props.isShowKitRemnants"
            data-testid="ShipmentsTable-TableHead-KitRemnants"
          >
            Комплектация по остаткам
          </th>
          <th data-testid="ShipmentsTable-readiness-TableHead">
            Готовность к отгрузке в %
          </th>
          <th data-testid="ShipmentsTable-TableHead-Status">Статус</th>
          <th data-testid="ShipmentsTable-TableHead-UrgencyDate">
            Дата по срочности
          </th>
          <th data-testid="ShipmentsTable-TableHead-PlannedShipmentDate">
            Дата план. отгрузки
          </th>
          <th data-testid="ShipmentsTable-TableHead-ActualShipmentDate">
            Дата Факт. отгрузки
          </th>
          <th data-testid="ShipmentsTable-TableHead-Note">Примечание</th>
        </tr>
        <tr data-testid="ShipmentsTable-SearchRow">
          <th data-testid="ShipmentsTable-Search-Head" colspan="4">
            <Search
              :placeholder="'Поиск по Номеру заказа, артиклу или наименованию'"
              @unmount="keySearch"
              data-testid="ShipmentsTable-Search-Input"
            />
          </th>
          <th
            colspan="14"
            data-testid="ShipmentsTable-Search-TableHeadEmpty"
          ></th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="(shipments, index) of state.getShipments"
          :key="shipments.id"
          class="td-row"
          @click="
            e => toSelect(shipments, (e.target as HTMLElement).parentElement)
          "
          @dblclick="shipmentsModal"
          :data-testid="`ShipmentsTable-ShipmentRow${shipments.id}`"
        >
          <td
            v-if="props.isShowPlus"
            id="check"
            :data-testid="`ShipmentsTable-ShipmentCheck-TableCell${shipments.id}`"
          >
            <div
              class="center_block checkbox_parent"
              style="border: none; border-bottom: 1px solid #e4e4e4ce"
              :data-testid="`ShipmentsTable-ShipmentCheck-CheckboxParent${shipments.id}`"
            >
              <p
                class="checkbox_block"
                @click="e => toSetShipments(shipments, e.target)"
                :data-testid="`ShipmentsTable-ShipmentCheck-CheckboxParentParagraph${shipments.id}`"
              ></p>
            </div>
          </td>
          <td
            v-else
            style="text-align: center"
            :data-testid="`ShipmentsTable-TableCell-Index${shipments.id}`"
          >
            {{ index + 1 }}
          </td>
          <td
            :data-testid="`ShipmentsTable-TableCell-NumberOrder${shipments.id}`"
          >
            {{ shipmentsNullOneHandle(shipments.number_order) }}
          </td>
          <td
            :data-testid="`ShipmentsTable-TableCell-NumberOrder${shipments.id}`"
          >
            {{ shipments.product ? shipments.product.articl : 'Нет Изделия' }}
          </td>
          <td
            :data-testid="`ShipmentsTable-TableCell-NumberOrder${shipments.id}`"
          >
            {{ shipments.product ? shipments.product.name : 'Нет Изделия' }}
          </td>
          <td
            class="center"
            v-if="props.isShowKitRemnants"
            @click="openComplectation(shipments)"
            id="complect"
            :data-testid="`ShipmentsTable-TableCell-RenameKit${shipments.id}`"
          >
            <img
              src="@/assets/img/link.jpg"
              class="link_img"
              atl="Показать"
              :data-testid="`ShipmentsTable-TableCell-LinkImage${shipments.id}`"
            />
          </td>
          <td
            class="center"
            :data-testid="`ShipmentsTable-TableCell-Quantity${shipments.id}`"
          >
            {{ shipments.kol }}
          </td>
          <td
            class="center"
            :data-testid="`ShipmentsTable-TableCell-Days${shipments.id}`"
          >
            {{
              dateDifferenceHandle(
                shipments.date_order,
                shipments.date_shipments
              )
            }}
          </td>
          <td
            :class="{
              center: true
            }"
            :data-testid="`ShipmentsTable-TableCell-DaysToGo${shipments.id}`"
          >
            {{ daysToGo(shipments.date_shipments) }}
          </td>
          <!-- осталось дней -->
          <td
            style="width: 50px; word-break: break-all"
            class="center active"
            @click="openDocuments(shipments)"
            :data-testid="`ShipmentsTable-TableCell-Basic${shipments.id}`"
          >
            {{ shipments.base }}
          </td>
          <td
            class="center"
            :data-testid="`ShipmentsTable-TableCell-Buyer${shipments.id}`"
          >
            {{ shipments.buyer ? shipments.buyer?.name : 'нет' }}
          </td>
          <!-- Покупатель -->
          <th
            :class="`center ${Number(shipments?.lvl_complectation) < 100 ? 'work_operation' : 'success_operation'}`"
            :data-testid="`ShipmentsTable-TableCell-CompletionLevel${shipments.id}`"
          >
            {{ shipments?.lvl_complectation + '%' }}
          </th>
          <!-- Ур. комплектации -->
          <td
            class="center"
            :data-testid="`ShipmentsTable-TableCell-Waybill${shipments.id}`"
          >
            <img
              src="@/assets/img/link.jpg"
              @click="openWaybillModal(shipments)"
              class="link_img"
              :data-testid="`ShipmentsTable-TableCell-WaybillImage${shipments.id}`"
              atl="Показать"
            />
          </td>
          <td
            class="center"
            :data-testid="`ShipmentsTable-TableCell-StatusCode${shipments.id}`"
          >
            0
          </td>
          <td
            v-if="shipments.status == state.enumShipments[0]"
            class="work_operation center"
            :data-testid="`ShipmentsTable-TableCell-ShipmentsStatus${shipments.id}`"
          >
            {{ shipments.status }}
          </td>
          <td
            v-if="shipments.status == state.enumShipments[1]"
            class="delete_operation center"
            :data-testid="`ShipmentsTable-TableCell-StatusDeleted${shipments.id}`"
          >
            {{ shipments.status }}
          </td>
          <td
            v-if="shipments.status == state.enumShipments[2]"
            class="success_operation center"
            :data-testid="`ShipmentsTable-TableCell-Shipped${shipments.id}`"
          >
            {{ shipments.status }}
          </td>
          <td
            v-if="shipments.status == state.enumShipments[3]"
            class="delete_operation center"
            :data-testid="`ShipmentsTable-TableCell-StatusOverDue${shipments.id}`"
          >
            {{ shipments.status }}
          </td>
          <td
            @click.stop
            @dblclick.stop
            v-if="!props.isSclad"
            :data-testid="`ShipmentsTable-TableCell-StatusUrgencyDate${shipments.id}`"
          >
            <button
              v-if="shipments.date_by_urgency"
              class="btn-del"
              :style="{ marginBottom: '8px' }"
              @click="
                () => {
                  changeDatePicter('', shipments.id, shipments.date_by_urgency);
                }
              "
              :data-testid="`ShipmentsTable-TableCell-StatusUrgencyDateClear${shipments.id}`"
            >
              X
            </button>
            <DatePicterCustom
              :is-disabled="true"
              @unmount="
                data => {
                  changeDatePicter(
                    data,
                    shipments.id,
                    shipments.date_by_urgency
                  );
                }
              "
              :key="shipments.id"
              :date-start="
                shipments.date_by_urgency
                  ? dateToFormat(shipments.date_by_urgency)
                  : null
              "
              :data-testid="`ShipmentsTable-TableCell-DatePicker${shipments.id}`"
            />
          </td>
          <td
            class="center"
            v-else
            :data-testid="`ShipmentsTable-TableCell-DateStatic${shipments.id}`"
          >
            {{ dateToFormat(shipments.date_by_urgency) }}
          </td>
          <td
            :data-testid="`ShipmentsTable-TableCell-PlannedShipmentDate${shipments.id}`"
          >
            {{ dateToFormat(shipments.date_shipments) }}
          </td>

          <td
            class="center"
            :data-testid="`ShipmentsTable-TableCell-ActualShipmentDate${shipments.id}`"
          >
            {{
              shipments?.sh_complit?.date_shipments_fakt
                ? dateToFormat(shipments?.sh_complit?.date_shipments_fakt)
                : '-'
            }}
          </td>
          <td
            class="center fix_size"
            v-if="!state.description_show"
            :data-testid="`ShipmentsTable-TableCell-ShipmentDescriptionLink${shipments.id}`"
          >
            <img
              src="@/assets/img/link.jpg"
              @click="openDescription(shipments.description)"
              class="link_img"
              atl="Показать"
              :data-testid="`ShipmentsTable-TableCell-ShipmentLinkImage${shipments.id}`"
            />
          </td>
          <td
            v-else
            :data-testid="`ShipmentsTable-TableCell-ShipmentDescription${shipments.id}`"
          >
            {{ shipments.description }}
          </td>
        </tr>
      </tbody>
    </table>

    <Loader v-if="state.loader" />
    <ModalDescription
      v-if="state.showDescriptionModal"
      :key="state.descriptionKey"
      :parametrs="state.description"
      :data-testid="`ShipmentsTable-TableCell-ModalDescription${state.descriptionKey}`"
    />
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.itemFiles !== null"
      :key="state.keyWhenModalGenerateFileOpen"
      :data-testid="`ShipmentsTable-TableCell-ModalOpenFile${state.keyWhenModalGenerateFileOpen}`"
    />

    <ModalKomplect
      v-if="state.selectShipments"
      :key="state.komplect_generate_key"
      :shipment-id="state.selectShipments?.id"
      :shipments="state.selectShipments"
      :data-testid="`ShipmentsTable-TableCell-ModalKomplect${state.selectShipments?.id}`"
    />

    <ModalShipments
      :key="state.key_modal_shipments"
      v-if="state.show_modal_shipments && state.selectShipments.id"
      :id_shipments="state.selectShipments.id"
      :shipment_sclad="props.shipment_sclad"
      @unmount_sh_complit="unmountShComplit"
      @unmount_shpment="unmount_shpment"
      :data-testid="`ShipmentsTable-TableCell-ModalShipments${state.selectShipments.id}`"
    />
    <ModalAddWaybill
      v-if="state.keyAddWaybill && state.selectedAss?.id"
      :key="state.keyAddWaybill"
      :type_open="'open'"
      :assemblyId="state.selectedAss?.id"
      :data-testid="`ShipmentsTable-TableCell-AddWaybill${state.selectedAss?.id}`"
      @unmount="
        () => {
          keySearch('');
        }
      "
    />
    <ModalPromptMini
      v-if="state.keyPromptModal"
      :key="state.keyPromptModal"
      :text="
        state.selectedData
          ? 'Изменить дату по срочности заказа на: ' + state.selectedData + ' ?'
          : 'Вы желаете удалить дату по срочности?'
      "
      @unmount="unmountPrompt"
      :data-testid="`ShipmentsTable-TableCell-PromptMini${state.keyPromptModal}`"
    />
  </div>
</template>
<script setup lang="ts">
import print from 'print-js';
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import {
  eSelectSpan,
  dateToFormat,
  IzdType,
  DateMethods
} from '@sep-erp-server/zod-shared';
import ModalKomplect from '@/components/IssueShipment/ModalKomplect';
import ModalShipments from '@/components/IssueShipment/ModalShipments';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import ModalDescription from '@/UI/ModalDescription';
import ModalAddWaybill from '@/components/Sclad/Complect/ModalAddWaybill';
import { reactive, computed, watch, onMounted } from 'vue';
import { useAssembleStore } from '@/stores/assemble';
import { useShipmentStore } from '@/stores/shipments';
import { IShipmentsTableProps } from '@/components/IssueShipment/interfaces/interfaces';
import { statusShipment, shipmentsNullOne } from '@sep-erp-server/zod-shared';
import { handleScroll } from '@/utils/pagination';
import DatePicterCustom from '@/UI/DatePicter';
import ModalPromptMini from '@/UI/ModalPromptMini';

const shipmentsStore = useShipmentStore();
const assembleStore = useAssembleStore();

const emit = defineEmits(['unmount', 'unmount_sh_complit', 'unmount_search']);
const props = withDefaults(defineProps<IShipmentsTableProps>(), {
  shipmentStatus: () => [statusShipment.done, statusShipment.overbue],
  buyer_id: 0,
  isSclad: false
});

const state = reactive({
  keyPromptModal: null,
  selectedIdToUpdate: null,
  selectedData: null,
  lastSelectData: null,
  selectShipments: null,
  tr: null,
  select_tr: null,
  description_show: false,

  arrShipmentsState: [],

  komplect_generate_key: random(1, 999),

  showDescriptionModal: false,
  descriptionKey: random(1, 999),
  description: '',

  itemFiles: null,
  keyWhenModalGenerateFileOpen: random(1, 999),

  loader: false,

  key_modal_shipments: random(1, 999),
  show_modal_shipments: false,
  isScrolling: false,
  enumShipments: ['Заказано', 'Удалено', 'Отгружено', 'Просрочено'],
  sortStatusFromProps: [statusShipment.order, statusShipment.overbue],
  currentPage: 0,
  buyerIdFromProps: 0,
  searchString: '',
  keyAddWaybill: null,
  selectedAss: null,
  getShipmentsCount: computed(() => shipmentsStore.getShipmentsCount),
  getShipments: computed(() => shipmentsStore.getShipments)
});

watch(
  () => props.range,
  async () => {
    state.loader = true;
    shipmentsStore.clearShipments();
    state.currentPage = 0;
    state.searchString = '';
    await updateData();
    state.loader = false;
  }
);
watch(
  () => props.is_print,
  val => {
    if (!val) return false;
    state.description_show = true;

    setTimeout(() => {
      print({
        printable: 'tableshipments',
        type: 'html',
        targetStyles: ['*'],
        documentTitle: 'Задачи на отгрузку',
        ignoreElements: ['complect', 'check'],
        font_size: '10pt'
      });
      state.description_show = false;
    });
  }
);

watch(
  () => props.shipmentStatus,
  async (newValue, oldValue) => {
    if (newValue !== oldValue || newValue.length === 2) {
      state.loader = true;
      shipmentsStore.clearShipments();
      state.currentPage = 0;
      state.searchString = '';
      state.sortStatusFromProps = newValue;
      await updateData();
      state.loader = false;
    }
  }
);
watch(
  () => props.buyer_id,
  async newValue => {
    if (newValue !== 0) {
      state.loader = true;
      shipmentsStore.clearShipments();
      state.currentPage = 0;
      state.searchString = '';
      state.buyerIdFromProps = newValue;
      await updateData();
      state.loader = false;
    }
  }
);

/**
 * @fix функция не реализована. реализовать
 * @date 14.01.2025
 */
const unmountShComplit = () => {};

const unmountPrompt = async (data: boolean): Promise<void> => {
  state.loader = true;
  const DM = new DateMethods();
  state.keyPromptModal = null;
  let result = false;
  if (data) {
    result = await shipmentsStore.fetchUpdateDateUrgency({
      shipmentId: state.selectedIdToUpdate,
      newDateUrgency: state.selectedData
    });
    result
      ? showMessage('', 'Заказ успешно изменен')
      : showMessage('', 'Произошла ошибка при обновлении заказа');
  }
  shipmentsStore.setAllShipments(
    state.getShipments.map(shipment =>
      shipment.id === state.selectedIdToUpdate
        ? {
            ...shipment,
            date_by_urgency: data
              ? DM.toJsDateFormat(state.selectedData)
              : state.lastSelectData
          }
        : shipment
    )
  );

  state.loader = false;
};

const unmount_shpment = async () => {
  emit('unmount');
  shipmentsStore.pushAddShipments(state.arrShipmentsState);
};

const updateClearPagination = async () => {
  state.loader = true;
  state.currentPage = 0;
  await updateData();
};

const changeDatePicter = (date: string, id: number, lastDate: string): void => {
  if (date !== null) {
    state.selectedData = date;
    state.selectedIdToUpdate = id;
    state.lastSelectData = lastDate;
    state.keyPromptModal = random(1, 999);
  }
};

const keySearch = async str => {
  state.loader = true;
  shipmentsStore.clearShipments();
  state.currentPage = 0;
  state.searchString = str;
  await updateData();
  state.loader = false;
};
const openWaybillModal = async shipments => {
  state.loader = true;
  const { productId } = shipments;
  const assembly = await assembleStore.fetchAsseblyByIzdId({
    id: productId,
    type_izd: IzdType.product
  });
  state.loader = false;
  if (!assembly)
    return showMessage('', 'У данного изделия нет запущенной сборки', 'w');
  state.keyAddWaybill = random(1, 999);
  state.selectedAss = assembly;
};

const shipmentsModal = () => {
  if (state.selectShipments) {
    state.arrShipmentsState = state.getShipments;
    state.key_modal_shipments = random(1, 999);
    state.show_modal_shipments = true;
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
  state.select_tr = eSelectSpan(state.select_tr, e, 'checkbox_block_select');
  _select(shipments);
  emit('unmount', shipments);
  setTimeout(() => state.tr?.classList.remove('td-row-all'), 0);
};

const openDescription = description => {
  state.showDescriptionModal = true;
  state.descriptionKey = random(1, 999);
  state.description = description;
};

const dateDifferenceHandle = (date1: string, date2: string) => {
  const diffInMillis = new Date(date2).getTime() - new Date(date1).getTime();
  const diffInDays = diffInMillis / (1000 * 60 * 60 * 24);

  return Math.ceil(diffInDays);
};

const daysToGo = (isoDateString: string) => {
  const different = dateDifferenceHandle(
    new Date().toISOString(),
    isoDateString
  );
  return different;
};

const openComplectation = async sh => {
  state.komplect_generate_key = random(1, 999);
  state.selectShipments = sh;
};

const openDocuments = async shipments => {
  if (!shipments.id) return showMessage('', 'Документов нет', 'w');
  const ships = await shipmentsStore.fetchDocumentsShipments(shipments.id);

  if (ships.documents && ships.documents.length) {
    for (const doc of ships.documents) {
      if (doc.name == shipments.base) {
        state.keyWhenModalGenerateFileOpen = random(1, 999);
        state.itemFiles = doc;
      }
    }
  } else showMessage('', 'Документов нет', 'w');
};

const clearAllFilters = async () => {
  shipmentsStore.clearFilters();
  shipmentsStore.clearShipments();
  state.loader = true;
  state.currentPage = 0;
  state.sortStatusFromProps = [statusShipment.order, statusShipment.overbue];
  state.buyerIdFromProps = 0;
  state.searchString = '';
  await updateData();
  state.loader = false;
};
const updateData = async () => {
  state.loader = true;
  await shipmentsStore.fetchShipmentsPagination({
    offset: state.currentPage,
    status: props.shipmentStatus,
    date_range: props.range,
    buyer_id: state.buyerIdFromProps,
    search_str: state.searchString
  });
  state.loader = false;
};
const paginationFetch = async () => {
  if (state.getShipments.length) {
    state.loader = true;
    state.currentPage += 1;
    await updateData();
    state.loader = false;
  }
};

const callPagination = event => {
  state.loader = true;
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: state.getShipmentsCount,
    allFilesLength: state.getShipments.length,
    state: state,
    scrollElement: '.scroll-table',
    el: document
  });

  state.loader = false;
};
onMounted(async () => {
  shipmentsStore.clearShipments();
  await updateData();
});
defineExpose({
  clearAllFilters,
  updateClearPagination
});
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

.scroll-table {
  height: 68vh;
  max-height: 1000px;
  overflow: scroll;
  direction: ltr;
  width: 100%;
}

.fixed_table_85 {
  position: sticky;
  top: 0px;
  background: #b6b6b6;
}
</style>
