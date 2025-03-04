<template>
  <table class="table-base-detal" data-testid="TableIzd-Table">
    <thead>
      <tr>
        <th
          colspan="3"
          style="font-size: 12px"
          data-testid="TableIzd-Header-Count"
        >
          Кол-во: {{ state.allProduct.length }}
        </th>
      </tr>
    </thead>
    <tbody class="fixed_table_10">
      <tr>
        <th colspan="3" scope="col" data-testid="TableIzd-Header-Product">
          Изделие
        </th>
      </tr>
      <tr>
        <th data-testid="TableIzd-Header-Designation">Обозначение</th>
        <th data-testid="TableIzd-Header-Articl">Артикул</th>
        <th data-testid="TableIzd-Header-Name">Наименование</th>
      </tr>
      <tr>
        <td colspan="3" data-testid="TableIzd-Search">
          <Search
            :placeholder="'Поиск по Артиклу, Наименованию и Номеру'"
            @unmount="keySearch"
          />
        </td>
      </tr>
    </tbody>
    <tbody>
      <tr
        v-for="product in state.allProduct"
        :key="product"
        class="td-row"
        @click="
          e => setObject(product, (e.target as HTMLElement).parentElement)
        "
        data-testid="TableIzd-Row"
      >
        <td data-testid="TableIzd-Row-Designation">
          {{ product.designation }}
        </td>
        <td data-testid="TableIzd-Row-Articl">{{ product.articl }}</td>
        <td data-testid="TableIzd-Row-Name">{{ product.name }}</td>
      </tr>
    </tbody>
  </table>
  <Loader v-if="state.loader" data-testid="TableIzd-Loader" />

  <ModalProduct
    :id="state.parametrs_product"
    :key="state.productModalKey"
    v-if="state.parametrs_product"
  />
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import { computed, reactive } from 'vue';
import { useProductStore } from '@/stores/product';

const productStore = useProductStore();
const state = reactive({
  selected: null,
  tr: null,
  parametrs_product: null,
  loader: false,
  productModalKey: null,
  allProduct: computed(() => productStore.allProduct)
});

const setObject = (product, e) => {
  state.selected = product;
  state.tr = eSelectSpan(state.tr, e);

  if (!product.id) return false;

  state.parametrs_product = product.id;
  state.productModalKey = random(1, 999);
};

const keySearch = async (str: string): Promise<void> => {
  state.loader = true;
  await productStore.getAllProductArchive({ searchString: str });
  state.loader = false;
};
</script>
<style>
.table_content {
  width: fit-content !important;
}
</style>
