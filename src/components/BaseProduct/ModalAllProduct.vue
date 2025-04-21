<template>
  <YModal
    class="modal-all-product"
    :open="state.openModal"
    @close="closeModal"
    :data-testid="props.dataTestid"
  >
    <h3 data-testid="ModalAllProducts-heading-SelectProduct">
      Выбрать изделие
    </h3>
    <TableProduct
      @unmount_set_product="setProduct"
      @unmount_db_set_product="infoModalProduct"
      data-testid="ModalAllProducts-TableProduct"
      light
    />
    <div
      class="base-modal__footer"
      v-if="state.hasAcess"
      data-testid="ModalAllProducts-ButtonControl"
    >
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
    </div>
    <ModalProduct
      v-if="state.showProduct"
      :id="state.productId"
      @unmount="state.showProduct = false"
      :data-testid="`ModalAllProducts-ModalProduct${state.productId}`"
    />
  </YModal>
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
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useProductStore } from '@/stores/product';
import TableProduct from '@/components/BaseProduct/TableProduct';
import type { IDataTestidProp } from '@/utils/types/types';

const productStore = useProductStore();
const authStore = useAuthStore();

const emits = defineEmits(['unmount', 'close']);

const props = withDefaults(defineProps<IDataTestidProp>(), {
  dataTestid: 'ModalAllProduct'
});

const state = reactive({
  showProduct: false,
  productId: null,
  openModal: false,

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
  state.openModal = false;
  setTimeout(() => emits('close'), 1);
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

onMounted(() => {
  state.openModal = true;
});
</script>

<style scoped>
.modal-all-product {
  padding: 30px;
  & h3 {
    margin: 0;
    font-size: 20px;
    font-weight: 700;
    color: var(--text-black);
  }
}

:deep(.modal-yui-kit__modal-content) {
  display: grid;
  align-content: start;
  gap: 10px;
}

.base-modal__footer {
  position: fixed;
  bottom: 0;
  background-color: var(--white);
  padding-bottom: 30px;
  min-width: 450px;
}

.base-modal__section-button-return {
  display: grid;
  place-content: center;
  grid-auto-flow: column;
  background: var(--white);
  box-shadow: 0 0 22px 0 #00000012;
  padding: 15px;
  gap: 20px;
}

:deep(div.table-yui-kit__border) {
  margin: 0;
}
</style>
