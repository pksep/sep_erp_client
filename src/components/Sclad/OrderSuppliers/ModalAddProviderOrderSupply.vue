<template>
  <TemplateItemModal
    :description="state.description"
    :documents="state.documents"
    v-bind="props"
    width="1255px"
    is-edit
    class="modal-add-provider-order-supply"
    @unmount-close="unmountClose"
    @unmount-end-animation="unmountEndAnimation"
    @unmount-unmounted="unmountUnmounted"
    @unmount-description="unmountDescription"
    @unmount-documents="unmountDocuments"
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
          <YInput class="modal-add-provider-order-supply__input" />
        </div>

        <div
          class="modal-add-provider-order-supply__label modal-add-provider-order-supply__label_vertical"
        >
          <div class="modal-add-provider-order-supply__label-title">
            Сумма счёта, руб:
          </div>
          <YInputNumber class="modal-add-provider-order-supply__input-number" />
        </div>

        <div
          class="modal-add-provider-order-supply__label modal-add-provider-order-supply__label_vertical"
        >
          <div class="modal-add-provider-order-supply__label-title">НДС %:</div>
          <YInputNumber class="modal-add-provider-order-supply__input-number" />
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

        <div class="modal-add-provider-order-supply__filter"></div>
      </div>
    </ContrastBlock>

    <div class="modal-add-provider-order-supply__block">
      <div class="modal-add-provider-order-supply__block-title">
        База сущностей
      </div>

      <ContrastBlock class="modal-add-provider-order-supply__base-entity">
        <div class="modal-add-provider-order-supply__block">
          <YSwitch class="modal-add-provider-order-supply__switch"></YSwitch>

          <YSwitch class="modal-add-provider-order-supply__switch"></YSwitch>

          <div class="modal-add-provider-order-supply__table"></div>

          <YButton class="modal-add-provider-order-supply__button" size="small">
            Добавить
          </YButton>
        </div>

        <div class="modal-add-provider-order-supply__block">
          <div class="modal-add-provider-order-supply__block-title">
            Выбранные позиции
          </div>

          <div class="modal-add-provider-order-supply__choosed-table"></div>
        </div>
      </ContrastBlock>
    </div>
  </TemplateItemModal>
</template>

<script setup lang="ts">
import useProviderSupplyForm from '@/components/Sclad/OrderSuppliers/extensions/use-provider-supply-form';
import ContrastBlock from '@/UI/Block/ContrastBlock.vue';
import { IYModal, IYModalEmit } from '@/UI/interfaces/interfaces';
import TemplateItemModal from '@/UI/Modal/TemplateItemModal.vue';
import { ModelDocuments } from '@sep-erp-server/zod-shared';
import { reactive } from 'vue';

defineOptions({
  name: 'ModalAddProviderOrderSupply'
});

const { state: stateForm, date, handleCalendar } = useProviderSupplyForm();

const props = defineProps<IYModal>();
const emit = defineEmits<IYModalEmit>();

const state = reactive<{ description: string; documents: ModelDocuments[] }>({
  description: '',
  documents: []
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

const unmountDescription = (description: string): void => {
  state.description = description;
};

const unmountDocuments = (documents: ModelDocuments[]): void => {
  state.documents = documents;
};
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

.modal-add-provider-order-supply__base-entity,
.modal-add-provider-order-supply__header {
  gap: 15px;
}

.modal-add-provider-order-supply__switch {
}

.modal-add-provider-order-supply__table {
}

.modal-add-provider-order-supply__base-entity
  .modal-add-provider-order-supply__button {
  align-self: flex-end;
}

.modal-add-provider-order-supply__choosed-table {
}
</style>
