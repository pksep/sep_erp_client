<template>
  <ModalRight
    class="modal-all-product"
    v-bind="props"
    :data-testid="props.dataTestid"
    :data-tour-id="props.open ? 'ModalAllProduct-Main' : undefined"
    :loader="state.loader"
    :on-unmount-support="startThisTour"
    @close="closeModal"
  >
    <template #title>Выбрать изделие</template>

    <template #default>
      <TableProduct
        class="modal-add-product__table"
        data-testid="ModalAllProducts-TableProduct"
        data-tour-id="ModalAllProduct-Products"
        light
        :status="state.status"
        @unmount-db-set="infoModalProduct"
        @unmount-set="setProduct"
      />
    </template>

    <template #bottom>
      <div
        class="base-modal__section-button-return"
        data-testid="ModalAllProduct-Buttons"
      >
        <YButton
          data-testid="ModalAllProducts-Button-Cancel"
          data-tour-id="ModalAllProduct-Button-Otmenit-1"
          type="outline"
          @click="closeModal"
        >
          Отменить
        </YButton>
        <YButton
          data-testid="ModalAllProducts-Button-Select"
          data-tour-id="ModalAllProduct-Button-Vybrat-2"
          :disabled="state.status !== 'active'"
          @click="responseProduct"
        >
          Выбрать
        </YButton>
      </div>

      <ModalProduct
        :id="state.productId"
        :data-testid="`ModalAllProducts-ModalProduct${state.productId}`"
        :open="state.showProduct"
        @unmount-close="unmountCloseModal"
      />
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalAllProductTour } from './modal-all-product.tour';
/**
 * [TemplateDiscovery]:
 * /addorder/false/1/0 Прикрепить к заказу
 * [DiscoveryConditions]:
 * Кликнул на "Выбрать изделие - Выбрать"
 */

import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import { ModelProduct, ModuleInclude } from '@pksep/zod-shared';
import { reactive } from 'vue';
import { useProductStore } from '@/stores/product';
import TableProduct from '@/components/BaseProduct/TableProductNew.vue';
import ModalRight from '@/UI/ModalRight.vue';
import { IYModal } from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';

const productStore = useProductStore();

const emits = defineEmits(['unmount', 'close']);

const props = withDefaults(defineProps<IYModal & IDataTestidProp>(), {
  dataTestid: 'ModalAllProduct'
});

const state = reactive({
  showProduct: false,
  productId: null,
  loader: false,
  status: null,

  selecteProduct: null
});

const unmountCloseModal = (): void => {
  state.showProduct = false;
};

const setProduct = (product: ModelProduct): void => {
  if (state.selecteProduct?.id === product.id) {
    state.status = null;
    state.selecteProduct = null;
    return;
  }

  state.selecteProduct = product;

  productStore
    .getAllProductById({
      id: product.id,
      modelsInclude: [ModuleInclude.detal, ModuleInclude.cbed]
    })
    .then(res => {
      if (!res) return false;
      state.selecteProduct = res;
    });
  state.status = 'active';
};

const closeModal = (): void => {
  emits('close');
};

const infoModalProduct = (product: ModelProduct): void | false => {
  if (!product) return false;
  state.showProduct = true;
  state.productId = product.id;
};

const responseProduct = (): void => {
  if (!state.selecteProduct) return;
  closeModal();
  emits('unmount', state.selecteProduct);
};

const { startThisTour } = useTour(
  'modal-all-product-tour',
  modalAllProductTour
);
</script>

<style scoped>
.base-modal__section-button-return {
  display: grid;
  place-content: center;
  grid-auto-flow: column;
  background: var(--surface-overlay);
  gap: 20px;
}
.modal-all-product {
  --width: 27.5vw;
}
:deep(div.table-yui-kit__border) {
  margin: 0;
}
</style>
