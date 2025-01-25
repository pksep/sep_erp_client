<template>
  <div>
    <h3 data-testid="IssueShipment-Title-Задачи на отгрузку">
      Задачи на отгрузку
    </h3>
    <ShipmentsTableBlock
      data-testid="IssueShipment-ShipmentsTableBlock-ShipmentsTableBlock"
      :is-show-plus="false"
      :is-sclad="false"
      :is_print="state.is_print"
      :isShowKitRemnants="true"
      @unmount_select_shipment="unmount_table_shipments"
    />
    <div class="container__out-btn-control">
      <div class="btn-control out-btn-control wh_70p">
        <div class="btn-sub-group" v-if="state.hasAcess">
          <button
            data-testid="IssueShipment-Button-В Архив"
            class="btn-small btn-del"
            @click="() => (state.promtKeys = random(1, 999))"
          >
            В Архив</button
          ><button
            data-testid="IssueShipment-Button-Изменить"
            class="btn-small"
            @click="edit"
          >
            Изменить
          </button>
          <button
            data-testid="IssueShipment-Button-Создать заказ"
            class="btn-small btn-add"
            @click="router.push(`/addorder/false/false/${0}`)"
          >
            Создать заказ
          </button>
        </div>
        <button
          data-testid="IssueShipment-Button-Печать"
          class="btn-small"
          @click="printPage"
        >
          Печать
        </button>
      </div>
    </div>
    <ModalPromptMini
      data-testid="IssueShipment-ModalPromptMini-Перенести в архив"
      v-if="state.promtKeys"
      :text="'Перенести в архив?'"
      :key="state.promtKeys"
      @unmount="unmount_promt"
    />

    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { computed, reactive } from 'vue';
import ShipmentsTableBlock from '@/components/IssueShipment/ShipmentsTableBlock';
import { useAuthStore } from '@/stores/auth';
import { useShipmentStore } from '@/stores/shipments';
import ModalPromptMini from '@/UI/ModalPromptMini';
import { useRouter } from 'vue-router';
import { showMessage } from '@/utils';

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

const edit = () => {
  if (!state.selectShipments) return showMessage('', 'Выберите задачу', 'w');
  router.push({
    path: `/addorder/true/false/${state.selectShipments.id}`
  });
};
const printPage = () => {
  state.is_print = true;
  setTimeout(() => (state.is_print = false));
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
</style>
