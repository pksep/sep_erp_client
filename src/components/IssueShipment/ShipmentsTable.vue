<template>
  <div class="shipments-content">
    <div
      :class="{
        'table-yui-kit__border': true,
        'table-yui-kit-with-scroll': true,
        'in-modal': props.inModal
      }"
      @scroll="e => nextTick(() => !props.inModal && callPagination(e))"
    >
      <table class="table-yui-kit" id="tableshipments">
        <thead class="table-yui-kit__thead table-file-head">
          <tr class="table-yui-kit__tr">
            <th
              v-if="props.enableSelecting"
              class="table-yui-kit__th colored"
              id="check"
              width="50"
            >
              <YCheckbox
                size="small"
                :disabled="isDisableCheckedAll()"
                @update:model-value="checked => handleCheckAll(checked)"
                :model-value="isCheckedAll()"
              />
            </th>
            <th class="table-yui-kit__th colored" id="check" width="26">
              {{ ' ' }}
            </th>
            <th class="table-yui-kit__th colored" width="64">№</th>
            <th class="table-yui-kit__th colored" width="116">Заказ</th>
            <th class="table-yui-kit__th colored" width="119">
              Артикул изделия
            </th>
            <th
              class="table-yui-kit__th colored"
              :width="props.inModal ? '190' : '251'"
            >
              Наименование изделия
            </th>
            <th class="table-yui-kit__th colored" width="69">Кол-во, шт</th>
            <th class="table-yui-kit__th colored" width="69">Кол-во, дней</th>
            <th class="table-yui-kit__th colored" width="84">Осталось дней</th>
            <th class="table-yui-kit__th colored" width="179">Основание</th>
            <th class="table-yui-kit__th colored" width="179">Покупатель</th>
            <th class="table-yui-kit__th colored" width="122">
              Уровень комплектации
            </th>
            <th class="table-yui-kit__th colored" width="101">Статус</th>
            <th
              class="table-yui-kit__th colored"
              :width="props.inModal ? '157' : '181'"
            >
              Дата по срочности
            </th>
            <th class="table-yui-kit__th colored" width="119">
              Дата плановой отгрузки
            </th>
            <th class="table-yui-kit__th colored" width="119">
              Дата фактической отгрузки
            </th>
            <th
              v-if="props.inModal"
              width="120"
              class="table-yui-kit__th colored"
            >
              Н/Ч требуется
            </th>
            <th
              v-if="props.inModal"
              width="120"
              class="table-yui-kit__th colored"
            >
              Н/Ч выполнено
            </th>
            <th
              v-if="props.inModal"
              width="120"
              class="table-yui-kit__th colored"
            >
              Н/Ч осталось
            </th>
          </tr>
          <tr class="table-yui-kit__tr">
            <th class="table-yui-kit__th" colspan="100">
              <div class="search">
                <YSearch
                  :placeholder="'Поиск по номеру заказа, артиклу или наименованию'"
                  @input="keySearch"
                  v-model="state.searchString"
                  show-history
                />
              </div>
            </th>
          </tr>
        </thead>
        <tbody
          class="table-yui-kit__tbody table-yui-kit__tbody-with-scroll table-file-body"
        >
          <tr
            v-for="(shipments, index) of state.getShipments"
            :key="shipments"
            @click="() => handleActiveShipment(shipments)"
            @dblclick="() => openShipmentModal(shipments)"
            :class="[
              'table-yui-kit__tr',
              { active: state.activedShipment?.id === shipments.id }
            ]"
          >
            <td
              class="table-yui-kit__td"
              width="50"
              @click.stop="checkShipments(shipments)"
              v-if="props.enableSelecting"
            >
              <YIcon v-if="props.deleteIcon" name="delete-small" class="red5" />
              <YCheckbox
                v-else
                type="checkbox"
                :model-value="isChecked(shipments.id)"
                @update:model-value="checkShipments(shipments)"
                @click.stop
                :disabled="shipments.status === 'Отгружено'"
              />
            </td>
            <td
              class="table-yui-kit__td"
              width="26"
              @click="openPopover(shipments.id)"
              @click.stop
            >
              <YPopover
                :is-show="state.openPopover[shipments.id]"
                @close="() => (state.openPopover[shipments.id] = false)"
                :options="[
                  {
                    value: 'Комплектация',
                    function: () => {
                      state.selectedShipment = shipments;
                      state.showShipmentComplectModal = true;
                    }
                  },
                  {
                    value: 'Примечание',
                    function: () => openDescription(shipments.description)
                  },
                  {
                    value: 'Накладной на комплектацию',
                    function: () => openWaybillModal(shipments)
                  }
                ]"
                tooltip="Комплектация, примечание и др."
              />
            </td>

            <td class="table-yui-kit__td" width="64">{{ index + 1 }}</td>

            <td class="table-yui-kit__td left" width="116">
              {{ shipments.number_order }}
            </td>

            <td class="table-yui-kit__td left" width="119">
              {{ shipments.product ? shipments.product.articl : 'Нет Изделия' }}
            </td>

            <td
              class="table-yui-kit__td left link"
              :width="props.inModal ? '190' : '251'"
              @click.stop="state.selectedProductId = shipments.product?.id"
              @dblclick.stop="state.selectedProductId = shipments.product?.id"
            >
              <div class="table-yui-kit__wrapper">
                {{ shipments.product ? shipments.product.name : 'Нет Изделия'
                }}<span class="warning-block" v-if="shipments.bron">
                  <YIcon name="alert-triangle" width="20" height="20" />
                </span>
              </div>
            </td>
            <td class="table-yui-kit__td" width="69">
              {{ shipments.kol }}
            </td>
            <td class="table-yui-kit__td" width="69">
              {{
                dateDifferenceHandle(
                  shipments.date_order,
                  shipments.date_shipments
                )
              }}
            </td>
            <td class="table-yui-kit__td" width="84">
              {{ daysToGo(shipments.date_shipments) }}
            </td>
            <td
              :class="{
                'table-yui-kit__td left': true,
                link: !!shipments.base
              }"
              width="179"
              @click="openDocuments(shipments)"
              @dblclick="
                e => {
                  if (shipments.base) {
                    e.stopPropagation();
                  }
                }
              "
            >
              {{ shipments.base ? shortText(shipments.base) : '-' }}
            </td>
            <td
              :class="{
                'table-yui-kit__td left': true,
                link: !!shipments.company
              }"
              width="179"
              @click.stop="openBuyerModal(shipments.company_id)"
              @dblclick.stop="openBuyerModal(shipments.company_id)"
            >
              {{ shipments.company ? shipments.company?.name : 'нет' }}
            </td>
            <td class="table-yui-kit__td" width="122">
              <div class="td-flex">
                <YCircularProgress
                  :percent="shipments?.lvl_complectation || 0"
                />
                {{ (shipments?.lvl_complectation || 0) + '%' }}
              </div>
            </td>
            <td class="table-yui-kit__td left" width="100">
              <YBadges
                class="badge"
                v-if="!!shipments.status"
                :text="shipments.status"
                :type="
                  {
                    Удалено: 'pink',
                    Отгружено: 'green',
                    Заказано: 'orange',
                    Просрочено: 'red'
                  }[shipments.status]
                "
                readonly
                disabled
              />
            </td>
            <td
              class="table-yui-kit__td"
              :width="props.inModal ? '157' : '181'"
            >
              <UrgencyCalendar
                :date="shipments.date_by_urgency"
                :shipment-id="shipments.id"
              />
            </td>
            <td class="table-yui-kit__td left" width="119">
              {{ dateToFormat(shipments.date_shipments) }}
            </td>
            <td class="table-yui-kit__td left" width="119">
              {{
                shipments.sh_complits?.[0]?.date_shipments_fakt
                  ? dateToFormat(shipments.sh_complits[0].date_shipments_fakt)
                  : '-'
              }}
            </td>
            <td v-if="props.inModal" width="120" class="table-yui-kit__td">
              -
            </td>
            <td v-if="props.inModal" width="120" class="table-yui-kit__td">
              -
            </td>
            <td v-if="props.inModal" width="120" class="table-yui-kit__td">
              -
            </td>
          </tr>
        </tbody>
      </table>

      <Loader v-if="state.loader" />
      <ModalDescription
        v-if="state.showDescriptionModal"
        :open-modal="state.showDescriptionModal"
        :parametrs="state.description"
        @close="state.showDescriptionModal = false"
      />
      <ModalOpenFile
        :parametrs="state.itemFiles"
        v-if="state.itemFiles !== null"
        :key="state.keyWhenModalGenerateFileOpen"
      />
      <ModalShipmentComplect
        v-if="state.showShipmentComplectModal"
        :shipment="state.selectedShipment"
        @close="state.showShipmentComplectModal = false"
      />
      <ModalShipments
        v-if="state.selectedShipment?.id"
        :open="state.show_modal_shipments"
        :id_shipments="state.selectedShipment.id"
        :shipment_sclad="props.isSclad"
        @unmount_shpment="unmount_shpment"
        @unmount-close="unmountCloseShipmentModal"
      />
      <ModalAddWaybill
        v-if="state.keyAddWaybill && state.selectedAss?.id"
        :key="state.keyAddWaybill"
        :type_open="'open'"
        :assemblyId="state.selectedAss?.id"
      />
      <ModalProduct
        v-if="!!state.selectedProductId"
        :id="state.selectedProductId"
        @unmount="state.selectedProductId = null"
      />
      <ModalCompany
        v-if="state.showModalBuyer"
        :id="state.modalBuyerId"
        @close="state.showModalBuyer = false"
      />
    </div>
  </div>
</template>
<script setup lang="ts">
import print from 'print-js';
import { debounce, random } from 'lodash';
import { showMessage } from '@/utils/';
import {
  dateToFormat,
  IzdType,
  ModelShipments
} from '@sep-erp-server/zod-shared';
import ModalShipments from '@/components/IssueShipment/ModalShipments.vue';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import ModalDescription from '@/UI/ModalDescription';
import ModalAddWaybill from '@/components/Sclad/Complect/ModalAddWaybill';
import { reactive, computed, watch, onMounted, nextTick } from 'vue';
import { useShipmentStore } from '@/stores/shipments';
import { IShipmentsTableProps } from '@/components/IssueShipment/interfaces/interfaces';
import { statusShipment } from '@sep-erp-server/zod-shared';
import { handleScroll } from '@/utils/pagination';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalShipmentComplect from '@/components/IssueShipment/ModalShipmentComplect.vue';
import UrgencyCalendar from '@/components/IssueShipment/UrgencyCalendar.vue';
import ModalCompany from '@/components/Company/ModalCompany.vue';
import Loader from '@/UI/Loader.vue';
import { useAssembleStore } from '@/stores/assemble';

const shipmentsStore = useShipmentStore();
const assembleStore = useAssembleStore();

const emit = defineEmits(['unmount', 'select', 'delete']);
const props = withDefaults(defineProps<IShipmentsTableProps>(), {
  shipmentStatus: () => [statusShipment.done, statusShipment.overbue],
  enableSelecting: false,
  deleteIcon: false
});

const state = reactive({
  selectedShipment: null,
  activedShipment: null,
  tr: null,
  openPopover: {},
  select_tr: null,
  description_show: false,

  arrShipmentsState: [],

  komplect_generate_key: random(1, 999),

  showDescriptionModal: false,
  description: '',

  itemFiles: null,
  range: {
    start: null,
    end: null
  },
  keyWhenModalGenerateFileOpen: random(1, 999),

  loader: false,

  key_modal_shipments: random(1, 999),
  show_modal_shipments: false,
  showShipmentComplectModal: false,
  isScrolling: false,
  enumShipments: ['Заказано', 'Удалено', 'Отгружено', 'Просрочено'],
  sortStatusFromProps: [statusShipment.order, statusShipment.overbue],
  currentPage: 0,
  buyerIdFromProps: 0,
  searchString: '',
  keyAddWaybill: null,
  selectedAss: null,
  getShipmentsCount: computed(() => shipmentsStore.getShipmentsCount),
  getShipments: computed(() => props.shipments || shipmentsStore.getShipments),
  selectedProductId: null,
  modalBuyerId: null,
  showModalBuyer: false,
  selectedShipments: []
});

watch([() => props.range?.start, () => props.range?.end], async () => {
  state.range = props.range;
  state.loader = true;
  shipmentsStore.clearShipments();
  state.currentPage = 0;
  state.searchString = '';
  await updateData();
  state.loader = false;
});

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
    state.loader = true;
    shipmentsStore.clearShipments();
    state.currentPage = 0;
    state.searchString = '';
    state.buyerIdFromProps = newValue;
    await updateData();
    state.loader = false;
  }
);

watch(
  () => props.shipments,
  () => (state.selectedShipments = [])
);

const unmount_shpment = async () => {
  emit('unmount');
  shipmentsStore.pushAddShipments(state.arrShipmentsState);
};

const updateClearPagination = async () => {
  state.loader = true;
  state.currentPage = 0;
  await updateData();
};

const openPopover = (id: number): void => {
  if (!state.openPopover[id]) {
    state.openPopover = {};
  }
  state.openPopover[id] = !state.openPopover[id];
};

const keySearch = debounce(async (str): Promise<void> => {
  shipmentsStore.clearShipments();
  state.currentPage = 0;
  state.searchString = str;
  await updateData();
}, 1000);

const handleActiveShipment = (shipment: ModelShipments): void => {
  if (state.activedShipment === shipment) {
    state.activedShipment = null;
    emit('unmount', null);
  } else {
    state.activedShipment = shipment;
    emit('unmount', shipment);
  }
};

const openShipmentModal = (shipment: ModelShipments): void => {
  if (!props.inModal) {
    state.selectedShipment = shipment;
    state.arrShipmentsState = state.getShipments;
    state.key_modal_shipments = random(1, 999);
    state.show_modal_shipments = true;
  }
};

const unmountCloseShipmentModal = (): void => {
  state.show_modal_shipments = false;
};

const openDescription = description => {
  state.showDescriptionModal = true;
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

const openDocuments = async (shipments: ModelShipments) => {
  if (!shipments.base) return;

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

const openBuyerModal = async (buyerId: number) => {
  state.showModalBuyer = true;
  state.modalBuyerId = buyerId;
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
  if (state.currentPage === 0) {
    state.activedShipment = null;
    emit('unmount', null);
  }
  await shipmentsStore.fetchShipmentsPagination({
    offset: state.currentPage,
    status: props.shipmentStatus,
    date_range: state.range,
    company_id: state.buyerIdFromProps,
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
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: state.getShipmentsCount,
    allFilesLength: state.getShipments.length,
    state: state,
    scrollElement: '.table-yui-kit-with-scroll'
  });
};

const shortText = (str: string) => {
  if (str?.length > 50) {
    return str.slice(0, 47) + '...';
  }

  return str;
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

const isChecked = (id: number) =>
  state.selectedShipments.some(p => p.id === id);

const checkShipments = (shipment: ModelShipments) => {
  if (props.deleteIcon) {
    emit('delete', shipment);
    return;
  }

  if (!isChecked(shipment.id)) {
    state.selectedShipments = [...state.selectedShipments, shipment];
  } else {
    state.selectedShipments = [
      ...state.selectedShipments.filter(p => p.id !== shipment.id)
    ];
  }

  emit('select', state.selectedShipments);
};

const isDisableCheckedAll = () => {
  return (
    state.getShipments.filter(sh => sh.status !== 'Отгружено').length === 0
  );
};

const isCheckedAll = () => {
  return (
    state.getShipments.filter(sh => sh.status !== 'Отгружено').length ===
      state.selectedShipments.length && state.selectedShipments.length > 0
  );
};

const handleCheckAll = (checked: boolean) => {
  if (checked) {
    state.selectedShipments = state.getShipments.filter(
      sh => sh.status !== 'Отгружено'
    );
  } else {
    state.selectedShipments = [];
  }

  emit('select', state.selectedShipments);
};

onMounted(async () => {
  if (!props.shipments) {
    shipmentsStore.clearShipments();
    await updateData();
  }
});

defineExpose({
  clearAllFilters,
  updateClearPagination
});
</script>

<style scoped>
div.shipments-content {
  padding: 15px;
  background-color: var(--white);
  border-radius: 10px;
}

div.table-yui-kit__border {
  --height: calc(100vh - 300px);
  overflow: scroll;
  height: var(--height);
  max-height: var(--height);

  &.in-modal {
    height: inherit;
  }

  & table.table-yui-kit {
    width: max-content;
    min-width: 100%;
    border: none;

    & thead.table-yui-kit__thead {
      z-index: 1;

      & *:hover {
        --background: inherit;
      }

      & tr.table-yui-kit__tr {
        & th.table-yui-kit__th {
          padding: 5px;

          & .search {
            width: 566px;

            & > div {
              height: 40px;
            }
          }
        }
      }
    }

    & tbody.table-yui-kit__tbody.table-file-body {
      & tr.table-yui-kit__tr {
        &:nth-of-type(2n) {
          --background: var(--blue15);
          &:hover,
          &.active {
            --background: var(--blue11);
          }
        }

        &:last-child {
          td {
            border-bottom: 0.5px solid #e0e0e0;
          }
        }

        & td.table-yui-kit__td {
          word-break: break-word;
          overflow: visible;
          &.left {
            text-align: left;

            & > div {
              margin: 0;
            }

            &.link {
              margin: 0;
              cursor: pointer;
              color: var(--blue1);
              text-decoration: underline;
              position: relative;
            }
          }

          & .td-flex {
            margin-left: 22px;
            display: flex;
            gap: 10px;

            & > div {
              margin: 0;
            }
          }

          & .icon-yui-kit {
            color: var(--color, var(--red5));
          }
        }
      }
    }
  }
}

table.table-yui-kit th.table-yui-kit__th {
  padding: 12px 4px;
  font-size: 14px;
}

:deep(.badge .badges-text) {
  padding: 2px 4px 4px 5px;
}

:deep(.date-picker-yui-kit__wrapper .small) {
  padding: 0;
  min-height: 24px;
}

:deep(.date-picker-yui-kit__header-btn) {
  height: 32px;
}

:deep(.td-row-all) {
  background: transparent;
}

.popover-yui-kit {
  & :deep(.icon-yui-kit) {
    color: var(--grey4);
  }
}

.table-yui-kit__td input[type='checkbox'] {
  cursor: pointer;
  width: 16px;
  height: 16px;
}

.table-yui-kit__th input[type='checkbox'] {
  cursor: pointer;
  width: 16px;
  height: 16px;
}
</style>

<style>
div.date-picker-yui-kit {
  & div.vc-header {
    margin-top: 10px !important;
  }
  & .vc-popover-content {
    margin-top: var(--popover-vertical-content-offset) !important;
  }
}
span.vc-popover-caret {
  display: none;
}

.table-yui-kit__wrapper {
  display: flex;
  align-items: center;
}
</style>
