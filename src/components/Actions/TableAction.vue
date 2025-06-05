<template>
  <div class="scroll-table" ref="scrollRef" :data-testid="props.dataTestid">
    <table data-testid="TableAction-table">
      <thead class="fixed_table_10" data-testid="TableAction-thead">
        <tr data-testid="TableAction-Thead-TableRow">
          <th data-testid="TableAction-Thead-dateTime">Дата и Время</th>
          <th data-testid="TableAction-Thead-Initiator">Инициатор</th>
          <th data-testid="TableAction-Thead-ObjectType">Тип объекта</th>
          <th data-testid="TableAction-Thead-Action">Действие</th>
          <th data-testid="TableAction-Thead-Details">Подробно</th>
        </tr>
      </thead>
      <tbody data-testid="TableAction-Tbody">
        <tr
          data-testid="TableAction-Tbody-SearchRow"
          v-if="props.type === ActionEntityTypes.mark"
        >
          <td colspan="3" data-testid="TableAction-Tbody-TableCellSearch">
            <Search
              :placeholder="'Поиск по наименованию и обозначению'"
              @unmount="keySearch"
              data-testid="TableAction-TableCellSearch-SearchInput"
            />
          </td>
          <td
            colspan="2"
            data-testid="TableAction-Tbody-TableCellSelectOperation"
          >
            <select
              v-model="state.selectedOperation"
              data-testid="TableAction-TableCellSelect"
            >
              <option
                v-for="operation of state.getTypeOperations"
                :value="operation"
                :key="operation.id"
                :data-testid="`TableAction-TableCellSelectOperation-SelectOption${operation.id}`"
              >
                {{ operation.name }}
              </option>
            </select>
          </td>
        </tr>
        <tr
          class="td-row"
          v-for="(item, index) of state.getActions"
          :key="item.id"
          data-testid="TableAction-Tbody-TableRowAction"
        >
          <td
            class="center"
            :data-testid="`TableAction-TableRowAction-TableCellDateTime${item.id}`"
          >
            {{ new Date(item.createdAt).toLocaleString('ru-RU') }}
          </td>
          <td
            class="center"
            :data-testid="`TableAction-TableRowAction-TableCellInitiator${item.id}`"
          >
            {{ item?.user?.login }}
          </td>
          <td
            class="center"
            :data-testid="`TableAction-TableRowAction-TableCellObjectType${item.id}`"
          >
            {{ $tt(`entityNames.${typeObjectsHandle(item)}`) }}
          </td>
          <td
            class="center action-description"
            v-html="formatForTables(item.action)"
            :data-testid="`TableAction-TableRowAction-TableCellActionDescription${item.id}`"
          ></td>
          <td
            class="center tooltip"
            @mouseenter="getTooltipInfo(item, index)"
            @mouseleave="clearEntity"
            :data-testid="`TableAction-TableRowAction-TableCellTooltip${item.id}`"
          >
            <img
              src="@/assets/img/link.jpg"
              @click="
                () => {
                  checkModalType(item);
                }
              "
              class="link_img"
              atl="Показать"
              :data-testid="`TableAction-TableRowAction-TableCellTooltipImage${item.id}`"
            />
            <MarkTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionEntityTypes.mark &&
                index === state.entityTooltipIndex
              "
              :data-testid="`TableAction-TableRowAction-TableCellMarkTooltip${item.id}`"
            />

            <ProductTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionEntityTypes.product &&
                index === state.entityTooltipIndex
              "
              :data-testid="`TableAction-TableRowAction-TableCellProductTooltip${item.id}`"
            />

            <CbedTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionEntityTypes.cbed &&
                index === state.entityTooltipIndex
              "
              :data-testid="`TableAction-TableRowAction-TableCellCbedTooltip${item.id}`"
            />

            <ShComplitTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionEntityTypes.shcomplit &&
                index === state.entityTooltipIndex
              "
              :data-testid="`TableAction-TableRowAction-TableCellShComplitTooltip${item.id}`"
            />

            <DetalTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionEntityTypes.detal &&
                index === state.entityTooltipIndex
              "
              :data-testid="`TableAction-TableRowAction-TableCellDetalTooltip${item.id}`"
            />

            <MaterialTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionEntityTypes.material &&
                index === state.entityTooltipIndex
              "
              :data-testid="`TableAction-TableRowAction-TableCellMaterialTooltip${item.id}`"
            />

            <InstrumentTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionEntityTypes.instrument &&
                index === state.entityTooltipIndex
              "
              :data-testid="`TableAction-TableRowAction-TableCellInstrumentTooltip${item.id}`"
            />

            <InventaryTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionEntityTypes.inventary &&
                index === state.entityTooltipIndex
              "
              :data-testid="`TableAction-TableRowAction-TableCellInventaryTooltip${item.id}`"
            />

            <EquipmentTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionEntityTypes.equipment &&
                index === state.entityTooltipIndex
              "
              :data-testid="`TableAction-TableRowAction-TableCellEquipmentTooltip${item.id}`"
            />

            <DocumentTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionEntityTypes.document &&
                index === state.entityTooltipIndex
              "
              :data-testid="`TableAction-TableRowAction-TableCellDocumentTooltip${item.id}`"
            />

            <TechProcessTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionEntityTypes.tech_process &&
                index === state.entityTooltipIndex
              "
              :data-testid="`TableAction-TableRowAction-TableCellTechProcessTooltip${item.id}`"
            />

            <OperationsTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionEntityTypes.operation &&
                index === state.entityTooltipIndex
              "
              :data-testid="`TableAction-TableRowAction-TableCellOperationTooltip${item.id}`"
            />

            <ShipmentsTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionEntityTypes.shipment &&
                index === state.entityTooltipIndex
              "
              :data-testid="`TableAction-TableRowAction-TableCellShipmentsTooltip${item.id}`"
            />

            <RackTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionEntityTypes.rack &&
                index === state.entityTooltipIndex
              "
              :data-testid="`TableAction-TableRowAction-TableCellRackTooltip${item.id}`"
            />

            <MetaloworkingTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionEntityTypes.metaloworking &&
                index === state.entityTooltipIndex
              "
              :data-testid="`TableAction-TableRowAction-TableCellMetalloworkingTooltip${item.id}`"
            />

            <AssembleTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionEntityTypes.ass &&
                index === state.entityTooltipIndex
              "
              :data-testid="`TableAction-TableRowAction-TableCellAssembleTooltip${item.id}`"
            />

            <ProviderTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionEntityTypes.provider &&
                index === state.entityTooltipIndex
              "
              :data-testid="`TableAction-TableRowAction-TableCellProviderTooltip${item.id}`"
            />

            <BuyerTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionEntityTypes.buyer &&
                index === state.entityTooltipIndex
              "
              :data-testid="`TableAction-TableRowAction-TableCellBuyerTooltip${item.id}`"
            />

            <StockOrderItemTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionEntityTypes.stock_order_item &&
                index === state.entityTooltipIndex
              "
              :data-testid="`TableAction-TableRowAction-TableCellStockOrderItemTooltip${item.id}`"
            />

            <StockOrderTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionEntityTypes.stock_order &&
                index === state.entityTooltipIndex
              "
              :data-testid="`TableAction-TableRowAction-TableCellStockOrderTooltip${item.id}`"
            />

            <AssembleKitTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionEntityTypes.assembly_kit &&
                index === state.entityTooltipIndex
              "
              :data-testid="`TableAction-TableRowAction-TableCellAssembleKitTooltip${item.id}`"
            />

            <WaylbillTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionEntityTypes.waybill &&
                index === state.entityTooltipIndex
              "
              :data-testid="`TableAction-TableRowAction-TableCellWaybillTooltip${item.id}`"
            />

            <RoleTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionEntityTypes.role &&
                index === state.entityTooltipIndex
              "
              :data-testid="`TableAction-TableRowAction-TableCellRoleTooltip${item.id}`"
            />

            <UserTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionEntityTypes.user &&
                index === state.entityTooltipIndex
              "
              :data-testid="`TableAction-TableRowAction-TableCellUserTooltip${item.id}`"
            />

            <IssueTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionEntityTypes.issue &&
                index === state.entityTooltipIndex
              "
              :data-testid="`TableAction-TableRowAction-TableCellIssueTooltip${item.id}`"
            />

            <MovementObjectTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionEntityTypes.movement_object &&
                index === state.entityTooltipIndex
              "
              :data-testid="`TableAction-TableRowAction-TableCellMovementToObjectTooltip${item.id}`"
            />

            <DeliveryTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionEntityTypes.deliveries &&
                index === state.entityTooltipIndex
              "
              :data-testid="`TableAction-TableRowAction-TableCellDeliveryTooltip${item.id}`"
            />
          </td>
        </tr>
      </tbody>
    </table>

    <ModalCbed
      :key="state.modalCbedKey"
      v-if="state.modalCbedKey"
      :id="state.entityId"
      :data-testid="`TableAction-Modal-Cbed${state.entityId}`"
    />
    <ModalDetal
      :key="state.modalDetalKey"
      v-if="state.modalDetalKey"
      :id="state.entityId"
      :data-testid="`TableAction-Modal-Detal${state.entityId}`"
    />

    <ModalProduct
      :key="state.modalProductKey"
      v-if="state.modalProductKey"
      :id="state.entityId"
      :data-testid="`TableAction-Modal-Product${state.entityId}`"
    />

    <ModalOpenFile
      :parametrs="{ id: state.entityId }"
      v-if="state.modalDocumentKey"
      :key="state.modalDocumentKey"
      :data-testid="`TableAction-Modal-Document${state.entityId}`"
    />

    <ModalTechProcess
      v-if="state.modalTechProcessKey"
      :key="state.modalTechProcessKey"
      :techProcessID="state.entityId"
      :data-testid="`TableAction-Modal-TechProcess${state.entityId}`"
    />

    <ModalShipments
      :open="state.modalShipmentKey"
      :id-shipments="state.entityId"
      :data-testid="`TableAction-Modal-Shipments${state.entityId}`"
      @unmount-close="unmountCloseShipmentModal"
    />

    <ModalUpComing
      :open="state.isShowModalWaybill"
      :waybill_id="state.entityId"
      :data-testid="`TableAction-Modal-Upcoming${state.entityId}`"
      @unmount-close="unmountCloseModalUpComing"
    />

    <ModalShComlitUpdate
      v-if="state.modalShComplitKey"
      :key="state.modalShComplitKey"
      :complit="{ id: state.entityId }"
      :data-testid="`TableAction-Modal-ShComplitUpdate${state.entityId}`"
    />

    <ModalAddOperation
      v-if="state.modalOperationKey"
      :key="state.modalOperationKey"
      :operation="{ id: state.entityId }"
      :data-testid="`TableAction-Modal-AddOperation${state.entityId}`"
    />

    <ModalMark
      v-if="state.modalMarkKey"
      :key="state.modalMarkKey"
      :update="true"
      :is-hide-complet="true"
      :mark-id="state.entityId"
      :data-testid="`TableAction-Modal-Mark${state.entityId}`"
    />
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  nextTick,
  onMounted,
  onUnmounted,
  reactive,
  ref,
  watch
} from 'vue';
import ModalMark from '@/components/Sclad/ModalMark';
import ModalAddOperation from '@/components/BaseDetal/ModalAddOperation';
import ModalTechProcess from '@/components/BaseDetal/ModalTechProcess';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalShComlitUpdate from '@/components/Sclad/IssueToPull/ModalShComlitUpdate';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import { formatForTable } from '@/components/Actions/js/methods';
import { useActionsStore } from '@/stores/actions';
import { ITableActionProps } from '@/components/Actions/interfaces/interfaces';
import { random } from 'lodash';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import ModalUpComing from '@/components/Sclad/ComingToSclad/ModalUpComing.vue';
import ModalShipments from '@/components/IssueShipment/ModalShipments.vue';
import { showMessage } from '@/utils';
import { handleScroll } from '@/utils/pagination';
import { openInNewTab, ActionEntityTypes } from '@sep-erp-server/zod-shared';
import { useOperationStore } from '@/stores/operation';
import MarkTooltip from '@/components/Actions/Tooltips/MarkTooltip';
import ProductTooltip from '@/components/Actions/Tooltips/ProductTooltip';
import CbedTooltip from '@/components/Actions/Tooltips/CbedTooltip';
import ShComplitTooltip from '@/components/Actions/Tooltips/ShComplitTooltip';
import DetalTooltip from '@/components/Actions/Tooltips/DetalTooltip';
import MaterialTooltip from '@/components/Actions/Tooltips/MaterialTooltip';
import InstrumentTooltip from '@/components/Actions/Tooltips/InstrumentTooltip';
import InventaryTooltip from '@/components/Actions/Tooltips/InventaryTooltip';
import EquipmentTooltip from '@/components/Actions/Tooltips/EquipmentTooltip';
import DocumentTooltip from '@/components/Actions/Tooltips/DocumentTooltip';
import TechProcessTooltip from '@/components/Actions/Tooltips/TechProcessTooltip';
import OperationsTooltip from '@/components/Actions/Tooltips/OperationsTooltip';
import ShipmentsTooltip from '@/components/Actions/Tooltips/ShipmentsTooltip';
import WaylbillTooltip from '@/components/Actions/Tooltips/WaylbillTooltip';
import RackTooltip from '@/components/Actions/Tooltips/RackTooltip';
import ProviderTooltip from '@/components/Actions/Tooltips/ProviderTooltip';
import BuyerTooltip from '@/components/Actions/Tooltips/BuyerTooltip';
import MetaloworkingTooltip from '@/components/Actions/Tooltips/MetaloworkingTooltip';
import AssembleTooltip from '@/components/Actions/Tooltips/AssembleTooltip';
import AssembleKitTooltip from '@/components/Actions/Tooltips/AssembleKitTooltip';
import RoleTooltip from '@/components/Actions/Tooltips/RoleTooltip';
import UserTooltip from '@/components/Actions/Tooltips/UserTooltip';
import IssueTooltip from '@/components/Actions/Tooltips/IssueTooltip';
import MovementObjectTooltip from '@/components/Actions/Tooltips/MovementObjectTooltip';
import DeliveryTooltip from '@/components/Actions/Tooltips/DeliveryTooltip';
import StockOrderItemTooltip from '@/components/Actions/Tooltips/StockOrderItemTooltip';
import StockOrderTooltip from '@/components/Actions/Tooltips/StockOrderTooltip';

const actionsStore = useActionsStore();
const operationStore = useOperationStore();
const props = withDefaults(defineProps<ITableActionProps>(), {
  dataTestid: 'TableAction'
});

const state = reactive({
  loader: false,
  entityIdTooltip: null,
  entityTooltipIndex: null,
  searchString: '',
  selectedOperation: { name: 'Все операции', id: null },
  responsible_id: null,
  id_object: null,
  offset: 0,
  markIzd: null,
  entityId: null,
  modalDetalKey: null,
  modalCbedKey: null,
  modalProductKey: null,
  modalDocumentKey: null,
  modalMarkKey: null,
  modalTechProcessKey: null,
  modalOperationKey: null,
  modalShipmentKey: null,
  isShowModalWaybill: false,
  modalShComplitKey: null,
  isScrolling: false,
  getActions: computed(() => actionsStore.getActions),
  getTypeOperations: [],
  getActionsCount: computed(() => actionsStore.getActionsCount)
});
const scrollRef = ref(null);

const unmountCloseModalUpComing = (): void => {
  state.isShowModalWaybill = false;
};

watch(
  () => state.selectedOperation,
  async () => {
    actionsStore.clearAllActions();
    state.offset = 0;
    await fetchActions();
  }
);

watch(
  () => props.type,
  async () => {
    actionsStore.clearAllActions();
    state.offset = 0;
    state.searchString = '';
    await fetchActions();
  }
);
watch(
  () => props.responsibleUserId,
  async () => {
    actionsStore.clearAllActions();
    state.offset = 0;
    state.searchString = '';
    await fetchActions();
  }
);

const clearMarksFilters = () => {
  state.searchString = '';
  state.selectedOperation = { name: 'Все операции', id: null };
};

const typeObjectsHandle = ({ type_object }) => {
  return Object.assign(props.typeObjects)[type_object];
};

const additionalNotAvailiable = () => {
  showMessage('', 'Дополнительная информация недоступна', 'w');
};

const clearEntity = () => {
  if (!state.entityIdTooltip) return false;
  state.entityIdTooltip = null;
  state.entityTooltipIndex = null;
};

const getTooltipInfo = (item, index: number) => {
  if (state.entityIdTooltip) return false;
  state.entityTooltipIndex = index;
  switch (item.type_object) {
    case ActionEntityTypes.product:
      state.entityIdTooltip = item.product_id;
      break;
    case ActionEntityTypes.rack:
      state.entityIdTooltip = item.rack_id;
      break;
    case ActionEntityTypes.provider:
      state.entityIdTooltip = item.provider_id;
      break;
    case ActionEntityTypes.buyer:
      state.entityIdTooltip = item.buyer_id;
      break;
    case ActionEntityTypes.cbed:
      state.entityIdTooltip = item.cbed_id;
      break;
    case ActionEntityTypes.metaloworking:
      state.entityIdTooltip = item.metaloworking_id;
      break;
    case ActionEntityTypes.mark:
      state.entityIdTooltip = item.mark_id;
      break;
    case ActionEntityTypes.shcomplit:
      state.entityIdTooltip = item.shcomplit_id;
      break;
    case ActionEntityTypes.ass:
      state.entityIdTooltip = item.ass_id;
      break;
    case ActionEntityTypes.detal:
      state.entityIdTooltip = item.detal_id;
      break;
    case ActionEntityTypes.material:
      state.entityIdTooltip = item.material_id;
      break;
    case ActionEntityTypes.instrument:
      state.entityIdTooltip = item.instrument_id;
      break;
    case ActionEntityTypes.inventary:
      state.entityIdTooltip = item.inventary_id;
      break;
    case ActionEntityTypes.stock_order:
      state.entityIdTooltip = item.stock_order_id;
      break;
    case ActionEntityTypes.role:
      state.entityIdTooltip = item.role_id;
      break;
    case ActionEntityTypes.equipment:
      state.entityIdTooltip = item.equipment_id;
      break;
    case ActionEntityTypes.assembly_kit:
      state.entityIdTooltip = item.assembly_kit_id;
      break;
    case ActionEntityTypes.stock_order_item:
      state.entityIdTooltip = item.stock_order_item_id;
      break;
    case ActionEntityTypes.document:
      state.entityIdTooltip = item.document_id;
      break;
    case ActionEntityTypes.tech_process:
      state.entityIdTooltip = item.tech_process_id;
      break;
    case ActionEntityTypes.operation:
      state.entityIdTooltip = item.operation_id;
      break;
    case ActionEntityTypes.shipment:
      state.entityIdTooltip = item.shipment_id;
      break;
    case ActionEntityTypes.waybill:
      state.entityIdTooltip = item.waybill_id;
      break;
    case ActionEntityTypes.user:
      state.entityIdTooltip = item.user_id;
      break;
    case ActionEntityTypes.deliveries:
      state.entityIdTooltip = item.deliveries_id;
      break;
    case ActionEntityTypes.issue:
      state.entityIdTooltip = item.issue_id;
      break;
    case ActionEntityTypes.movement_object:
      state.entityIdTooltip = item.movement_object_id;
      break;
    default:
      additionalNotAvailiable();
      break;
  }
};

const checkModalType = item => {
  switch (item.type_object) {
    case ActionEntityTypes.detal:
      state.modalDetalKey = random(1, 999);
      state.entityId = item.detal_id;
      break;
    case ActionEntityTypes.cbed:
      state.modalCbedKey = random(1, 999);
      state.entityId = item.cbed_id;
      break;
    case ActionEntityTypes.product:
      state.modalProductKey = random(1, 999);
      state.entityId = item.product_id;
      break;
    case ActionEntityTypes.material:
      openInNewTab(`/material/edit/false/${item.material_id}`);
      break;
    case ActionEntityTypes.instrument:
      openInNewTab(`/instrument/edit/false/${item.instrument_id}`);
      break;
    case ActionEntityTypes.inventary:
      openInNewTab(`/inventary/edit/false/${item.inventary_id}`);
      break;
    case ActionEntityTypes.equipment:
      openInNewTab(`/equipment/edit/false/${item.equipment_id}`);
      break;
    case ActionEntityTypes.document:
      state.modalDocumentKey = random(1, 999);
      state.entityId = item.document_id;
      break;
    case ActionEntityTypes.tech_process:
      state.modalTechProcessKey = random(1, 999);
      state.entityId = item.tech_process_id;
      break;
    case ActionEntityTypes.operation:
      state.modalOperationKey = random(1, 999);
      state.entityId = item.operation_id;
      break;
    case ActionEntityTypes.shipment:
      state.modalShipmentKey = random(1, 999);
      state.entityId = item.shipment_id;
      break;
    case ActionEntityTypes.waybill:
      state.isShowModalWaybill = true;
      state.entityId = item.waybill_id;
      break;
    case ActionEntityTypes.shcomplit:
      state.modalShComplitKey = random(1, 999);
      state.entityId = item.shcomplit_id;
      break;
    case ActionEntityTypes.mark:
      state.modalMarkKey = random(1, 999);

      state.entityId = item.mark_id;
      break;
    case ActionEntityTypes.rack:
      openInNewTab(`/racks/edit/${item.rack_id}`);
      break;
    default:
      additionalNotAvailiable();
      break;
  }
};

const keySearch = async (str: string) => {
  state.searchString = str;
  state.offset = 0;
  actionsStore.clearAllActions();
  await fetchActions();
};

const formatForTables = actions => {
  return formatForTable(actions);
};

const fetchActions = async () => {
  try {
    state.loader = true;
    const data: any = {
      type_object: props.type,
      responsible_id: props.responsibleUserId,
      id_object: state.id_object,
      offset: state.offset,
      searchString: state.searchString
    };

    if (state.selectedOperation?.id) {
      data.operationId = state.selectedOperation.id;
    }

    await actionsStore.fetchActionsByObject(data);
    state.loader = false;
  } catch (err) {
    console.error(err);
  }
};

const paginationFetch = async () => {
  state.loader = true;
  state.offset += 1;
  await fetchActions();
  state.loader = false;
};

const callPagination = event => {
  if (scrollRef.value) {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      filesCount: state.getActionsCount,
      allFilesLength: state.getActions.length,
      state: state,
      scrollElement: '.scroll-table'
    });
  }
};

const unmountCloseShipmentModal = (): void => {
  state.modalShipmentKey = false;
};

onMounted(async () => {
  actionsStore.clearAllActions();
  fetchActions();
  scrollRef.value = document.querySelector('.scroll-table');
  const res = await operationStore.getAllTypeOperations();
  state.getTypeOperations = [{ name: 'Все операции', id: null }, ...res];

  nextTick(() => {
    if (scrollRef.value) {
      scrollRef.value.addEventListener('scroll', callPagination);
    }
  });
});

onUnmounted(() => {
  nextTick(() => {
    if (scrollRef.value) {
      scrollRef.value.removeEventListener('scroll', callPagination);
    }
  });
});

defineExpose({
  clearMarksFilters
});
</script>

<style scoped>
.scroll-table {
  width: 80%;
  height: 80vh;
  overflow-y: scroll;
  overflow-x: hidden;
}
.scroll-table > table {
  width: 100%;
  margin-top: 0px;
}
.scroll-table > table * {
  font-size: 16px;
}
.scroll-table .action-description > p {
  margin: 0px !important;
  padding: 0px;
  text-align: start;
}

.fixed_table_10 {
  position: sticky;
  top: 0px;
  background: #b6b6b6;
}

.tooltip {
  position: relative;
}

.tooltip .tooltiptext {
  visibility: hidden;
  background-color: #464646;
  color: #fff;
  text-align: center;
  border-radius: 3px;
  padding: 5px 5px;
  position: absolute;
  z-index: 999;
  left: -100%;
  transform: translateX(-80%);
  border-left: 3px solid rgba(61, 150, 34, 0.788);
}

.tooltip:hover .tooltiptext {
  visibility: visible;
}
</style>
