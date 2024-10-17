<template>
  <div class="scroll-table" @scroll="callPagination">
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
      <thead>
        <tr>
          <th>ИНН</th>
          <th style="width: 440px">Наименование поставщика</th>
        </tr>
        <tr>
          <td colspan="2">
            <Search
              :placeholder="`Поиск по наименованиям и ИНН`"
              @unmount="keySearch"
            />
          </td>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="provider in state.allProvider"
          :key="provider"
          class="td-row"
          @click="
            e => setProvider(provider, (e.target as HTMLElement).parentElement)
          "
        >
          <td>{{ provider.inn }}</td>
          <td>
            {{ provider.name
            }}<span class="exclamation_item" v-if="provider.attention">!</span>
          </td>
        </tr>
        <tr>
          <td>...</td>
          <td>...</td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import { handleScroll } from '@sep-erp-server/zod-shared';
import { useProvidersStore } from '@/stores/providers';
import { computed, onMounted, reactive, watch } from 'vue';
import { ITableProviderProps } from '@/components/BaseProvider/interfaces/interfaces';

const providerStore = useProvidersStore();

const emit = defineEmits(['unmount', 'sortToMyObject']);
const props = withDefaults(defineProps<ITableProviderProps>(), {
  hide_filter_responsibil: true,
  attention: false,
  materialProviders: () => []
});

const state = reactive({
  span_provider: null,
  currentPage: 1,
  searchString: '',
  loader: false,
  isSortedByAttention: false,
  isSortedByDate: false,
  isScrolling: false,
  materialProvidersFromProps: [],
  allProvider: computed(() => providerStore.allProvider),
  allProviderCount: computed(() => providerStore.allProviderCount)
});

watch(
  () => state.allProvider,
  newValue => {
    if (newValue[0]?.id) {
      emit('unmount', state.allProvider[0]);
    }
  }
);
watch(
  () => props.materialProviders,
  async newValue => {
    state.materialProvidersFromProps = newValue;
    state.loader = true;
    providerStore.clearAllProvider();
    state.currentPage = 1;
    state.searchString = '';
    await updateData();
    state.loader = false;
  }
);

watch([() => state.isSortedByAttention, () => state.isSortedByDate], () => {
  keySearch('');
});

const setProvider = (provider, e) => {
  state.span_provider = eSelectSpan(state.span_provider, e);
  emit('unmount', provider);
};

const keySearch = async key => {
  state.loader = true;
  providerStore.clearAllProvider();
  state.currentPage = 1;
  state.searchString = key;
  state.materialProvidersFromProps = [];
  await updateData();
  state.loader = false;
};

const updateData = async () => {
  const materialProvidersIds = state.materialProvidersFromProps.map(
    currentProvider => currentProvider.id
  );
  await providerStore.fetchAllProvidersPaginatoin({
    page: state.currentPage,
    searchString: state.searchString,
    isSortedByAttention: state.isSortedByAttention,
    isSortedByDate: state.isSortedByDate,
    materialProvidersIds: JSON.stringify(materialProvidersIds)
  });
};

const paginationFetch = async () => {
  state.loader = true;
  state.currentPage += 1;
  const res = await updateData();
  state.loader = false;
  return res;
};
const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: state.allProviderCount,
    allFilesLength: state.allProvider.length,
    state: state,
    scrollElement: '.scroll-table',
    el: document
  });
};
onMounted(async () => {
  state.loader = true;
  providerStore.clearAllProvider();
  await updateData();
  state.loader = false;
});
</script>
<style scoped>
.scroll-table {
  height: 600px;
  overflow-y: scroll;
  direction: ltr;
  width: max-content;
}
</style>
