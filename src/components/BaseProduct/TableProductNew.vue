<template>
  <div>
    <BasePaginationTable
      ref="basePaginationTable"
      :title="$tt('tables.product.title')"
      type="product"
      :placeholder="$tt('tables.product.placeholder')"
      :is-show-responsible-filter="false"
      :items-length="state.allProduct?.length || 0"
      :total-items-count="productStore.allProductsCount"
      :with-operations-items-count="state.withOperationsProductsCount.length"
      :loader="state.loader"
      @unmount-pagination="unmountPagination"
      @clear-all-items-mutation="productStore.clearProduct"
      :light="props.light"
    >
      <template v-slot:header>
        <tr
          class="table-yui-kit__tr"
          data-testid="TableProduct-TableHead-TableRow"
        >
          <th
            data-testid="TableProduct-TableHead-Designation"
            class="table-yui-kit__th colored"
            width="25%"
          >
            Обозначение
          </th>
          <th
            class="table-yui-kit__th colored"
            width="20%"
            data-testid="TableProduct-TableHead-Article"
          >
            Артикул
          </th>
          <th
            class="table-yui-kit__th colored"
            width="55%"
            data-testid="TableProduct-TableHead-Name"
          >
            Наименование
          </th>
        </tr>
      </template>
      <template v-slot:table-body>
        <tr
          v-for="product in state.allProduct"
          :key="product.id"
          :class="['table-yui-kit__tr', activateElement(product.id)]"
          @click="umountSetElements(product)"
          @dblclick="unmountDbClick(product)"
          :data-testid="`TableProduct-TableBody-TableRow${product.id}`"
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
            <div>
              <AlertTriangle
                v-if="product?.attention"
                :text="product?.description"
              />
              <DiscontinuedIcon v-if="product.discontinued" />
            </div>
          </td>
        </tr>
      </template>
    </BasePaginationTable>
  </div>
</template>
<script setup lang="ts">
import { computed, onMounted, reactive, watch, ref } from 'vue';
import { useProductStore } from '@/stores/product';
import { useActiveElements } from '@/extensions/use-active-elements';
import BasePaginationTable from '@/UI/BasePaginationTable';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import type { ModelProduct } from '@sep-erp-server/zod-shared';
import type { IUnmountPagination } from '@/UI/interfaces/base-pagination-table';
import type { ITableProductNewProps } from '@/components/BaseProduct/interfaces/interfaces';
import type { IBasePaginationTableNewEmits } from '@/UI/types/pagination-table';
import AlertTriangle from '@/UI/AlertTriangle.vue';

const productStore = useProductStore();

const props = withDefaults(defineProps<ITableProductNewProps>(), {});

const emits = defineEmits<IBasePaginationTableNewEmits<ModelProduct>>();

const state = reactive({
  loader: false,
  withOperationsProductsCount: [],
  allProduct: computed(() =>
    productStore.allProduct.filter(item =>
      props.idsToIgnore !== undefined
        ? !props.idsToIgnore.includes(item.id)
        : item
    )
  ),
  unmountPaginationData: null
});

const basePaginationTable = ref(null);

const { entity, activateElement } = useActiveElements(props);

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

const umountSetElements = (product: ModelProduct): void => {
  entity.id = product.id;
  emits('unmountSet', product);
};

const unmountDbClick = (product: ModelProduct): void =>
  emits('unmountDbSet', product);

const updateDataFetch = async (deleteOlds = false): Promise<void> => {
  const parametrs = {
    ...state.unmountPaginationData,
    isSortedByAttention: props.filterParams?.isSortedByAttention,
    isSortedByDate: props.filterParams?.isSortedByDate,
    isSortedByOwn: props.filterParams?.isSortedByOwn,
    isDiscontinued: props.filterParams?.isDiscontinued,
    enableIsDiscontinuedView: props.enableDiscontinuedView
  };
  productStore.getAllProductPagination(parametrs, deleteOlds);
};

onMounted(async () => {
  state.loader = true;
  state.withOperationsProductsCount =
    await productStore.fetchAllProductOperation();
  state.loader = false;
});
</script>

<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');
</style>
