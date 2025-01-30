<template>
  <div class="scroll-table" @scroll="callPagination">
    <div class="table-yui-kit__border table-yui-kit-with-scroll">
      <table ref="tableRef" class="table-yui-kit">
        <thead class="table-yui-kit__thead table-file-head">
          <tr class="table-yui-kit__tr">
            <th class="table-yui-kit__th colored" width="181">ИНН</th>
            <th class="table-yui-kit__th colored" width="465">
              Наименование поставщика
            </th>
            <th class="table-yui-kit__th colored center" width="52">
              <YCheckbox size="small" />
            </th>
          </tr>
          <tr class="table-yui-kit__tr">
            <td colspan="3" class="table-yui-kit__td table-yui-kit__td-search">
              <YSearch
                placeholder="Поиск по Наименованию"
                v-model="state.searchData"
                @input="keySearch"
                :show-history="true"
              />
            </td>
          </tr>
        </thead>

        <tbody
          class="table-yui-kit__tbody table-yui-kit__tbody-with-scroll table-file-body"
          ref="tbodyRef"
          @scroll="e => nextTick(() => callPagination(e))"
        >
          <tr
            v-for="provider in state.allProvider"
            :key="provider.id"
            class="table-yui-kit__tr"
          >
            <td class="table-yui-kit__td" width="181">
              {{ provider.inn }}
            </td>
            <td class="table-yui-kit__td" width="465">
              {{ provider.name }}
            </td>
            <td class="table-yui-kit__td center" width="52">
              <YCheckbox
                size="small"
                @update:modelValue="
                  checked => selectProvider(provider, checked)
                "
                :modelValue="isChecked(provider.id)"
              />
            </td>
          </tr>
          <tr class="table-yui-kit__empty"></tr>
        </tbody>
      </table>
    </div>
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import { handleScroll } from '@/utils/pagination';
import { useProvidersStore } from '@/stores/providers';
import { computed, nextTick, onMounted, reactive, watch } from 'vue';
import { ITableProviderProps } from '@/components/BaseProvider/interfaces/interfaces';
import { ModelProviders } from '@sep-erp-server/zod-shared';

const providerStore = useProvidersStore();

const emit = defineEmits(['select']);
const props = withDefaults(defineProps<ITableProviderProps>(), {
  materialProviders: () => [],
  selectedProviders: () => []
});

const state = reactive({
  searchData: '',
  currentPage: 1,
  searchString: '',
  loader: false,
  isSortedByAttention: false,
  isSortedByDate: false,
  isScrolling: false,
  materialProvidersFromProps: [],
  allProvider: computed(() => providerStore.allProvider),
  allProviderCount: computed(() => providerStore.allProviderCount),
  selectedProviders: []
});

const isChecked = (id: number) =>
  state.selectedProviders.some(p => p.id === id);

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

const selectProvider = (provider: ModelProviders, checked: boolean) => {
  if (checked) {
    state.selectedProviders = [...state.selectedProviders, provider];
  } else {
    state.selectedProviders = [
      ...state.selectedProviders.filter(p => p.id !== provider.id)
    ];
  }

  emit('select', state.selectedProviders);
};

const keySearch = async (key: string): Promise<void> => {
  providerStore.clearAllProvider();
  state.currentPage = 1;
  state.searchString = key;
  state.materialProvidersFromProps = [];
  await updateData();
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

watch(
  () => props.selectedProviders,
  () => {
    state.selectedProviders = props.selectedProviders;
  }
);

onMounted(async () => {
  state.selectedProviders = props.selectedProviders;
  state.loader = true;
  providerStore.clearAllProvider();
  await updateData();
  state.loader = false;
});
</script>
<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');

.table-yui-kit__border {
  overflow: visible;
}

.scroll-table {
  height: 600px;
  overflow: visible;
  direction: ltr;
  width: auto;
}

table.table-yui-kit tr.table-yui-kit__tr {
  cursor: default;
}

table.table-yui-kit td.table-yui-kit__td {
  height: 40px;
  padding: 10px 8px;
}

.center {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

:deep(.table-yui-kit tbody.table-yui-kit__tbody) {
  --width: 698px;
}

:deep(.checkbox-yui-kit_small) {
  margin: 0;
  padding: 0;
}
</style>
