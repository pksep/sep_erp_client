<template>
  <div class="scroll-table">
    <QuickFilter
      v-if="props.attention"
      @attention="$emit('unmount_attention')"
      @date_first="$emit('sortToDate')"
      @my_object="$emit('sortToMyObject')"
      :hide_filter_responsibil="props.hide_filter_responsibil"
    />
    <table class="provider_table">
      <tr>
        <th>ИНН</th>
        <th style="width: 440px">Наименование покупателя</th>
      </tr>
      <tr>
        <td colspan="2">
          <Search
            :placeholder="`Поиск по ${props.allBuyer?.length} наименованиям`"
            @unmount="keySearch"
          />
        </td>
      </tr>
      <tr
        v-for="buyer in props.allBuyer"
        :key="buyer"
        class="td-row"
        @click="e => setBuyer(buyer, e.target.parentElement)"
      >
        <td>{{ buyer.inn }}</td>
        <td>
          {{ buyer.name
          }}<span class="exclamation_item" v-if="buyer.attention">!</span>
        </td>
      </tr>
      <tr>
        <td>...</td>
        <td>...</td>
      </tr>
    </table>
  </div>
</template>
<script setup>
import { eSelectSpan } from '@/js/methods';
import { useStore } from 'vuex';
import { reactive, onMounted } from 'vue';
import { useBuyersStore } from '@/stores/buyers.ts';

const emits = defineEmits(['unmount']);
const props = defineProps(['allBuyer', 'attention', 'hide_filter_responsibil']);

const buyersStore = useBuyersStore();
const store = useStore();
const state = reactive({
  span_buyer: null
});

const setBuyer = (buyer, e) => {
  state.span_buyer = eSelectSpan(state.span_buyer, e);
  emits('unmount', buyer);
};

const keySearch = key => {
  buyersStore.searchBuyerMutations(String(key));
};
</script>
