<template>
  <ModalRight
    class="modal-all-product"
    v-bind="props"
    :loader="state.loader"
    :data-testid="props.dataTestid"
    @close="closeModal"
  >
    <template #title>Выбрать изделие</template>

    <template #default>
      <TableProduct
        class="modal-add-product__table"
        data-testid="ModalAllProducts-TableProduct"
        light
        @unmount_set_product="setProduct"
        @unmount_db_set_product="infoModalProduct"
      />
    </template>

    <template #bottom>
      <div
        class="base-modal__section-button-return"
        data-testid="ModalAllProducts-btnControl"
      >
        <YButton
          type="outline"
          @click="closeModal"
          data-testid="ModalAllProducts-btn-Cancel"
        >
          Отменить
        </YButton>
        <YButton
          @click="responseProduct"
          data-testid="ModalAllProducts-btn-Select"
        >
          Выбрать
        </YButton>
      </div>

      <ModalProduct
        :open="state.showProduct"
        :id="state.productId"
        @unmount="state.showProduct = false"
        :data-testid="`ModalAllProducts-ModalProduct${state.productId}`"
      />
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /addorder/false/1/0 Прикрепить к заказу
 * [DiscoveryConditions]:
 * Кликнул на "Выбрать изделие - Выбрать"
 */

import ModalProduct from '@/components/BaseProduct/ModalProduct';
import { ModuleInclude } from '@sep-erp-server/zod-shared';
import { computed, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useProductStore } from '@/stores/product';
import TableProduct from '@/components/BaseProduct/TableProduct.vue';
import ModalRight from '@/UI/ModalRight.vue';
import { IYModal } from '@/UI/interfaces/interfaces';
import { IDataTestidProp } from '@/utils/types/types';

const productStore = useProductStore();
const authStore = useAuthStore();

const emits = defineEmits(['unmount', 'close']);

const props = withDefaults(defineProps<IYModal & IDataTestidProp>(), {
  dataTestid: 'ModalAllProduct'
});

const state = reactive({
  showProduct: false,
  productId: null,
  loader: false,

  selecteProduct: null,
  tr: null,
  allProduct: computed(() => productStore.allProduct),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseProduct', 'changeEverything')
  )
});

const setProduct = ({ product, e }) => {
  state.selecteProduct = product;
  if (state.tr) state.tr?.classList?.remove('active');

  productStore
    .getAllProductById({
      id: product.id,
      modelsInclude: [ModuleInclude.detal, ModuleInclude.cbed]
    })
    .then(res => {
      if (!res) return false;
      state.selecteProduct = res;
    });

  state.tr = e;
  state.tr.classList.add('active');
};

const closeModal = (): void => {
  emits('close');
};

const infoModalProduct = product => {
  if (!product) return false;
  state.showProduct = true;
  state.productId = product.id;
};

const responseProduct = () => {
  if (!state.selecteProduct) return 0;
  closeModal();
  emits('unmount', state.selecteProduct);
};
</script>

<style scoped>
.base-modal__section-button-return {
  display: grid;
  place-content: center;
  grid-auto-flow: column;
  background: var(--white);
  gap: 20px;
}
.modal-all-product {
  --width: 27.5vw;
}
:deep(div.table-yui-kit__border) {
  margin: 0;
}
</style>
