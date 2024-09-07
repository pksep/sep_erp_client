<template>
  <Loader v-if="state.loader" />
  <BasePaginationTable
    title="Изделие"
    :width="props.width"
    @paginationFetch="
      data => {
       productStore.getAllProductPagination(data);
      }
    "
    :filterParams="props.filterParams"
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
      <tr class="table-yui-kit__tr">
        <th class="table-yui-kit__th colored">Обозначение</th>
        <th class="table-yui-kit__th colored">Артикул</th>
        <th class="table-yui-kit__th colored">Наименование</th>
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
          <span class="exclamation_item" v-if="product.attention">!</span>
        </td>
      </tr>
    </template>
  </BasePaginationTable>
</template>
<script setup lang="ts">
import BasePaginationTable from '@/UI/BasePaginationTable1';
import { computed, onMounted, reactive } from 'vue';
import { useProductStore } from '@/stores/product';
import { ITableProductProps } from '@/components/BaseProduct/interfaces/interfaces';

const productStore = useProductStore();

const props = withDefaults(defineProps<ITableProductProps>(), {
  width: '545px'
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
