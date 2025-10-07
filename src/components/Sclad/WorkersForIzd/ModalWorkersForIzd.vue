<template>
  <TemplateRightModal
    v-bind="props"
    width="758px"
    class="modal-workers-for-izd"
    :data-testid="`${props.dataTestid}`"
    :is-active-action="isCanSave"
    :loader="state.loader"
    @unmount-close="unmountClose"
    @unmount-action="unmountSave"
  >
    <template #title>Редактирование заказа</template>

    <template #default>
      <div
        class="modal-workers-for-izd__content"
        :data-testid="`${props.dataTestid}-Content`"
      >
        <div
          class="modal-workers-for-izd__info"
          :data-testid="`${props.dataTestid}-Content-Info`"
        >
          <div
            class="modal-workers-for-izd__label"
            :data-testid="`${props.dataTestid}-Content-Info-Designation`"
          >
            <div
              class="modal-workers-for-izd__label-title"
              :data-testid="`${props.dataTestid}-Content-Info-Designation-Title`"
            >
              Обозначение:
            </div>

            <div
              class="modal-workers-for-izd__label-value"
              :data-testid="`${props.dataTestid}-Content-Info-Designation-Value`"
            >
              {{ props.izd?.designation }}
            </div>

            <CopyIcon
              :content="props.izd?.designation"
              class="modal-workers-for-izd__tooltip"
            />
          </div>

          <div
            class="modal-workers-for-izd__label"
            :data-testid="`${props.dataTestid}-Content-Info-Name`"
          >
            <div
              class="modal-workers-for-izd__label-title"
              :data-testid="`${props.dataTestid}-Content-Info-Name-Title`"
            >
              Наименование:
            </div>

            <div
              class="modal-workers-for-izd__label-value"
              :data-testid="`${props.dataTestid}-Content-Info-Name-Value`"
            >
              {{ props.izd?.name }}
            </div>

            <CopyIcon
              :content="props.izd?.name"
              class="modal-workers-for-izd__tooltip"
            />
          </div>

          <div
            class="modal-workers-for-izd__label"
            :data-testid="`${props.dataTestid}-Content-Info-ShipmentCount`"
          >
            <div
              class="modal-workers-for-izd__label-title"
              :data-testid="`${props.dataTestid}-Content-Info-ShipmentCount-Title`"
            >
              Всего заказано:
            </div>

            <div
              class="modal-workers-for-izd__label-value"
              :data-testid="`${props.dataTestid}-Content-Info-ShipmentCount-Value`"
            >
              {{ state.shipmentsCount }}
            </div>
          </div>

          <div
            class="modal-workers-for-izd__label"
            :data-testid="`${props.dataTestid}-Content-Info-CreateCount`"
          >
            <div
              class="modal-workers-for-izd__label-title"
              :data-testid="`${props.dataTestid}-Content-Info-CreateCount-Title`"
            >
              Всего сделано:
            </div>

            <div
              class="modal-workers-for-izd__label-value"
              :data-testid="`${props.dataTestid}-Content-Info-CreateCount-Value`"
            >
              {{ state.createCount }}
            </div>
          </div>
        </div>

        <div
          class="modal-workers-for-izd__block"
          :data-testid="`${props.dataTestid}-Content-Block`"
        >
          <div
            class="modal-workers-for-izd__warning"
            :data-testid="`${props.dataTestid}-Content-Block-Warning`"
          >
            <span
              class="modal-workers-for-izd__attention"
              :data-testid="`${props.dataTestid}-Content-Block-Warning-Attention`"
              >*</span
            >
            Число заказанных не должно быть меньше сделанного по заказу
          </div>

          <WorkersForIzdTable
            class="modal-workers-for-izd__table"
            :orders="stateTable.items"
            :data-testid="`${props.dataTestid}-Content-Block-Table`"
            @unmount-select="unmountSelect"
            @unmount-change="unmountChange"
          />
        </div>
      </div>
    </template>

    <template #right-buttons>
      <div
        class="modal-workers-for-izd__buttons"
        :data-testid="`${props.dataTestid}-RightButtons`"
      >
        <YButton
          class="modal-workers-for-izd__button"
          type="outline"
          :disabled="!isCanArchive"
          :data-testid="`${props.dataTestid}-RightButtons-Archive`"
          @click="unmountOpenDialog"
        >
          <template #left-icon>
            <YIcon
              class="modal-workers-for-izd__icon"
              name="archive"
              width="16"
              height="16"
              :data-testid="`${props.dataTestid}-RightButtons-Archive-Icon`"
            />
          </template>

          <template #default> Архив </template>
        </YButton>
      </div>
    </template>
  </TemplateRightModal>

  <ModalConfirm
    :open="state.banDialogOpen"
    @unmount-confirm="handleArchiveItems"
    @unmount-close="unmountCloseDialog"
  >
    <template #title>Архив</template>

    <template #default>
      Вы действительно хотите перенести выбранное в Архив?
    </template>
  </ModalConfirm>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Сборка Склад => Сборки
 * [DiscoveryConditions]:
 * Кликнул на "иконку плюс в колонке Редактировать" => "сборки"
 */
import { reactive, onMounted, watch, computed } from 'vue';
import {
  IModalWorkersForIzdEmit,
  IModalWorkersForIzdProps
} from '@/components/Sclad/interfaces/interfaces';
import TemplateRightModal from '@/UI/Modal/TemplateRightModal.vue';
import useWorkersForIzdTable from '@/components/Sclad/WorkersForIzd/extensions/use-workers-for-izd-table';
import WorkersForIzdTable from '@/components/Sclad/WorkersForIzd/WorkersForIzdTable.vue';

import { showMessage } from '@/utils';
import CopyIcon from '@/UI/CopyIcon/CopyIcon.vue';
import { useStockOrderStore } from '@/stores/stock-order';
import ModalConfirm from '@/UI/ModalConfirm.vue';

const stockOrderStore = useStockOrderStore();

const {
  fetchWorkersForIzd,
  fetchDeletedItems,
  state: stateTable,
  unmountChange,
  handleSave
} = useWorkersForIzdTable({
  decorators: {
    fetch:
      func =>
      async (...args) => {
        try {
          state.loader = true;

          return func(...args);
        } finally {
          state.loader = false;
        }
      }
  }
});

const props = withDefaults(defineProps<IModalWorkersForIzdProps>(), {
  dataTestid: 'ModalWorkersForIzd',
  access: false
});
const emit = defineEmits<IModalWorkersForIzdEmit>();

const isCanArchive = computed(() => props.access && state.selectedIds.length);

const isCanSave = computed(() => props.access);

const state = reactive<{
  loader: boolean;
  banDialogOpen: boolean;
  createCount: number;
  shipmentsCount: number;
  name: string;
  designation: string;
  selectedIds: number[];
}>({
  banDialogOpen: false,
  loader: false,
  createCount: 0,
  shipmentsCount: 0,
  designation: '',
  name: '',
  selectedIds: []
});

const unmountClose = (): void => {
  if (props.izd?.id) emit('unmount-update', props.izd.id);
  emit('unmount-close');
};

const unmountSelect = (ids: number[]): void => {
  state.selectedIds = ids;
};

const unmountCloseDialog = (): void => {
  state.banDialogOpen = false;
};

const unmountOpenDialog = (): void => {
  state.banDialogOpen = true;
};

const handleArchiveItems = async (): Promise<void> => {
  await fetchDeletedItems(state.selectedIds);

  if (!stateTable.items.length) {
    emit('unmount-delete-all');
  }

  state.selectedIds = [];
  unmountCloseDialog();
};

const unmountSave = async (): Promise<void> => {
  try {
    await handleSave();
    unmountClose();

    showMessage('', 'Заказ склада обновлен', 's');
  } catch (error) {
    showMessage('', error.message, 'e');
  }
};

const init = async (): Promise<void> => {
  if (!props.izd?.id) return;

  await fetchWorkersForIzd(props.izd.id, props.type);

  const complect = await stockOrderStore.fetchStockOrderByObject({
    entityId: props.izd.id,
    typeObject: props.type
  });

  for (const item of complect) {
    state.shipmentsCount += item.count_shipments;
    state.createCount += item.count_create;
  }
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      await init();
    } else {
      state.createCount = 0;
      state.shipmentsCount = 0;
      state.name = '';
      state.designation = '';
    }
  }
);

onMounted(async () => {
  await init();
});
</script>

<style scoped>
.modal-workers-for-izd {
  color: var(--black3);
}

.modal-workers-for-izd__block,
.modal-workers-for-izd__content,
.modal-workers-for-izd__info {
  display: flex;
  flex-direction: column;
}

.modal-workers-for-izd__content {
  gap: 20px;
}

.modal-workers-for-izd__block {
  gap: 10px;
}

.modal-workers-for-izd__info {
  gap: 15px;
}

.modal-workers-for-izd__label {
  display: flex;
  gap: 10px;
  font-size: 18px;
}

.modal-workers-for-izd__label-title {
  color: var(--blue1);
}

.modal-workers-for-izd__label-value {
  hyphens: auto;
  overflow-wrap: anywhere;
}

.modal-workers-for-izd__tooltip {
}

.modal-workers-for-izd__block-title {
  font-size: 18px;
}

.modal-workers-for-izd__warning {
  font-size: 14px;
}

.modal-workers-for-izd__attention {
  color: var(--red6);
}

.modal-workers-for-izd__table {
}
.modal-workers-for-izd__copy {
  cursor: pointer;
}

button.modal-workers-for-izd__button {
  gap: 10px;
}
</style>
