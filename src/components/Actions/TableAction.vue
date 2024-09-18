<template>
  <div class="scroll-table" ref="scrollRef">
    <table>
      <thead class="fixed_table_10">
        <th>Дата и Время</th>
        <th>Инициатор</th>
        <th>Тип объекта</th>
        <th>Действие</th>
        <th>Подробно</th>
      </thead>
      <tbody>
        <tr
          class="td-row"
          v-for="item of state.getActions"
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
          <td class="center">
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

    <ModalOperationPath
      :assembleId="state.entityId"
      v-if="state.modalAssKey"
      :key="state.modalAssKey"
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
import { handleScroll } from '@/utils/pagination';
import { ITableActionProps } from '@/components/Actions/interfaces/interfaces';
import { random } from 'lodash';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import { openInNewTab } from '@/utils/methods';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath';
import { ActionObjectTypes } from '@/utils/enums/actions';
import ModalShipments from '@/components/IssueShipment/ModalShipments.vue';
import ModalUpComing from '../Sclad/ComingToSclad/ModalUpComing.vue';

const actionsStore = useActionsStore();
const props = withDefaults(defineProps<ITableActionProps>(), {});

const state = reactive({
  loader: false,
  responsible_id: null,
  id_object: null,
  offset: 0,
  entityId: null,
  modalDetalKey: null,
  modalCbedKey: null,
  modalProductKey: null,
  modalDocumentKey: null,
  modalAssKey: null,
  modalMarkKey: null,
  modalTechProcessKey: null,
  modalOperationKey: null,
  modalShipmentKey: null,
  modalWaybillKey: null,
  modalShComplitKey: null,
  isScrolling: false,
  getActions: computed(() => actionsStore.getActions),
  getActionsCount: computed(() => actionsStore.getActionsCount)
});
const scrollRef = ref(null);

watch(
  () => props.type,
  async () => {
    actionsStore.clearAllActions();
    state.offset = 0;
    await fetchActions();
  }
);
watch(
  () => props.responsibleUserId,
  async () => {
    actionsStore.clearAllActions();
    state.offset = 0;
    await fetchActions();
  }
);

const typeObjectsHandle = ({ type_object }) => {
  return Object.assign(props.typeObjects)[type_object];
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
    case ActionObjectTypes.ass:
      state.modalAssKey = random(1, 999);
      state.entityId = item.ass_id;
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
  }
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
    await actionsStore.fetchActionsByObject({
      type_object: props.type,
      responsible_id: props.responsibleUserId,
      id_object: state.id_object,
      offset: state.offset
    });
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

const changeScroll = parametr => {
  state.isScrolling = parametr;
};

const callPagination = event => {
  if (scrollRef.value) {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      filesCount: state.getActionsCount,
      allFilesLength: state.getActions.length,
      changeIsScrol: changeScroll,
      isScrolling: state.isScrolling,
      scrollElement: '.scroll-table',
      el: document
    });
  }
};

onMounted(async () => {
  actionsStore.clearAllActions();
  fetchActions();
  scrollRef.value = document.querySelector('.scroll-table');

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
</style>
