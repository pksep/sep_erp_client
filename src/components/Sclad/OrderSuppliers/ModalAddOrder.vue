<template>
  <BaseModal
    v-bind="props"
    class="modal-create-order-supliers"
    data-tour-id="ModalAddOrder-Main"
    :class="[
      {
        'modal-create-order-supliers_hide': !state.isShowCard
      }
    ]"
    :data-testid="`${props.dataTestid}`"
    @unmount-close="unmountClose"
    @unmount-support="startThisTour"
  >
    <DefaultTransition>
      <div
        v-if="state.isShowCard"
        class="modal-create-order-supliers__content"
        :data-testid="`${props.dataTestid}-Content`"
        @keydown.space.prevent
      >
        <YCard
          class="modal-create-order-supliers__card"
          data-tour-id="ModalAddOrder-Provider"
          role="button"
          tabindex="0"
          :data-testid="`${props.dataTestid}-Content-ProviderCard`"
          @click="handleClickCard(EnumOrderSuppliersItem.provider)"
          @keyup.enter.prevent="
            handleClickCard(EnumOrderSuppliersItem.provider)
          "
          @keyup.space.prevent="
            handleClickCard(EnumOrderSuppliersItem.provider)
          "
        >
          <template #left>
            <YIcon
              class="modal-create-order-supliers__icon"
              height="40"
              name="supplier-database"
              width="40"
              :data-testid="`${props.dataTestid}-Content-ProviderCard-Icon`"
            />
          </template>

          <template #default>Поставщик</template>
        </YCard>

        <YCard
          class="modal-create-order-supliers__card"
          data-tour-id="ModalAddOrder-MaterialProvider"
          role="button"
          tabindex="0"
          :data-testid="`${props.dataTestid}-Content-MaterialProviderCard`"
          @click="handleClickCard(EnumOrderSuppliersItem.providerMaterials)"
          @keyup.enter.prevent="
            handleClickCard(EnumOrderSuppliersItem.providerMaterials)
          "
          @keyup.space.prevent="
            handleClickCard(EnumOrderSuppliersItem.providerMaterials)
          "
        >
          <template #left>
            <YIcon
              aria-hidden="true"
              class="modal-create-order-supliers__icon"
              height="40"
              name="supplier-database"
              width="40"
            />
          </template>

          <template #default>Поставщик<br />(Материалы)</template>
        </YCard>

        <YCard
          class="modal-create-order-supliers__card"
          role="button"
          tabindex="0"
          :data-testid="`${props.dataTestid}-Content-AssembleCard`"
          @click="handleClickCard(EnumOrderSuppliersItem.assemble)"
          @keyup.enter.prevent="
            handleClickCard(EnumOrderSuppliersItem.assemble)
          "
          @keyup.space.prevent="
            handleClickCard(EnumOrderSuppliersItem.assemble)
          "
        >
          <template #left>
            <YIcon
              class="modal-create-order-supliers__icon"
              height="40"
              name="base-of-assembly-units"
              width="40"
              :data-testid="`${props.dataTestid}-Content-AssembleCard-Icon`"
            />
          </template>

          <template #default>Сборка</template>
        </YCard>

        <YCard
          class="modal-create-order-supliers__card"
          role="button"
          tabindex="0"
          :data-testid="`${props.dataTestid}-Content-ProductCard`"
          @click="handleClickCard(EnumOrderSuppliersItem.product)"
          @keyup.enter.prevent="handleClickCard(EnumOrderSuppliersItem.product)"
          @keyup.space.prevent="handleClickCard(EnumOrderSuppliersItem.product)"
        >
          <template #left>
            <YIcon
              class="modal-create-order-supliers__icon"
              height="40"
              name="the-base-of-the-tool"
              width="40"
              :data-testid="`${props.dataTestid}-Content-ProductCard-Icon`"
            />
          </template>

          <template #default>Изделие</template>
        </YCard>

        <YCard
          class="modal-create-order-supliers__card"
          role="button"
          tabindex="0"
          :data-testid="`${props.dataTestid}-Content-DetalCard`"
          @click="handleClickCard(EnumOrderSuppliersItem.detal)"
          @keyup.enter.prevent="handleClickCard(EnumOrderSuppliersItem.detal)"
          @keyup.space.prevent="handleClickCard(EnumOrderSuppliersItem.detal)"
        >
          <template #left>
            <YIcon
              class="modal-create-order-supliers__icon"
              height="40"
              name="base-detail"
              width="40"
              :data-testid="`${props.dataTestid}-Content-DetalCard-Icon`"
            />
          </template>

          <template #default>Детали</template>
        </YCard>
      </div>
    </DefaultTransition>

    <ModalAddStockOrderSupply
      :data-testid="`${props.dataTestid}-ModalAddStockOrderSupply`"
      :open="state.isShowStockOrder"
      :type-item="state.typeModal"
      @unmount-close="unmountCloseModal"
      @unmount-create-stock-order="unmountCreateStockOrder"
      @unmount-end-animation="unmountEndAnimation"
    />
    <ModalAddProviderOrderSupply
      :data-testid="`${props.dataTestid}-ModalAddProviderOrderSupply`"
      :open="state.isShowProviderOrder"
      :switches-type="state.providerCatalogTypes"
      @unmount-close="unmountCloseModal"
      @unmount-create="unmountCreateDelivery"
      @unmount-end-animation="unmountEndAnimation"
    />
  </BaseModal>
</template>

<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalAddOrderTour } from './modal-add-order.tour';
import {
  EnumOrderSuppliersItem,
  supplierOrderMaterialTypes,
  supplierOrderNonMaterialTypes
} from '@/components/Sclad/OrderSuppliers/enum';
import type { IModalCreateOrderSuppliersEmit } from '@/components/Sclad/OrderSuppliers/interfaces/interfaces';
import ModalAddStockOrderSupply from '@/components/Sclad/OrderSuppliers/ModalAddStockOrderSupply.vue';
import ModalAddProviderOrderSupply from '@/components/Sclad/OrderSuppliers/ModalAddProviderOrderSupply.vue';
import type { IYModal } from '@/UI/interfaces/interfaces';
import BaseModal from '@/UI/Modal/BaseModal.vue';
import DefaultTransition from '@/UI/Transitions/DefaultTransition.vue';
import {
  EntityTypes,
  type EnumEntityDeliveryItem,
  type ModelDeliveries,
  type ModelStockOrder
} from '@pksep/zod-shared';
import { reactive, watch } from 'vue';

defineOptions({
  name: 'ModalCreateOrderSuppliers'
});

const props = withDefaults(defineProps<IYModal>(), {
  dataTestid: 'ModalAddOrder'
});
const emit = defineEmits<IModalCreateOrderSuppliersEmit>();

const state = reactive<{
  typeModal: EntityTypes;
  isShowCard: boolean;
  isShowStockOrder: boolean;
  isShowProviderOrder: boolean;
  providerCatalogTypes: EnumEntityDeliveryItem[];
  isCreate: boolean;
}>({
  typeModal: EntityTypes.product,
  isShowCard: true,
  isShowStockOrder: false,
  isShowProviderOrder: false,
  providerCatalogTypes: supplierOrderNonMaterialTypes,
  isCreate: false
});

/**
 * Обрабатывает событие закрытия модального окна
 */
const unmountClose = (): void => emit('unmount-close');

/**
 * Обрабатывает событие закрытия модальных окон создания заказов
 */
const unmountCloseModal = (): void => {
  state.isShowStockOrder = false;
  state.isShowProviderOrder = false;
};

/**
 * Обрабатывает событие конца анимации закрытия модальных окон создания заказов
 */
const unmountEndAnimation = (): void => {
  if (state.isCreate) {
    unmountClose();
  } else {
    state.isShowCard = true;
  }
};

/**
 * Обрабатывает событие создания заказа
 * @param stockOrder
 */
const unmountCreateStockOrder = (stockOrder: ModelStockOrder): void => {
  emit('unmount-create-stock-order', stockOrder);
  state.isCreate = true;
};

/** Передаёт новый заказ поставщику в таблицу заказов. */
const unmountCreateDelivery = (delivery: ModelDeliveries): void => {
  emit('unmount-create-delivery', delivery);
  state.isCreate = true;
};

/**
 * Открывает форму выбранного типа заказа.
 */
const handleClickCard = (type: EnumOrderSuppliersItem): void => {
  if (
    type === EnumOrderSuppliersItem.provider ||
    type === EnumOrderSuppliersItem.providerMaterials
  ) {
    state.providerCatalogTypes =
      type === EnumOrderSuppliersItem.providerMaterials
        ? supplierOrderMaterialTypes
        : supplierOrderNonMaterialTypes;
    state.isShowCard = false;
    state.isShowProviderOrder = true;

    return;
  }

  switch (type) {
    case EnumOrderSuppliersItem.assemble:
      state.typeModal = EntityTypes.cbed;
      break;
    case EnumOrderSuppliersItem.product:
      state.typeModal = EntityTypes.product;
      break;
    case EnumOrderSuppliersItem.detal:
      state.typeModal = EntityTypes.detal;
      break;
    default:
      state.typeModal = EntityTypes.material;
      break;
  }

  state.isShowCard = false;
  state.isShowStockOrder = true;
};

const init = (): void => {
  if (props.open) {
    state.isShowCard = true;
    state.isShowStockOrder = false;
    state.isShowProviderOrder = false;
    state.isCreate = false;
  }
};

watch(
  () => props.open,
  () => {
    init();
  },
  {
    immediate: true
  }
);

const { startThisTour } = useTour('modal-add-order-tour', modalAddOrderTour);
</script>

<style scoped>
.modal-create-order-supliers {
  width: min(100%, 780px);
}

.modal-create-order-supliers__content {
  padding: 60px clamp(16px, 5.2vw, 40px);

  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 20px;

  border-radius: 15px;

  background-color: var(--table-surface-header);
}

.modal-create-order-supliers__card {
  max-width: 100%;
  height: 140px;

  flex: 0 1 220px;
}

.modal-create-order-supliers__card:focus-visible {
  outline: 2px solid var(--text-brand);
  outline-offset: 2px;
}

dialog.modal-create-order-supliers_hide.modal-yui-kit {
  border: 1px solid transparent;
  background-color: transparent;
}
</style>
