<template>
  <BasePage data-testid="IssueShipment" id="issue-shipment">
    <template #title> Задачи на отгрузку </template>
    <ShipmentsTableBlock
      data-testid="IssueShipment-ShipmentsTableBlock-Main"
      :is-show-plus="false"
      :is-sclad="false"
      is-show-kit-remnants
      @unmount-select-shipment="unmountSelectShipment"
    />

    <div
      class="action-btns"
      v-if="state.hasAcess"
      data-testid="IssueShipment-ActionsButtons"
    >
      <YButton
        size="small"
        type="primary"
        class="action-btns__btn"
        @click="
          router.push({
            name: 'issueshipment-add-order',
            params: { edit: 'false', parent: 'null', id: 'null' }
          })
        "
        data-testid="IssueShipment-ActionsButtons-AddOrder"
      >
        <template v-slot:left-icon>
          <YIcon :width="16" :height="16" name="plus" />
        </template>
        Создать заказ
      </YButton>

      <YButton
        size="small"
        type="primary"
        @click="
          router.push({
            name: 'issueshipment-edit-order',
            params: {
              edit: 'true',
              parent: 'false',
              id: state.selectShipments.id
            }
          })
        "
        :disabled="!state.selectShipments"
        data-testid="IssueShipment-ActionsButtons-EditOrder"
      >
        <template v-slot:left-icon>
          <YIcon :width="16" :height="16" name="editing" />
        </template>
        Редактировать
      </YButton>

      <YButton
        size="small"
        type="primary"
        @click="printPage"
        data-testid="IssueShipment-ActionsButtons-Print"
      >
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
        data-testid="IssueShipment-ActionsButtons-Archive"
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

    <ModalConfirm
      :open="state.banDialog"
      @unmount-confirm="archive"
      @unmount-close="state.banDialog = false"
    >
      <template #title>Архив</template>

      <template #default>
        Вы уверены, что хотите перенести в архив “{{
          state.selectShipments?.number_order
        }}”?
      </template>
    </ModalConfirm>

    <Loader
      v-if="state.loader"
      data-testid="IssueShipment-ActionsButtons-Loader"
    />
  </BasePage>
</template>
<script setup lang="ts">
import { computed, reactive } from 'vue';
import ShipmentsTableBlock from '@/components/IssueShipment/ShipmentsTableBlock.vue';
import { useAuthStore } from '@/stores/auth';
import { useShipmentStore } from '@/stores/shipments';
import ModalPromptMini from '@/UI/ModalPromptMini';
import { useRouter } from 'vue-router';
import { showMessage } from '@/utils';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import { ModelShipments } from '@sep-erp-server/zod-shared';
import print from 'print-js';

const router = useRouter();
const shipmentsStore = useShipmentStore();
const authStore = useAuthStore();
const state = reactive({
  selectShipments: null,
  tr: null,
  sort_buyer_key: 0,
  status_sort_key: 0,

  promtKeys: null,
  count_pagination: 0,
  new_request_for_table: 0,
  key_data_pickter: 0,
  range: null,
  val_sort_status: 'Просрочено,Заказано',
  val_change_offset: 0,
  val_sort_buyer_id: 0,
  searchStr: null,

  loader: false,
  banDialog: false,
  getShipments: computed(() => shipmentsStore.getShipments),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('issueShipments', 'changeEverything')
  )
});

const unmountSelectShipment = (shipment: ModelShipments): void => {
  state.selectShipments = shipment;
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
  print({
    printable: 'issue-shipment',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Задачи на отгрузку',
    font_size: '10pt',
    maxWidth: '100%',
    style: `
      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
        }
        body {
          zoom: 0.8;
        }
      }
    `
  });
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
