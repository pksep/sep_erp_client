<template>
  <div>
    <h3>Задачи на отгрузку</h3>
    <ShipmentsTableBlock
      :is_print="state.is_print"
      @unmount_select_shipment="unmount_table_shipments"
    />
    <div class="container__out-btn-control">
      <div class="btn-control out-btn-control wh_70p">
        <div class="btn-sub-group" v-if="state.hasAcess">
          <button
            class="btn-small btn-del"
            @click="() => (state.promtKeys = random(1, 999))"
          >
            В Архив</button
          ><button class="btn-small" @click="edit">Изменить</button>
          <button
            class="btn-small btn-add"
            @click="router.push(`/addorder/false/false/${0}`)"
          >
            Создать заказ
          </button>
        </div>
        <button class="btn-small" @click="printPage">Печать</button>
      </div>
    </div>
    <PromptMiniModal
      v-if="state.promtKeys"
      :text="'Перенести в архив?'"
      :key="state.promtKeys"
      @unmount="unmount_promt"
    />
    <!-- <div class="block header_block">
      <DatePicterRange
        @unmount="unmount_datepicter_range"
        v-if="state.key_data_pickter"
        :set_ranges="state.range"
      />

      <strong style="margin-left: 10px">Фильтр по статусу: </strong>
      <SortStatus :key="state.status_sort_key" @unmount="unmount_sort_status" />
      <SortBuyer :key="state.sort_buyer_key" @unmount="unmount_sort_buyer" />
    </div>
    <div>
      <Pagination
        :len="state.count_pagination"
        style="margin-top: 10px"
        @unmount="unmount_pagination"
      />
      <div style="width: fit-content">
        <TableShipments
          :is_print="state.is_print"
          :shipmentsArr="state.getShipments"
          v-if="!state.loader"
          :key="state.new_request_for_table"
          :pagination_offset="state.val_change_offset"
          @unmount="unmount_table_shipments"
          @unmount_search="unmount_table_search"
        />
      </div>
    </div>

    <div class="container__out-btn-control">
      <div class="btn-control out-btn-control wh_80p">
        <button class="btn-small" @click="printPage">Печать</button>
        <button class="btn-small" @click="clearFiltersF">
          Сбросить все фильтры
        </button>
      </div>
    </div> -->

    <Loader v-if="state.loader" />
  </div>
</template>
<script setup>
import { random } from 'lodash';
import { computed, reactive } from 'vue';
import ShipmentsTableBlock from '@/components/IssueShipment/ShipmentsTableBlock';
import { useAuthStore } from '@/stores/auth.ts';
import { useShipmentStore } from '@/stores/shipments';
import PromptMiniModal from '@/UI/PromptMiniModal';
import { useRouter } from 'vue-router';
import { showMessage } from '@/js';

const router = useRouter();
const shipmentsStore = useShipmentStore();
const authStore = useAuthStore();
const state = reactive({
  selectShipments: null,
  tr: null,
  sort_buyer_key: 0,
  is_print: false,
  status_sort_key: 0,

  random: random,
  promtKeys: null,
  count_pagination: 0,
  new_request_for_table: 0,
  key_data_pickter: 0,
  range: null,
  val_sort_status: 'Просрочено,Заказано',
  val_change_offset: 0,
  val_sort_buyer_id: 0,
  val_search_str: null,

  loader: false,

  getShipments: computed(() => shipmentsStore.getShipments),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('issueShipments', 'changeEverything')
  )
});

const unmount_table_shipments = select_shipemnts => {
  if (!select_shipemnts) return false;
  state.selectShipments = select_shipemnts;
};

const archive = async () => {
  if (!state.selectShipments) return showMessage('', 'Выберите задачу', 'w');
  state.loader = true;
  await shipmentsStore.fetchDeleteShipments(state.selectShipments.id);
  state.loader = false;
};

const unmount_promt = async result => {
  state.promtKeys = null;
  state.loader = true;
  if (result) await archive();
  state.loader = false;
};

// const unmount_pagination = async el => {
//   state.loader = true;

//   state.val_change_offset = el;
//   await updateData();

//   state.status_sort_key = random(1, 999);
//   state.new_request_for_table = random(1, 999);
//   state.key_data_pickter = random(1, 999);

//   state.loader = false;
// };

// const unmount_sort_status = async val => {
//   state.val_sort_status = val;
//   await updateData();
// };
const edit = () => {
  if (!state.selectShipments) return showMessage('', 'Выберите задачу', 'w');
  router.push({
    path: `/addorder/true/false/${state.selectShipments.id}`
  });
};
// const unmount_sort_buyer = async num => {
//   state.val_sort_buyer_id = num;
//   await updateData();
// };

// const unmount_datepicter_range = async range => {
//   state.key_data_pickter = random(1, 999);
//   state.range = range;

//   await updateData();
// };

// const unmount_table_search = async str => {
//   state.val_search_str = str ? str : null;
//   await updateData();
// };

// const clearFiltersF = async () => {
//   state.loader = true;
//   state.sort_buyer_key = random(1, 999);

//   shipmentsStore.clearFilters();
//   await shipmentsStore.fetchAllShipmentsPagination(0);
//   state.new_request_for_table = random(1, 999);
//   state.status_sort_key = random(1, 999);

//   state.loader = false;
// };

const printPage = () => {
  state.is_print = true;
  setTimeout(() => (state.is_print = false));
};

// // const archive = async () => {
// //   if (!state.selectShipments) return showMessage('', 'Выберите задачу', 'w');
// //   state.loader = true;
// //   await shipmentsStore.fetchDeleteShipments(state.selectShipments.id);
// //   state.loader = false;
// // };

// // const edit = () => {
// //   if (!state.selectShipments) return showMessage('', 'Выберите задачу', 'w');
// //   router.push({
// //     path: `/addorder/true/false/${state.selectShipments.id}`
// //   });
// // };

// const updateData = async () => {
//   state.loader = true;

//   state.count_pagination = await shipmentsStore.fetchShipmentsStatusCount({
//     status: state.val_sort_status,
//     date_range: state.range,
//     buyer_id: state.val_sort_buyer_id,
//     search_str: state.val_search_str
//   });

//   await shipmentsStore.fetchAllShipmentsPagination({
//     offset: state.val_change_offset,
//     status: state.val_sort_status,
//     date_range: state.range,
//     buyer_id: state.val_sort_buyer_id,
//     search_str: state.val_search_str
//   });

//   state.loader = false;
// };

// onMounted(async () => {
//   state.loader = true;

//   await updateData();

//   state.status_sort_key = random(1, 999);
//   state.new_request_for_table = random(1, 999);
//   state.key_data_pickter = random(1, 999);

//   state.loader = false;
// });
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
</style>
