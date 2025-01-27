<template>
  <div
    @scroll="callPagination"
    class="scroll-table"
    data-testid="TableBuyer-scroll-table"
  >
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
      data-testid="TableBuyer-QuickFilter"
    />
    <Loader v-if="state.loader" data-testid="TableBuyer-Loader" />
    <table class="provider_table" data-testid="TableBuyer-provider_table">
      <thead data-testid="TableBuyer-thead">
        <tr data-testid="TableBuyer-thead-tr">
          <th data-testid="TableBuyer-thead-tr-th-inn">ИНН</th>
          <th style="width: 440px" data-testid="TableBuyer-thead-tr-th-name">
            Наименование покупателя
          </th>
        </tr>
      </thead>
      <tbody data-testid="TableBuyer-tbody">
        <tr data-testid="TableBuyer-tbody-search-tr">
          <td colspan="2">
            <Search
              :placeholder="`Поиск по наименованиям и ИНН`"
              @unmount="keySearch"
              data-testid="TableBuyer-tbody-search-tr-Search"
            />
          </td>
        </tr>
        <tr
          v-for="buyer in state.allBuyer"
          :key="buyer"
          class="td-row"
          @click="e => setBuyer(buyer, (e.target as HTMLElement).parentElement)"
          data-testid="TableBuyer-tbody-buyer-tr"
        >
          <td data-testid="TableBuyer-tbody-buyer-tr-td-inn">
            {{ buyer.inn }}
          </td>
          <td data-testid="TableBuyer-tbody-buyer-tr-td-name">
            {{ buyer.name
            }}<span
              class="exclamation_item"
              v-if="buyer.attention"
              data-testid="TableBuyer-tbody-buyer-tr-td-name-exclamation"
              >!</span
            >
          </td>
        </tr>
        <tr data-testid="TableBuyer-tbody-loading-tr">
          <td>...</td>
          <td>...</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
<script setup lang="ts">
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import { computed, onMounted, reactive, watch } from 'vue';
import { useBuyerStore } from '@/stores/buyer';
import { ITableBuyerProps } from '@/components/BaseBuyer/interfaces/interfaces';
import { handleScroll } from '@/utils/pagination';

const buyerStore = useBuyerStore();

const emit = defineEmits(['unmount', 'sortToMyObject']);
const props = withDefaults(defineProps<ITableBuyerProps>(), {
  attention: false,
  hide_filter_responsibil: true
});

const state = reactive({
  span_buyer: null,
  currentPage: 1,
  searchString: '',
  isSortedByAttention: false,
  isSortedByDate: false,
  isScrolling: false,
  loader: false,
  allBuyer: computed(() => buyerStore.allBuyer),
  allBuyerCount: computed(() => buyerStore.allBuyerCount)
});

watch(
  () => state.allBuyer,
  newValue => {
    if (newValue[0]?.id) {
      emit('unmount', state.allBuyer[0]);
    }
  }
);
watch([() => state.isSortedByAttention, () => state.isSortedByDate], () => {
  keySearch('');
});

const setBuyer = (buyer, e) => {
  state.span_buyer = eSelectSpan(state.span_buyer, e);
  emit('unmount', buyer);
};

const keySearch = async key => {
  state.loader = true;
  buyerStore.clearAllBuyer();
  state.currentPage = 1;
  state.searchString = key;
  await updateData();
  state.loader = false;
};

const updateData = async () => {
  state.loader = true;
  await buyerStore.fetchAllBuyersPaginatoin({
    page: state.currentPage,
    searchString: state.searchString,
    isSortedByAttention: state.isSortedByAttention,
    isSortedByDate: state.isSortedByDate
  });
  state.loader = false;
};

const paginationFetch = async () => {
  state.loader = true;
  state.currentPage += 1;
  const res = await updateData();
  state.loader = false;
  return res;
};
const callPagination = event => {
  state.loader = true;
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: state.allBuyerCount,
    allFilesLength: state.allBuyer.length,
    state: state,
    scrollElement: '.scroll-table',
    el: document
  });

  state.loader = false;
};
onMounted(async () => {
  state.loader = true;
  buyerStore.clearAllBuyer();
  await updateData();
  state.loader = false;
});
</script>

<style scoped>
.scroll-table {
  height: 90vh;
  max-height: 650px;
}
</style>
