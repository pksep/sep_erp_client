<template>
  <div class="scroll-table">
    <QuickFilter
      v-if="props.attention"
      @attention="
        () => {
          state.isSortedByAttention = !state.isSortedByAttention;
        }
      "
      @date_first="
        () => {
          state.isSortedByDate = !state.isSortedByDate;
        }
      "
      @my_object="emit('sortToMyObject')"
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
            :placeholder="`Поиск по ${state.allBuyer?.length} наименованиям`"
            @unmount="keySearch"
          />
        </td>
      </tr>
      <tr
        v-for="buyer in state.allBuyer"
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
import { computed, onMounted, reactive, watch } from 'vue';
import { useBuyerStore } from '@/stores/buyer';

const buyerStore = useBuyerStore();

const emit = defineEmits(['unmount', 'sortToMyObject']);
const props = defineProps(['attention', 'hide_filter_responsibil']);

const state = reactive({
  span_buyer: null,
  currentPage: 1,
  searchString: '',
  isSortedByAttention: false,
  isSortedByDate: false,
  allBuyer: computed(() => buyerStore.allBuyer)
});

watch(
  () => state.allBuyer,
  newValue => {
    if (newValue[0]?.id) {
      emit('unmount', state.allBuyer[0]);
    }
  }
);

const setBuyer = (buyer, e) => {
  state.span_buyer = eSelectSpan(state.span_buyer, e);
  emit('unmount', buyer);
};

const keySearch = key => {
  buyerStore.searchBuyerMutations(String(key));
};

onMounted(async () => {
  buyerStore.clearAllBuyer();
  await buyerStore.fetchAllBuyersPaginatoin({
    page: state.currentPage,
    searchString: state.searchString,
    isSortedByAttention: state.isSortedByAttention,
    isSortedByDate: state.isSortedByDate
  });
});
</script>

<style scoped>
.scroll-table {
  height: 100%;
}
</style>
