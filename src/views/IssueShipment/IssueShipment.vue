<template>
  <div>
    <h3 data-testid="IssueShipment-Title-ShippingTasks">Задачи на отгрузку</h3>
    <ShipmentsTableBlock
      data-testid="IssueShipment-ShipmentsTableBlock-Main"
      :is-show-plus="false"
      :is-sclad="false"
      :is_print="state.is_print"
      :isShowKitRemnants="true"
      @unmount_select_shipment="unmount_table_shipments"
    />

    <div class="action-btns" v-if="state.hasAccess">
      <YButton
        size="small"
        type="primary"
        class="action-btns__btn"
        @click="router.push(`/addorder/false/false/${0}`)"
      >
        <template v-slot:left-icon>
          <YIcon :width="16" :height="16" name="plus16" />
        </template>
        Создать заказ
      </YButton>

      <YButton
        size="small"
        type="primary"
        @click="
          router.push({
            path: `/addorder/true/false/${state.selectShipments.id}`
          })
        "
        :disabled="!state.selectShipments"
      >
        <template v-slot:left-icon>
          <YIcon :width="16" :height="16" name="editing" />
        </template>
        Редактировать
      </YButton>

      <YButton size="small" type="primary" @click="printPage">
        <template v-slot:left-icon>
          <YIcon :width="16" :height="16" name="printer" />
        </template>
        Печать
      </YButton>

      <YButton
        size="small"
        type="primary"
        @click="state.banDialog = true"
        :disabled="!state.selectShipments"
      >
        <template v-slot:left-icon>
          <YIcon :width="16" :height="16" name="archive" />
        </template>
        Архив
      </YButton>
    </div>
    <ModalPromptMini
      :data-testid="`IssueShipment-ModalPromptMini-Archive${state.selectShipments.id}`"
      v-if="state.promtKeys"
      :text="'Перенести в архив?'"
      :key="state.promtKeys"
      @unmount="unmount_promt"
    />

    <BanDialog
      :dialog-open="state.banDialog"
      :name="state.selectShipments?.number_order"
      @ban="archive"
      @cancel="() => (state.banDialog = false)"
    />

    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import { computed, reactive } from 'vue';
import ShipmentsTableBlock from '@/components/IssueShipment/ShipmentsTableBlock.vue';
import { useAuthStore } from '@/stores/auth';
import { useShipmentStore } from '@/stores/shipments';
import ModalPromptMini from '@/UI/ModalPromptMini';
import { useRouter } from 'vue-router';
import { showMessage } from '@/utils';
import BanDialog from '@/UI/BanDialog';
import Loader from '@/UI/Loader.vue';

const router = useRouter();
const shipmentsStore = useShipmentStore();
const authStore = useAuthStore();
const state = reactive({
  selectShipments: null,
  is_print: false,
  promtKeys: null,
  loader: false,
  banDialog: false,
  hasAccess: computed(() =>
    authStore.hasRoleAccess('issueShipments', 'changeEverything')
  )
});

const unmount_table_shipments = select_shipemnts => {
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

const printPage = () => {
  state.is_print = true;
  setTimeout(() => (state.is_print = false));
};
</script>

<style scoped>
h3 {
  margin: 10px 0 0;
  font-weight: 400;
  font-size: 16px;
  line-height: 19.36px;
  color: #181818;
}

.osob * {
  margin: 0;
}

.action-btns {
  margin-top: 10px;
  display: flex;
  justify-content: end;
  gap: 10px;
  height: 40px;
}

:deep(.action-btns__btn svg) {
  display: flex;
}
</style>
