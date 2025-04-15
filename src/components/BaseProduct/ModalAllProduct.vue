<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalAllProducts-destroyModalLeft"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalAllProducts-destroyModalRight"
    >
      <div :style="hiddens" data-testid="ModalAllProducts-hiddenContent">
        <h3 data-testid="ModalAllProducts-heading-SelectProduct">
          Выбрать изделие
        </h3>
        <div class="scroll-table" data-testid="ModalAllProducts-scrollTable">
          <TableProduct
            @unmount_set_product="setProduct"
            @unmount_db_set_product="infoModalProduct"
            data-testid="ModalAllProducts-TableProduct"
          />
        </div>
        <div
          class="container__out-btn-control"
          v-if="state.hasAcess"
          data-testid="ModalAllProducts-outBtnControlContainer"
        >
          <div
            class="btn-control out-btn-control"
            data-testid="ModalAllProducts-btnControl"
          >
            <button
              class="btn-status"
              @click="destroyModalF('unmount')"
              data-testid="ModalAllProducts-btn-Cancel"
            >
              Отменить
            </button>
            <button
              class="btn-status btn-black"
              @click="responseProduct"
              data-testid="ModalAllProducts-btn-Select"
            >
              Выбрать
            </button>
          </div>
        </div>
      </div>
    </div>
    <ModalProduct
      :id="state.parametrs_product"
      :key="state.productModalKey"
      v-if="state.parametrs_product"
      :data-testid="`ModalAllProducts-ModalProduct${state.parametrs_product}`"
    />
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /addorder/false/1/0 Прикрепить к заказу
 * [DiscoveryConditions]:
 * Кликнул на "Выбрать изделие - Выбрать"
 */

import { random } from 'lodash';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import { ModuleInclude } from '@sep-erp-server/zod-shared';
import { computed, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useAuthStore } from '@/stores/auth';
import { useProductStore } from '@/stores/product';
import TableProduct from '@/components/BaseProduct/TableProduct';
import { IDataTestidProp } from '@/utils/types/types';

const productStore = useProductStore();
const authStore = useAuthStore();
const emit = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);

const state = reactive({
  parametrs_product: null,
  productModalKey: random(1, 999),

  selecteProduct: null,
  tr: null,
  allProduct: computed(() => productStore.allProduct),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseProduct', 'changeEverything')
  )
});

const props = defineProps<IDataTestidProp>();

const setProduct = ({ product, e }) => {
  state.selecteProduct = product;
  if (state.tr) state.tr?.classList?.remove('td-row-all');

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
  state.tr.classList.add('td-row-all');
};

const infoModalProduct = product => {
  if (!product) return false;
  state.parametrs_product = product.id;
  state.productModalKey = random(1, 999);
};

const responseProduct = () => {
  if (!state.selecteProduct) return 0;
  destroyModalF();
  emit('unmount', state.selecteProduct);
};
</script>

<style scoped>
.scroll-table {
  width: 100%;
  height: 650px;
}
table {
  width: 100%;
}
table td {
  height: 20px;
}
.out-btn-control {
  margin-top: 20px;
}
</style>
