<template>
  <Loader v-if="state.loader" />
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
  >
    <template v-slot:header>
      <thead>
        <tr>
          <th colspan="3" scope="col">Изделие</th>
        </tr>
        <tr>
          <th>Обозначение</th>
          <th>Артикул</th>
          <th>Наименование</th>
        </tr>
      </thead>
    </template>
    <template v-slot:table-body>
      <tbody>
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
        >
          <td>{{ product.designation }}</td>
          <td>{{ product.articl }}</td>
          <td>
            {{ product.name }}
            <span class="exclamation_item" v-if="product.attention">!</span>
          </td>
        </tr>
      </tbody>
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
