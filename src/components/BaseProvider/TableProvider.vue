<template>
  <div
    class="scroll-table"
    @scroll="callPagination"
    data-testid="TableProvider-ScrollTable-Container"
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
      data-testid="TableProvider-QuickFilter-Component"
    />

    <table
      class="provider_table"
      data-testid="TableProvider-ProviderTable-Component"
    >
      <thead data-testid="TableProvider-Thead-Component">
        <tr data-testid="TableProvider-TheadFirstRow-Component">
          <th data-testid="TableProvider-TheadFirstColumn-Component">ИНН</th>
          <th
            style="width: 440px"
            data-testid="TableProvider-TheadSecondColumn-Component"
          >
            Наименование поставщика
          </th>
        </tr>
        <tr data-testid="TableProvider-TheadSecondRow-Component">
          <td
            colspan="2"
            data-testid="TableProvider-TheadSearchInput-Component"
          >
            <Search
              :placeholder="`Поиск по наименованиям и ИНН`"
              @unmount="keySearch"
            />
          </td>
        </tr>
      </thead>
      <tbody data-testid="TableProvider-Tbody-Component">
        <tr
          v-for="provider in state.allProvider"
          :key="provider"
          class="td-row"
          @click="
            e => setProvider(provider, (e.target as HTMLElement).parentElement)
          "
          :data-testid="`TableProvider-TbodyRow-Component${provider.id}`"
        >
          <td
            :data-testid="`TableProvider-TbodyFirstColumn-Component${provider.id}`"
          >
            {{ provider.inn }}
          </td>
          <td
            :data-testid="`TableProvider-TbodySecondColumn-Component${provider.id}`"
          >
            {{ provider.name
            }}<span
              :data-testid="`TableProvider-TbodySecondColumn-Component${provider.id}`"
              class="exclamation_item"
              v-if="provider.attention"
              >!</span
            >
          </td>
        </tr>
        <tr data-testid="TableProvider-TbodyLoadingRow-Component">
          <td data-testid="TableProvider-TbodyLoadingRow-Empty1">...</td>
          <td data-testid="TableProvider-TbodyLoadingRow-Empty2">...</td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="TableProvider-Loader-Component" />
  </div>
</template>
<script setup lang="ts">
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import { handleScroll } from '@/utils/pagination';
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
