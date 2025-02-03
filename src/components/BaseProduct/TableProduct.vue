<template>
  <Loader v-if="state.loader" data-testid="TableProduct-Loader" />
  <BasePaginationTable
    :width="props.width"
    @paginationFetch="
      data => {
        productStore.getAllProductPagination(data);
      }
    "
    :isShowResponsibleFilter="false"
    type="product"
    :itemsLength="state.allProduct?.length || 0"
    @clearAllItemsMutation="
      () => {
        productStore.clearProduct();
      }
    "
    :totalItemsCount="productStore.allProductsCount"
    :withOperationsItemsCount="state.withOperationsProductsCount.length"
    data-testid="TableProduct-BasePaginationTable"
  >
    <template v-slot:header>
      <tr data-testid="TableProduct-HeaderTitleRow">
        <th colspan="3" scope="col" data-testid="TableProduct-HeaderTitle">
          Изделие
        </th>
      </tr>
      <tr data-testid="TableProduct-HeaderColumnsRow">
        <th data-testid="TableProduct-HeaderDesignation">Обозначение</th>
        <th data-testid="TableProduct-HeaderArticle">Артикул</th>
        <th data-testid="TableProduct-HeaderName">Наименование</th>
      </tr>
    </template>
    <template v-slot:table-body>
      <tr
        v-for="product in state.allProduct"
        :key="product"
        class="td-row"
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
        data-testid="TableProduct-TableRow"
      >
        <td data-testid="TableProduct-TableDesignation">
          {{ product.designation }}
        </td>
        <td data-testid="TableProduct-TableArticle">{{ product.articl }}</td>
        <td data-testid="TableProduct-TableName">
          {{ product.name }}
          <span
            class="exclamation_item"
            v-if="product.attention"
            data-testid="TableProduct-TableAttention"
            >!</span
          >
        </td>
      </tr>
    </template>
  </BasePaginationTable>
</template>
<script setup lang="ts">
import BasePaginationTable from '@/UI/BasePaginationTable';
import { computed, onMounted, reactive } from 'vue';
import { useProductStore } from '@/stores/product';
import { ITableProductProps } from '@/components/BaseProduct/interfaces/interfaces';

const productStore = useProductStore();

const props = withDefaults(defineProps<ITableProductProps>(), {
  width: '470px'
});
const emit = defineEmits(['unmount_set_product', 'unmount_db_set_product']);
const state = reactive({
  loader: false,
  withOperationsProductsCount: [],
  allProduct: computed(() => productStore.allProduct)
});

onMounted(async () => {
  state.loader = true;
  state.withOperationsProductsCount =
    await productStore.fetchAllProductOperation();
  state.loader = false;
});
</script>
