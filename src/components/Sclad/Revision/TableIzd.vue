<template>
  <table class="table-base-detal">
    <thead>
      <tr>
        <th colspan="5" style="font-size: 12px">
          Кол-во: {{ state.allProduct.length }}
        </th>
      </tr>
    </thead>
    <tbody class="fixed_table_10">
      <tr>
        <th colspan="3" scope="col">Изделие</th>
        <th colspan="2" scope="col">Количество</th>
      </tr>
      <tr>
        <th>Обозначение</th>
        <th>Артикул</th>
        <th>Наименование</th>
        <th>Текущее</th>
        <th>Фактическое</th>
      </tr>
      <tr>
        <td colspan="5">
          <Search
            :placeholder="'Поиск по Артиклу, Наименованию и Номеру'"
            @unmount="keySearch"
          />
        </td>
      </tr>
    </tbody>
    <tbody>
      <tr v-for="product in state.allProduct" :key="product" class="td-row">
        <td
          @dblclick="
            e => setObject(product, (e.target as HTMLElement).parentElement)
          "
        >
          {{ product.designation }}
        </td>
        <td
          @dblclick="
            e => setObject(product, (e.target as HTMLElement).parentElement)
          "
        >
          {{ product.articl }}
        </td>
        <td
          @dblclick="
            e => setObject(product, (e.target as HTMLElement).parentElement)
          "
        >
          {{ product.name }}
        </td>
        <td class="center">{{ product?.update_kolvo || product.quantity }}</td>
        <td class="center">
          <div
            class="edit_pen"
            :contenteditable="true"
            @keyup.enter="e => updateKolvo(product, e)"
          >
            {{ product?.quantity || 0 }}
          </div>
        </td>
      </tr>
    </tbody>
  </table>

  <ModalProduct
    :id="state.parametrs_product"
    :key="state.productModalKey"
    v-if="state.parametrs_product"
  />
  <ModalPromptMini
    v-if="state.keyPromptModal"
    :key="state.keyPromptModal"
    :text="'Изменить количество на: ' + state.update_kolvo + ' ?'"
    @unmount="unmount_prompt"
  />
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { eSelectSpan, IzdType } from '@sep-erp-server/zod-shared';
import ModalPromptMini from '@/UI/ModalPromptMini';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import useRevisionTable from '@/extensions/use-revision-table';
import { reactive, onMounted, computed } from 'vue';
import { useProductStore } from '@/stores/product';

const productStore = useProductStore();

const emit = defineEmits(['unmount']);

const state = reactive({
  tr: null,
  update_kolvo: null,
  keyPromptModal: null,
  selected: null,
  type_object: null,
  parametrs_product: null,
  productModalKey: null,
  allProduct: computed(() => productStore.allProduct)
});
const { updateKolvo, unmount_prompt } = useRevisionTable(state, emit);
const setObject = async (product: any, e: HTMLElement): Promise<void> => {
  state.selected = product;
  state.tr = eSelectSpan(state.tr, e);

  if (!product.id) return;

  state.parametrs_product = product.id;
  state.productModalKey = random(1, 999);
};

const keySearch = (str: string): void => {
  productStore.searchProduct(String(str));
};

onMounted(() => {
  state.type_object = IzdType.product;
});
</script>
<style>
.table_content {
  min-width: 800px !important;
}
.edit_pen {
  border-bottom: 1px solid rgb(105, 105, 105);
  height: 20px;
}
</style>
