<template>
  <BaseModal
    v-model="state.equipments"
    class="modal-base-equipment"
    title="Добавление Оборудования"
    standard-footer
    :box-fields="['remove', 'name']"
    :data-testid="props.dataTestid"
    :data-tour-id="props.open ? 'ModalBaseEquipment-Main' : undefined"
    :enable-data-check="false"
    :get-one="props.getOne"
    :is-disabled="state.isDisabled"
    :is-disabled-add="state.isDisabledAdd"
    :list="state.selectedEquipments"
    :open-modal="props.open"
    @response="response"
    @response-add="unmountAddSelectItem"
    @unmount="closeModal"
  >
    <template #title="{ title }">
      <BaseTitle
        class="modal-base-equipment__title"
        :data-testid="`${props.dataTestid}-Title`"
        @unmount-support="startThisTour"
      >
        {{ title }}
      </BaseTitle>
    </template>

    <template #filters>
      <div class="modal-base-equipment__filters">
        <Chip
          v-model="state.isAttention"
          class="modal-base-equipment__chip"
          data-tour-id="ModalBaseEquipment-FilterAttention"
          name="attention"
          :value="true"
        >
          Фильтровать по отметке
        </Chip>

        <Chip
          v-model="state.isDate"
          class="modal-base-equipment__chip"
          data-tour-id="ModalBaseEquipment-SortDate"
          name="date"
          :value="true"
        >
          Сортировать по дате создания
        </Chip>

        <Chip
          v-model="state.isOwn"
          class="modal-base-equipment__chip"
          data-tour-id="ModalBaseEquipment-FilterOwn"
          name="own"
          :value="true"
        >
          Показать мои
        </Chip>
      </div>
    </template>

    <template #default>
      <TableEquipmentList
        ref="tableEquipment"
        class="modal-base-equipment__tables"
        :hidden-ids
        :is-sorted-by-attention="state.isAttention"
        :is-sorted-by-date="state.isDate"
        :is-sorted-by-own="state.isOwn"
        :t-operation-id
        @unmount-set="unmountSetAttachment"
      />
    </template>
  </BaseModal>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalBaseEquipmentTour } from './modal-base-equipment.tour';
/**
 * [TemplateDiscovery]:
 * /filebase База Файлов
 * [DiscoveryConditions]:
 * Кликнул на "Присвоить к..." -> "Присвоить к оборудованию"
 */

import { computed, reactive, ref } from 'vue';
import BaseModal from '@/layouts/BaseModal.vue';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import type {
  IModalBaseEquipmentProps,
  ITableEquipmentListRef
} from '@/components/Equipment/interfaces/interfaces';
import TableEquipmentList from './TableEquipmentList.vue';
import { watch } from 'vue';
import { ModelEquipment } from '@pksep/zod-shared';
import Chip from '@/UI/Chips/Chip.vue';

const emits = defineEmits(['unmount-close', 'unmount-response']);

const props = withDefaults(defineProps<IModalBaseEquipmentProps>(), {
  getOne: false
});

const tableEquipment = ref<ITableEquipmentListRef | null>(null);

const state = reactive({
  loader: false,
  openInformation: false,
  isDisabled: true,
  isDisabledAdd: true,
  eqModalId: null,
  equipments: null,
  selectedEquipments: [],
  isOwn: false,
  isAttention: false,
  isDate: false
});

const hiddenIds = computed((): number[] => {
  return props?.listEquipment?.map(eq => eq.id) || [];
});

/** Обрабатывает id выбранной строки, используя уже загруженную запись таблицы. */
const unmountSetAttachment = (id: number | null): void => {
  // Снятие выделения сбрасывает выбор и доступность кнопок.
  if (id === null) {
    state.isDisabled = true;
    state.isDisabledAdd = true;
    state.equipments = null;
    return;
  }

  // Находим запись без повторного запроса к серверу.
  const eq = tableEquipment.value?.getEquipmentById(id);

  // Строка могла исчезнуть после смены фильтра или обновления списка.
  if (!eq) return;

  // Повторный выбор той же записи отключает кнопки модального окна.
  if (state.equipments?.id === eq.id) {
    state.isDisabled = true;
    state.isDisabledAdd = true;
    state.equipments = null;
    return;
  }

  // Режим одного элемента включает кнопку итогового подтверждения.
  if (!props.getOne) {
    state.isDisabled = false;
  } else {
    state.isDisabledAdd = false;
  }

  // BaseModal получает саму запись для существующего сценария добавления.
  state.equipments = eq;
};

const unmountAddSelectItem = (eq: ModelEquipment[]): void => {
  state.selectedEquipments = eq;

  if (state.selectedEquipments.length > 0) {
    state.isDisabledAdd = false;
  }
};

const response = (list: unknown[]): void => {
  if (props.getOne) {
    emits('unmount-response', list[0]);
  } else {
    emits('unmount-response', list);
  }
  closeModal();
};

const closeModal = (): void => {
  reset();

  emits('unmount-close');
};

const reset = (): void => {
  state.eqModalId = null;
  state.isDisabled = true;
  state.isDisabledAdd = true;
  state.selectedEquipments = [];
};

watch(
  () => props.open,
  () => {
    if (!props.open) return;

    if (props.listEquipment) {
      state.equipments = props.listEquipment;
      props.listEquipment.forEach(el => state.selectedEquipments.push(el));
    }
  }
);

const { startThisTour } = useTour(
  'modal-base-equipment-tour',
  modalBaseEquipmentTour
);
</script>

<style scoped>
.modal-base-equipment {
  width: min(1540px, 100vw);
}

.modal-base-equipment__tables {
  width: 100%;
  min-width: 0;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.modal-base-equipment__tables :deep(.base-pagination-table) {
  min-width: 0;
  --base-pagination-table-height: max(180px, calc(100dvh - 385px));
}

.modal-base-equipment :deep(.base-modal__selected-table) {
  max-width: min(530px, 100%);
  overflow-wrap: anywhere;
}

.modal-base-equipment__title {
  --base-title-font-size: 20px;
  margin-bottom: 5px;

  & :deep(.base-title__title) {
    line-height: normal;
  }
}

.modal-base-equipment__filters {
  display: flex;
  justify-content: flex-start;
  flex-wrap: wrap;
  gap: 10px;
}
</style>
