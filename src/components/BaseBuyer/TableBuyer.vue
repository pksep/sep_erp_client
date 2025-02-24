<template>
  <div @scroll="callPagination" class="scroll-table">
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
    <Loader v-if="state.loader" />
    <table class="provider_table">
      <thead>
        <tr>
          <th>ИНН</th>
          <th style="width: 440px">Наименование покупателя</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td colspan="2">
            <Search
              :placeholder="`Поиск по наименованиям и ИНН`"
              @unmount="keySearch"
            />
          </td>
        </tr>
        <tr
          v-for="buyer in state.allBuyer"
          :key="buyer.id"
          class="td-row"
          @click="e => setBuyer(buyer, (e.target as HTMLElement).parentElement)"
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
      </tbody>
    </table>
  </div>
</template>
<script setup lang="ts">
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import { computed, onMounted, reactive, watch } from 'vue';
import { ITableBuyerProps } from '@/components/BaseBuyer/interfaces/interfaces';
import { handleScroll } from '@/utils/pagination';
import { useCompanyStore } from '@/stores/company';
import { EnumCompanyType } from '@sep-erp-server/zod-shared/dist/company/enums/enums';

const companyStore = useCompanyStore();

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
  allBuyer: computed(() => companyStore.allCompanies),
  allBuyerCount: computed(() => companyStore.allCompaniesCount)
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
  state.currentPage = 1;
  state.searchString = key;
  await updateData();
  state.loader = false;
};

const updateData = async () => {
  state.loader = true;
  await companyStore.fetchAllCompaniesPagination({
    page: state.currentPage,
    searchString: state.searchString,
    isSortedByAttention: state.isSortedByAttention,
    isSortedByDate: state.isSortedByDate,
    filterByTypes: [EnumCompanyType.provider]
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
