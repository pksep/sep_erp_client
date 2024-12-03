<template>
  <div>
    <Loader v-if="state.loader" />
    <BasePaginationTable
      ref="basePaginationTable"
      title="Изделие"
      type="product"
      :is-show-responsible-filter="false"
      :items-length="state.allProduct?.length || 0"
      :total-items-count="productStore.allProductsCount"
      :with-operations-items-count="state.withOperationsProductsCount.length"
      @unmount-pagination="unmountPagination"
      @clear-all-items-mutation="productStore.clearProduct"
    >
      <template v-slot:header>
        <tr class="table-yui-kit__tr">
          <th class="table-yui-kit__th colored" width="40%">Обозначение</th>
          <th class="table-yui-kit__th colored" width="40%">Артикул</th>
          <th class="table-yui-kit__th colored" width="95%">Наименование</th>
        </tr>
      </template>
      <template v-slot:table-body>
        <tr
          v-for="product in state.allProduct"
          :key="product"
          class="table-yui-kit__tr"
          @click="
            e =>
              emit('unmount_set_product', {
                product,
                e: (e.target as HTMLElement).parentElement
              })
          "
          @dblclick="
            () => {
              emit('unmount_db_set_product', product);
            }
          "
        >
          <td class="table-yui-kit__td">{{ product.designation }}</td>
          <td class="table-yui-kit__td">{{ product.articl }}</td>
          <td class="table-yui-kit__td">
            {{ product.name }}
            <span class="warning-block" v-if="product.attention">
              <YIcon name="alert-triangle" width="20" height="20" />
            </span>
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

const productStore = useProductStore();

const props = withDefaults(defineProps<ITableProductProps>(), {
  width: '545px',
  filterParams: {
    isSortedByOwn: false,
    isSortedByAttention: false,
    isSortedByDate: false
  }
});

const basePaginationTable = ref(null);

const emit = defineEmits(['unmount_set_product', 'unmount_db_set_product']);

const state = reactive({
  loader: false,
  withOperationsProductsCount: [],
  allProduct: computed(() => productStore.allProduct),
  unmountPaginationData: null
});

watch(
  () => props.filterParams,
  async () => {
    basePaginationTable.value.clearFilters('');
    state.unmountPaginationData.page = 1;
    await updateDataFetch(true);
  },
  { deep: true }
);

const unmountPagination = async (data: IUnmountPagination): Promise<void> => {
  state.unmountPaginationData = data;
  await updateDataFetch();
};

const updateDataFetch = async (deleteOlds = false): Promise<void> => {
  const parametrs = {
    ...state.unmountPaginationData,
    isSortedByAttention: props.filterParams?.isSortedByAttention,
    isSortedByDate: props.filterParams?.isSortedByDate,
    isSortedByOwn: props.filterParams?.isSortedByOwn
  };
  await productStore.getAllProductPagination(parametrs, deleteOlds);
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
