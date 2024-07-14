<template>
  <Loader v-if="state.loader" />
  <BasePaginationTableNew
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
    <template v-slot:table-title>
      <div class="table-yui-kit-main-title">
        <span>Изделие</span>
      </div>
    </template>
    <template v-slot:table-header>
      <thead>
        <tr class="table-yui-kit__tr table-yui-kit__header">
          <th class="table-yui-kit__th" style="width: 112px">
            Заводской сериал
          </th>
          <th class="table-yui-kit__th" style="width: 112px">Артикул</th>
          <th class="table-yui-kit__th" style="width: 302px">Наименование</th>
        </tr>
        <tr>
          <td class="table-yui-kit__search" colspan="3">
            <YSearch
              :placeholder="'Поиск по Артиклу Артиклу и Наименованию'"
              @unmount="keySearch"
              :showHistory="true"
            />
          </td>
        </tr>
      </thead>
    </template>
    <template v-slot:table-body>
      <tbody id="type-product">
        <tr
          v-for="product in state.allProduct"
          :key="product"
          class="table-yui-kit__tr"
          @click="
            e =>
              emit('unmount_set_product', {
                product,
                e: e.target.parentElement
              })
          "
          @dblclick="
            () => {
              emit('unmount_db_set_product', product);
            }
          "
        >
          <td class="table-yui-kit__td" style="width: 112px">
            {{ product.fabricNumber }}
          </td>
          <td class="table-yui-kit__td" style="width: 112px">
            {{ product.articl }}
          </td>
          <td class="table-yui-kit__td" style="width: 302px">
            {{ product.name }}
            <span class="exclamation_item" v-if="product.attention">!</span>
          </td>
        </tr>
        <tr>
          <td></td>
          <td></td>
          <td></td>
        </tr>
      </tbody>
    </template>
  </BasePaginationTableNew>
</template>
<script setup>
import BasePaginationTableNew from '@/UI/BasePaginationTableNew';
import { computed, onMounted, reactive } from 'vue';
import { useProductStore } from '@/stores/product';

const productStore = useProductStore();

const props = defineProps({
  width: {
    type: String,
    default: '470px'
  }
});
const emit = defineEmits(['unmount_set_product', 'unmount_db_set_product']);
const state = reactive({
  loader: false,
  withOperationsProductsCount: 0,
  allProduct: computed(() => productStore.allProduct)
});

onMounted(async () => {
  state.loader = true;
  state.withOperationsProductsCount =
    await productStore.fetchAllProductOperation();
  state.loader = false;
});
</script>
