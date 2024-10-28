<template>
  <div class="scroll-table" ref="scrollRef">
    <table>
      <thead class="fixed_table_10">
        <tr>
          <th>Дата и Время</th>
          <th>Инициатор</th>
          <th>Тип объекта</th>
          <th>Действие</th>
          <th>Подробно</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="props.type === ActionObjectTypes.mark">
          <td colspan="3">
            <Search
              :placeholder="'Поиск по наименованию и обозначению'"
              @unmount="keySearch"
            />
          </td>
          <td colspan="2">
            <select v-model="state.selectedOperation">
              <option
                v-for="operation of state.getTypeOperations"
                :value="operation"
                :key="operation"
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
          @click="showAction(item)"
        >
          <td class="center">
            {{ new Date(item.createdAt).toLocaleString('ru-RU') }}
          </td>
          <td class="center">{{ item?.user?.login }}</td>
          <td class="center">{{ typeObjectsHandle(item) }}</td>
          <td
            class="center action-description"
            v-html="formatForTables(item.action)"
          ></td>
          <td
            class="center tooltip"
            @mouseenter="getTooltipInfo(item, index)"
            @mouseleave="clearEntity"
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
            />
            <MarkTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionObjectTypes.mark &&
                index === state.entityTooltipIndex
              "
            />

            <ProductTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionObjectTypes.product &&
                index === state.entityTooltipIndex
              "
            />

            <CbedTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionObjectTypes.cbed &&
                index === state.entityTooltipIndex
              "
            />

            <ShComplitTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionObjectTypes.shcomplit &&
                index === state.entityTooltipIndex
              "
            />

            <DetalTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionObjectTypes.detal &&
                index === state.entityTooltipIndex
              "
            />

            <MaterialTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionObjectTypes.material &&
                index === state.entityTooltipIndex
              "
            />

            <InstrumentTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionObjectTypes.instrument &&
                index === state.entityTooltipIndex
              "
            />

            <InventaryTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionObjectTypes.inventary &&
                index === state.entityTooltipIndex
              "
            />

            <EquipmentTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionObjectTypes.equipment &&
                index === state.entityTooltipIndex
              "
            />

            <DocumentTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionObjectTypes.document &&
                index === state.entityTooltipIndex
              "
            />

            <TechProcessTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionObjectTypes.tech_process &&
                index === state.entityTooltipIndex
              "
            />

            <OperationsTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionObjectTypes.operation &&
                index === state.entityTooltipIndex
              "
            />

            <ShipmentsTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionObjectTypes.shipment &&
                index === state.entityTooltipIndex
              "
            />

            <RackTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionObjectTypes.rack &&
                index === state.entityTooltipIndex
              "
            />

            <MetaloworkingTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionObjectTypes.metaloworking &&
                index === state.entityTooltipIndex
              "
            />

            <AssembleTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionObjectTypes.ass &&
                index === state.entityTooltipIndex
              "
            />

            <ProviderTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionObjectTypes.provider &&
                index === state.entityTooltipIndex
              "
            />

            <BuyerTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionObjectTypes.buyer &&
                index === state.entityTooltipIndex
              "
            />

            <WorkingItemTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionObjectTypes.working_item &&
                index === state.entityTooltipIndex
              "
            />

            <WorkingTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionObjectTypes.working &&
                index === state.entityTooltipIndex
              "
            />

            <AssembleKitTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionObjectTypes.assembly_kit &&
                index === state.entityTooltipIndex
              "
            />

            <WaylbillTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionObjectTypes.waybill &&
                index === state.entityTooltipIndex
              "
            />

            <RoleTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionObjectTypes.role &&
                index === state.entityTooltipIndex
              "
            />

            <UserTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionObjectTypes.user &&
                index === state.entityTooltipIndex
              "
            />

            <IssueTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionObjectTypes.issue &&
                index === state.entityTooltipIndex
              "
            />

            <MovementObjectTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionObjectTypes.movement_object &&
                index === state.entityTooltipIndex
              "
            />

            <DeliveryTooltip
              :key="state.entityIdTooltip"
              :entity-id="state.entityIdTooltip"
              v-if="
                item.type_object === ActionObjectTypes.deliveries &&
                index === state.entityTooltipIndex
              "
            />
          </td>
        </tr>
      </tbody>
    </table>

    <ModalCbed
      :key="state.modalCbedKey"
      v-if="state.modalCbedKey"
      :id="state.entityId"
    />
    <ModalDetal
      :key="state.modalDetalKey"
      v-if="state.modalDetalKey"
      :id="state.entityId"
    />

    <ModalProduct
      :key="state.modalProductKey"
      v-if="state.modalProductKey"
      :id="state.entityId"
    />

    <ModalOpenFile
      :parametrs="{ id: state.entityId }"
      v-if="state.modalDocumentKey"
      :key="state.modalDocumentKey"
    />

    <ModalTechProcess
      v-if="state.modalTechProcessKey"
      :key="state.modalTechProcessKey"
      :techProcessID="state.entityId"
    />

    <ModalShipments
      :key="state.modalShipmentKey"
      v-if="state.modalShipmentKey"
      :id_shipments="state.entityId"
    />

    <ModalUpComing
      :key="state.modalWaybillKey"
      v-if="state.modalWaybillKey"
      :waybill_id="state.entityId"
    />

    <ModalShComlitUpdate
      v-if="state.modalShComplitKey"
      :key="state.modalShComplitKey"
      :complit="{ id: state.entityId }"
    />

    <ModalAddOperation
      v-if="state.modalOperationKey"
      :key="state.modalOperationKey"
      :operation="{ id: state.entityId }"
    />

    <ModalMark
      v-if="state.modalMarkKey"
      :key="state.modalMarkKey"
      :update="true"
      :is-hide-complet="true"
      :markId="state.entityId"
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
import { ActionObjectTypes } from '@sep-erp-server/zod-shared';
import ModalShipments from '@/components/IssueShipment/ModalShipments';
import ModalUpComing from '../Sclad/ComingToSclad/ModalUpComing.vue';
import { showMessage } from '@/utils';
import { handleScroll } from '@/utils/pagination';
import { openInNewTab } from '@sep-erp-server/zod-shared';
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
import WorkingItemTooltip from '@/components/Actions/Tooltips/WorkingItemTooltip';
import WorkingTooltip from '@/components/Actions/Tooltips/WorkingTooltip';
import RoleTooltip from '@/components/Actions/Tooltips/RoleTooltip';
import UserTooltip from '@/components/Actions/Tooltips/UserTooltip';
import IssueTooltip from '@/components/Actions/Tooltips/IssueTooltip';
import MovementObjectTooltip from '@/components/Actions/Tooltips/MovementObjectTooltip';
import DeliveryTooltip from '@/components/Actions/Tooltips/DeliveryTooltip';

const actionsStore = useActionsStore();
const operationStore = useOperationStore();
const props = withDefaults(defineProps<ITableActionProps>(), {});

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
  modalWaybillKey: null,
  modalShComplitKey: null,
  isScrolling: false,
  getActions: computed(() => actionsStore.getActions),
  getTypeOperations: [],
  getActionsCount: computed(() => actionsStore.getActionsCount)
});
const scrollRef = ref(null);

watch(
  () => state.selectedOperation,
  async () => {
    actionsStore.clearAllActions();
    state.offset = 0;
    state.searchString = '';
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
    case ActionObjectTypes.product:
      state.entityIdTooltip = item.product_id;
      break;
    case ActionObjectTypes.rack:
      state.entityIdTooltip = item.rack_id;
      break;
    case ActionObjectTypes.provider:
      state.entityIdTooltip = item.provider_id;
      break;
    case ActionObjectTypes.buyer:
      state.entityIdTooltip = item.buyer_id;
      break;
    case ActionObjectTypes.cbed:
      state.entityIdTooltip = item.cbed_id;
      break;
    case ActionObjectTypes.metaloworking:
      state.entityIdTooltip = item.metaloworking_id;
      break;
    case ActionObjectTypes.mark:
      state.entityIdTooltip = item.mark_id;
      break;
    case ActionObjectTypes.shcomplit:
      state.entityIdTooltip = item.shcomplit_id;
      break;
    case ActionObjectTypes.ass:
      state.entityIdTooltip = item.ass_id;
      break;
    case ActionObjectTypes.detal:
      state.entityIdTooltip = item.detal_id;
      break;
    case ActionObjectTypes.material:
      state.entityIdTooltip = item.material_id;
      break;
    case ActionObjectTypes.instrument:
      state.entityIdTooltip = item.instrument_id;
      break;
    case ActionObjectTypes.inventary:
      state.entityIdTooltip = item.inventary_id;
      break;
    case ActionObjectTypes.working:
      state.entityIdTooltip = item.working_id;
      break;
    case ActionObjectTypes.role:
      state.entityIdTooltip = item.role_id;
      break;
    case ActionObjectTypes.equipment:
      state.entityIdTooltip = item.equipment_id;
      break;
    case ActionObjectTypes.assembly_kit:
      state.entityIdTooltip = item.assembly_kit_id;
      break;
    case ActionObjectTypes.working_item:
      state.entityIdTooltip = item.working_item_id;
      break;
    case ActionObjectTypes.document:
      state.entityIdTooltip = item.document_id;
      break;
    case ActionObjectTypes.tech_process:
      state.entityIdTooltip = item.tech_process_id;
      break;
    case ActionObjectTypes.operation:
      state.entityIdTooltip = item.operation_id;
      break;
    case ActionObjectTypes.shipment:
      state.entityIdTooltip = item.shipment_id;
      break;
    case ActionObjectTypes.waybill:
      state.entityIdTooltip = item.waybill_id;
      break;
    case ActionObjectTypes.user:
      state.entityIdTooltip = item.user_id;
      break;
    case ActionObjectTypes.deliveries:
      state.entityIdTooltip = item.deliveries_id;
      break;
    case ActionObjectTypes.issue:
      state.entityIdTooltip = item.issue_id;
      break;
    case ActionObjectTypes.movement_object:
      state.entityIdTooltip = item.movement_object_id;
      break;
    default:
      additionalNotAvailiable();
      break;
  }
};

const checkModalType = item => {
  switch (item.type_object) {
    case ActionObjectTypes.detal:
      state.modalDetalKey = random(1, 999);
      state.entityId = item.detal_id;
      break;
    case ActionObjectTypes.cbed:
      state.modalCbedKey = random(1, 999);
      state.entityId = item.cbed_id;
      break;
    case ActionObjectTypes.product:
      state.modalProductKey = random(1, 999);
      state.entityId = item.product_id;
      break;
    case ActionObjectTypes.material:
      openInNewTab(`/material/add/edit/${item.material_id}`);
      break;
    case ActionObjectTypes.instrument:
      openInNewTab(`/instrument/edit/false/${item.instrument_id}`);
      break;
    case ActionObjectTypes.inventary:
      openInNewTab(`/inventary/edit/${item.inventary_id}`);
      break;
    case ActionObjectTypes.equipment:
      openInNewTab(`/equipment/edit/false/${item.equipment_id}`);
      break;
    case ActionObjectTypes.document:
      state.modalDocumentKey = random(1, 999);
      state.entityId = item.document_id;
      break;
    case ActionObjectTypes.tech_process:
      state.modalTechProcessKey = random(1, 999);
      state.entityId = item.tech_process_id;
      break;
    case ActionObjectTypes.operation:
      state.modalOperationKey = random(1, 999);
      state.entityId = item.operation_id;
      break;
    case ActionObjectTypes.shipment:
      state.modalShipmentKey = random(1, 999);
      state.entityId = item.shipment_id;
      break;
    case ActionObjectTypes.waybill:
      state.modalWaybillKey = random(1, 999);
      state.entityId = item.waybill_id;
      break;
    case ActionObjectTypes.shcomplit:
      state.modalShComplitKey = random(1, 999);
      state.entityId = item.shcomplit_id;
      break;
    case ActionObjectTypes.mark:
      state.modalMarkKey = random(1, 999);

      state.entityId = item.mark_id;
      break;
    case ActionObjectTypes.rack:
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

const showAction = item => {
  console.log(item);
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
      scrollElement: '.scroll-table',
      el: document
    });
  }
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

.tooltip .tooltiptext {
  visibility: hidden;
  background-color: #464646;
  color: #fff;
  text-align: center;
  border-radius: 3px;
  padding: 5px 5px;
  margin: 10px 10px 10px -50%;
  border-left: 3px solid rgba(61, 150, 34, 0.788);
  position: absolute;
  z-index: 999;
}

.tooltiptext {
  position: absolute;
  z-index: 999;
  background-color: #464646;
  color: #fff;
  text-align: center;
  border-radius: 3px;
  padding: 5px 5px;
  margin: 10px;
  border-left: 3px solid rgba(61, 150, 34, 0.788);
}

.tooltip:hover .tooltiptext {
  visibility: visible;
}
</style>
