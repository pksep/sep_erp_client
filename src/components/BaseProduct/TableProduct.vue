<template>
  <div>
    <BasePaginationTable
      ref="basePaginationTable"
      type="product"
      :is-show-responsible-filter="false"
      :items-length="state.allProduct?.length || 0"
      :light="props.light"
      :loader="state.loader"
      :placeholder="$tt('tables.product.placeholder')"
      :title="$tt('tables.product.title')"
      :total-items-count="productStore.allProductsCount"
      :with-operations-items-count="state.productsWithOperations"
      @clear-all-items-mutation="productStore.clearProduct"
      @unmount-pagination="unmountPagination"
    >
      <template v-slot:header>
        <tr
          class="table-yui-kit__tr"
          data-testid="TableProduct-TableHead-TableRow"
        >
          <th
            class="table-yui-kit__th colored"
            data-testid="TableProduct-TableHead-Designation"
            width="25%"
          >
            Обозначение
          </th>
          <th
            class="table-yui-kit__th colored"
            data-testid="TableProduct-TableHead-Article"
            width="20%"
          >
            Артикул
          </th>
          <th
            class="table-yui-kit__th colored"
            data-testid="TableProduct-TableHead-Name"
            width="55%"
          >
            Наименование
          </th>
        </tr>
      </template>
      <template v-slot:table-body>
        <tr
          v-for="product in state.allProduct"
          :key="product.id"
          class="table-yui-kit__tr"
          :data-testid="`TableProduct-TableBody-TableRow${product.id}`"
          @click="e => umountSetElements(product, e.target as HTMLElement)"
          @dblclick="
            () => {
              emit('unmount_db_set_product', product);
            }
          "
        >
          <td
            class="table-yui-kit__td"
            width="25%"
            :data-testid="`TableProduct-TableBody-Designation${product.id}`"
          >
            {{ product.designation }}
          </td>
          <td
            class="table-yui-kit__td break-word"
            width="20%"
            :data-testid="`TableProduct-TableBody-Designation${product.id}`"
          >
            {{ product.articl }}
          </td>
          <td
            class="table-yui-kit__td"
            width="55%"
            :data-testid="`TableProduct-TableBody-Name${product.id}`"
          >
            {{ product.name }}
            <AlertTriangle
              v-if="product?.attention"
              :text="product?.description"
            />

            <DiscontinuedIcon v-if="product.discontinued" />
          </td>
        </tr>
      </template>
    </BasePaginationTable>
  </div>
</template>
<script setup lang="ts">
import BasePaginationTable from '@/UI/BasePaginationTable';
import { computed, onMounted, reactive, watch, ref } from 'vue';
import { useProductStore } from '@/stores/product';
import { ITableProductProps } from '@/components/BaseProduct/interfaces/interfaces';
import { IUnmountPagination } from '@/UI/interfaces/base-pagination-table';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';

const productStore = useProductStore();

const props = withDefaults(defineProps<ITableProductProps>(), {
  width: '545px'
});

const basePaginationTable = ref(null);

const emit = defineEmits(['unmount_set_product', 'unmount_db_set_product']);

const state = reactive({
  loader: false,
  withOperationsProductsCount: [],
  productsWithOperations: computed(() => productStore.productsWithOperations),
  allProduct: computed(() => productStore.allProduct),
  unmountPaginationData: null
});

watch(
  () => props.filterParams,
  async () => {
    basePaginationTable.value.clearFilters();
    state.unmountPaginationData.page = 0;
    await updateDataFetch(true);
  },
  { deep: true }
);

const unmountPagination = async (data: IUnmountPagination): Promise<void> => {
  state.unmountPaginationData = data;
  await updateDataFetch();
};

const umountSetElements = (product, e: HTMLElement) => {
  emit('unmount_set_product', {
    product,
    e: e.parentElement
  });
};

const updateDataFetch = async (deleteOlds = false): Promise<void> => {
  const parametrs = {
    ...state.unmountPaginationData,
    isSortedByAttention: props.filterParams?.isSortedByAttention,
    isSortedByDate: props.filterParams?.isSortedByDate,
    isSortedByOwn: props.filterParams?.isSortedByOwn,
    isDiscontinued: props.filterParams?.isDiscontinued
  };
  await productStore.getAllProductPagination(parametrs, deleteOlds);
};

onMounted(async () => {
  state.loader = true;

  await productStore.fetchAllProductOperation();
  state.loader = false;
});
</script>

<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');
</style>
