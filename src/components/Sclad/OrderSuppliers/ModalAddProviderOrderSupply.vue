<template>
  <TemplateItemModal
    :description="stateForm.description"
    :documents="stateForm.documents"
    v-bind="props"
    :loader="state.loader"
    width="1255px"
    is-edit
    :is-action-disabled="!isCanSave"
    class="modal-add-provider-order-supply"
    @unmount-close="unmountClose"
    @unmount-end-animation="unmountEndAnimation"
    @unmount-unmounted="unmountUnmounted"
    @unmount-description="unmountDescription"
    @unmount-documents="unmountDocuments"
    @unmount-save="handleCreateSupply"
  >
    <template #title> Создание заказа поставщика </template>

    <ContrastBlock class="modal-add-provider-order-supply__header">
      <div class="modal-add-provider-order-supply__header-row">
        <div
          class="modal-add-provider-order-supply__label modal-add-provider-order-supply__label_vertical"
        >
          <div class="modal-add-provider-order-supply__label-title">
            № счёта:
          </div>

          <YInput
            v-model="stateForm.numberAccount"
            class="modal-add-provider-order-supply__input initial"
          />
        </div>

        <div
          class="modal-add-provider-order-supply__label modal-add-provider-order-supply__label_vertical"
        >
          <div class="modal-add-provider-order-supply__label-title">
            Сумма счёта, руб:
          </div>

          <YInputNumber
            v-model="stateForm.sum"
            class="modal-add-provider-order-supply__input-number"
          />
        </div>

        <div
          class="modal-add-provider-order-supply__label modal-add-provider-order-supply__label_vertical"
        >
          <div class="modal-add-provider-order-supply__label-title">НДС %:</div>

          <YInputNumber
            v-model="stateForm.nds"
            class="modal-add-provider-order-supply__input-number"
          />
        </div>
      </div>

      <div class="modal-add-provider-order-supply__header-row">
        <div
          class="modal-add-provider-order-supply__label modal-add-provider-order-supply__label_horizontal"
        >
          <div class="modal-add-provider-order-supply__label-title">
            Планируемая дата прихода:
          </div>
          <YCalendar
            :set-date="date"
            @change="handleCalendar"
            class="modal-add-provider-order-supply__calendar"
          />
        </div>

        <FilterSelect
          class="modal-add-provider-order-supply__provider-filter"
          title="Поставщик:"
          default-value="Не выбрано"
          :selected-label="stateForm.company?.name"
          :is-open-modal="state.isShowProvidersModal"
          @click="handleClickProviders"
          @clear="unmountClearProvider"
        />
      </div>
    </ContrastBlock>

    <div class="modal-add-provider-order-supply__block">
      <div class="modal-add-provider-order-supply__block-title">
        База сущностей
      </div>

      <ContrastBlock class="modal-add-provider-order-supply__base-entity">
        <div class="modal-add-provider-order-supply__block">
          <RecourcesRepresintation
            :hiden-ids="selectedItem"
            class="modal-add-provider-order-supply__recources"
            @unmount-select="unmountSelectItem"
          />

          <YButton
            class="modal-add-provider-order-supply__button"
            :disabled="!isCanChoose"
            size="small"
            @click="handleChoose"
          >
            Выбрать
          </YButton>
        </div>

        <div
          v-if="stateDilveryTable.items.length"
          class="modal-add-provider-order-supply__block"
        >
          <div class="modal-add-provider-order-supply__block-title">
            Выбранные позиции
          </div>

          <DeliveryChoosedTable
            :items="stateDilveryTable.items"
            @unmount-delete-item="unmountDeleteDeliver"
            @unmount-change-item="unmountReplacementDeliveryItem"
          />
          <div class="modal-add-provider-order-supply__choosed-table"></div>
        </div>
      </ContrastBlock>
    </div>

    <ModalListBuyer
      v-if="state.isShowProvidersModal"
      :default-buyer="stateForm.company"
      :type-company="EnumCompanyType.provider"
      @unmount="unmountCloseModal"
      @change="unmountChangeProvider"
    />
  </TemplateItemModal>
</template>

<script setup lang="ts">
import ModalListBuyer from '@/components/BaseBuyer/ModalListBuyer.vue';
import DeliveryChoosedTable from '@/components/Delivery/DeliveryChoosedTable.vue';
import { TRecourceEntity } from '@/components/Recources/interface/interface';
import RecourcesRepresintation from '@/components/Recources/RecourcesRepresintation.vue';
import useDeliverySupplyForm from '@/components/Sclad/OrderSuppliers/extensions/use-delivery-supply-form';
import { IModelAddProviderOrderSupplyEmit } from '@/components/Sclad/OrderSuppliers/interfaces/interfaces';
import ContrastBlock from '@/UI/Block/ContrastBlock.vue';
import FilterSelect from '@/UI/FilterSelect.vue';
import { IYModal } from '@/UI/interfaces/interfaces';
import TemplateItemModal from '@/UI/Modal/TemplateItemModal.vue';
import { EnumCompanyType } from '@sep-erp-server/zod-shared';
import { computed, reactive, watch } from 'vue';

defineOptions({
  name: 'ModalAddProviderOrderSupply'
});

const {
  state: stateForm,
  stateDilveryTable,
  date,
  handleCalendar,
  unmountDescription,
  unmountDocuments,
  unmountClearProvider,
  unmountChangeProvider,
  addDeliveryItem,
  deleteDeliveryItem: unmountDeleteDeliver,
  resetForm,
  replacementDeliveryItem: unmountReplacementDeliveryItem,
  createDelivery
} = useDeliverySupplyForm();

const props = defineProps<IYModal>();
const emit = defineEmits<IModelAddProviderOrderSupplyEmit>();

const isCanChoose = computed(() => Boolean(state.selectedItem));

const isCanSave = computed(
  () => stateForm.company && stateDilveryTable.items.length
);

const selectedItem = computed(() =>
  stateDilveryTable.items.map(item => item.entityId)
);

const state = reactive<{
  isShowProvidersModal: boolean;
  selectedItem: TRecourceEntity | null;
  loader: boolean;
}>({
  isShowProvidersModal: false,
  selectedItem: null,
  loader: false
});

const unmountClose = (): void => {
  emit('unmount-close');
};
const unmountUnmounted = (): void => {
  emit('unmount-unmounted');
};
const unmountEndAnimation = (): void => {
  emit('unmount-end-animation');
};

const unmountCloseModal = (): void => {
  state.isShowProvidersModal = false;
};

/**
 * Обрабатывает выбор элемента
 * @param item
 */
const unmountSelectItem = (item: TRecourceEntity): void => {
  state.selectedItem = item;
};

const handleChoose = (): void => {
  if (state.selectedItem) addDeliveryItem(state.selectedItem);
  state.selectedItem = null;
};

const handleClickProviders = (): void => {
  state.isShowProvidersModal = true;
};

const handleCreateSupply = async (): Promise<void> => {
  state.loader = true;
  try {
    const res = await createDelivery();

    if (!res) return;

    emit('unmount-create', res);
    emit('unmount-close');
  } finally {
    state.loader = false;
  }
};

watch(
  () => props.open,
  () => {
    state.isShowProvidersModal = false;
    state.selectedItem = null;
    resetForm();
  },
  {
    immediate: true
  }
);
</script>

<style scoped>
.modal-add-provider-order-supply {
}

.modal-add-provider-order-supply__block,
.modal-add-provider-order-supply__base-entity,
.modal-add-provider-order-supply__header {
  display: flex;
  flex-direction: column;
}

.modal-add-provider-order-supply__header {
}

.modal-add-provider-order-supply__header-row {
  display: flex;
  flex-wrap: wrap;
  gap: 15px 20px;
}

.modal-add-provider-order-supply__label {
  display: flex;
  gap: 10px;
}
.modal-add-provider-order-supply__label_vertical {
  flex-direction: column;
}

.modal-add-provider-order-supply__label_horizontal {
  align-items: center;
}

.modal-add-provider-order-supply__label-title {
}

.modal-add-provider-order-supply__input {
}

.modal-add-provider-order-supply__input-number {
  width: 144px;
}

:deep(.modal-add-provider-order-supply__calendar button button) {
  min-height: auto;
  padding: 0;
}

.modal-add-provider-order-supply__filter {
}

.modal-add-provider-order-supply__block {
  gap: 10px;
}

.modal-add-provider-order-supply__block-title {
  color: var(--black3);
  font-size: 18px;
}
.modal-add-provider-order-supply__base-entity {
  --max-width-subtype: 300px;
  --max-width-type: 300px;
  --height-table: 480px;
}

.modal-add-provider-order-supply__base-entity,
.modal-add-provider-order-supply__header {
  gap: 15px;
}

.modal-add-provider-order-supply__base-entity:has(
    .table:last-child .scroll-wrapper__track_vertical
  ) {
  padding: 15px 6px 15px 15px;
}

.modal-add-provider-order-supply
  .modal-add-provider-order-supply__base-entity:has(
    .table:last-child .scroll-wrapper__track_vertical
  )
  .modal-add-provider-order-supply__button {
  margin-right: 9px;
}

.modal-add-provider-order-supply__base-entity
  .modal-add-provider-order-supply__button {
  align-self: flex-end;
  transition:
    margin-right 0s linear,
    background-color 0.3s ease-in-out;
}

.modal-add-provider-order-supply__choosed-table {
}

:deep(.switch-yui-kit-list) {
  gap: 6px;
}
</style>
