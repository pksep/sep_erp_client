<template>
  <table class="table-base-detal" data-testid="TableIzd-Table">
    <thead data-testid="TableIzd-Thead">
      <tr data-testid="TableIzd-Header-TableRow">
        <th
          colspan="3"
          style="font-size: 12px"
          data-testid="TableIzd-Header-Count"
        >
          Кол-во: {{ state.allProduct.length }}
        </th>
      </tr>
    </thead>
    <thead data-testid="TableIzd-Thead2" class="fixed_table_10">
      <tr data-testid="TableIzd-Thead2-TableRow">
        <th colspan="3" scope="col" data-testid="TableIzd-Thead2-Product">
          Изделие
        </th>
      </tr>
      <tr>
        <th data-testid="TableIzd-Thead2-Designation">Обозначение</th>
        <th data-testid="TableIzd-Thead2-Articl">Артикул</th>
        <th data-testid="TableIzd-Thead2-Name">Наименование</th>
      </tr>
      <tr data-testid="TableIzd-SearchRow">
        <td colspan="3" data-testid="TableIzd-Search">
          <YSearch
            data-testid="TableIzd-SearchInput"
            :placeholder="'Поиск по Артиклу, Наименованию и Номеру'"
            show-history
            @enter="keySearch"
            :default-value="state.searchString"
          />
        </td>
      </tr>
    </thead>
    <tbody>
      <tr
        v-for="product in state.allProduct"
        :key="product"
        class="td-row"
        @click="
          e => setObject(product, (e.target as HTMLElement).parentElement)
        "
        :data-testid="`TableIzd-Row${product.id}`"
      >
        <td :data-testid="`TableIzd-Row-Designation${product.id}`">
          {{ product.designation }}
        </td>
        <td :data-testid="`TableIzd-Row-Articl${product.id}`">
          {{ product.articl }}
        </td>
        <td :data-testid="`TableIzd-Row-Name${product.id}`">
          {{ product.name }}
          <AlertTriangle
            v-if="product?.attention"
            :text="product?.description"
          />
          <DiscontinuedIcon v-if="product.discontinued" />
        </td>
      </tr>
    </tbody>
  </table>
  <Loader v-if="state.loader" data-testid="TableIzd-Loader" />

  <ModalProduct
    :open="state.isShowProductModal"
    :id="state.parametrs_product"
    :data-testid="`TableIzd-ModalProduct${state.parametrs_product}`"
    @unmount="unmountCloseModal"
  />
</template>
<script setup lang="ts">
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import { computed, onMounted, reactive } from 'vue';
import { useProductStore } from '@/stores/product';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';

const productStore = useProductStore();
const state = reactive({
  selected: null,
  tr: null,
  parametrs_product: null,
  loader: false,
  isShowProductModal: false,
  searchString: '',
  allProduct: computed(() => productStore.allProduct)
});

const unmountCloseModal = (): void => {
  state.isShowProductModal = false;
  state.parametrs_product = null;
};

const searchParams = new URLSearchParams(window.location.search);

const setObject = (product, e) => {
  state.selected = product;
  state.tr = eSelectSpan(state.tr, e);

  if (!product.id) return false;

  state.parametrs_product = product.id;
  state.isShowProductModal = true;
};

const keySearch = async (str: string): Promise<void> => {
  state.loader = true;
  await productStore.getAllProductArchive({ searchString: str });
  state.loader = false;
};

onMounted(() => {
  state.searchString = searchParams.get('q') || '';
  if (searchParams.get('q')) {
    const url = new URL(window.location.href);
    window.history.replaceState({}, '', `${url.pathname}`);
  }
});
</script>
<style>
.table_content {
  width: fit-content !important;
}
</style>
